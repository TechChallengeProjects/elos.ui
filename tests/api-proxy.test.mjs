import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/api/[[path]].js';

for (const host of ['app.wish4fans.com', 'elos-ui-pages.pages.dev']) {
  test(`preserves login body, cookies and CSRF for ${host}`, async t => {
    let received;
    t.mock.method(globalThis, 'fetch', async (url, init) => {
      received = {url:String(url), init, body:await new Response(init.body).text()};
      const headers=new Headers({'Content-Type':'application/json'});
      headers.append('Set-Cookie','Elos.Session=test-session; Path=/; Secure; HttpOnly; SameSite=Strict');
      headers.append('Set-Cookie','.AspNetCore.Antiforgery.test=test-csrf; Path=/; HttpOnly; SameSite=Strict');
      return new Response('{"id":"test-person"}',{status:200,headers});
    });
    const response=await onRequest({request:new Request(`https://${host}/api/auth/login?test=1`,{
      method:'POST',headers:{'Origin':`https://${host}`,'Cookie':'.AspNetCore.Antiforgery.test=test-csrf','X-CSRF-TOKEN':'test-token','Content-Type':'application/json'},
      body:JSON.stringify({username:'test-user',password:'test-password'})
    })});
    assert.equal(received.url,'https://api.wish4fans.com/api/auth/login?test=1');
    assert.equal(received.init.headers.get('Cookie'),'.AspNetCore.Antiforgery.test=test-csrf');
    assert.equal(received.init.headers.get('X-CSRF-TOKEN'),'test-token');
    assert.deepEqual(JSON.parse(received.body),{username:'test-user',password:'test-password'});
    assert.equal(received.init.redirect,'manual');
    assert.equal(response.status,200);
    assert.equal(response.headers.getSetCookie().length,2);
    assert.match(response.headers.getSetCookie()[0],/SameSite=Strict/);
    assert.match(response.headers.get('Cache-Control'),/no-store/);
  });
}

test('preserves unauthorized responses for expired sessions',async t=>{
  t.mock.method(globalThis,'fetch',async()=>new Response('{"status":401}',{status:401}));
  const response=await onRequest({request:new Request('https://app.wish4fans.com/api/auth/me')});
  assert.equal(response.status,401);
});

test('blocks cross-origin mutations before forwarding credentials',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async()=>new Response());
  const response=await onRequest({request:new Request('https://app.wish4fans.com/api/people',{
    method:'POST',headers:{Origin:'https://unrelated.example'},body:'{}'
  })});
  assert.equal(response.status,403);assert.equal(fetch.mock.calls.length,0);
});

test('never proxies routes outside /api',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async()=>new Response());
  const response=await onRequest({request:new Request('https://app.wish4fans.com/login')});
  assert.equal(response.status,404);assert.equal(fetch.mock.calls.length,0);
});

test('does not follow API redirects to another host',async t=>{
  t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:302,headers:{Location:'https://unrelated.example'}}));
  const response=await onRequest({request:new Request('https://app.wish4fans.com/api/auth/me')});
  assert.equal(response.status,502);assert.equal(response.headers.get('Location'),null);
});

test('returns a controlled error if the upstream is unreachable',async t=>{
  t.mock.method(globalThis,'fetch',async()=>{throw new Error('internal connection details');});
  const response=await onRequest({request:new Request('https://elos-ui-pages.pages.dev/api/health')});
  assert.equal(response.status,502);assert.doesNotMatch(await response.text(),/internal connection details/);
});

test('signs the real client address and overwrites forged forwarding headers',async t=>{
  const secret='test-only-proxy-secret-at-least-32-characters';
  let sent;
  t.mock.method(globalThis,'fetch',async(url,init)=>{sent=init;return new Response('{}',{status:200});});
  const response=await onRequest({env:{ELOS_PROXY_SHARED_SECRET:secret},request:new Request('https://app.wish4fans.com/api/auth/login?test=1',{
    method:'POST',headers:{'CF-Connecting-IP':'192.0.2.3','X-Elos-Client-IP':'attacker','X-Elos-Client-Signature':'forged','X-Forwarded-For':'forged'},body:'{}'
  })});
  assert.equal(response.status,200);
  assert.equal(sent.headers.get('X-Elos-Client-IP'),'192.0.2.3');
  assert.equal(sent.headers.get('X-Forwarded-For'),null);
  const timestamp=sent.headers.get('X-Elos-Client-Timestamp');
  const {createHmac}=await import('node:crypto');
  const expected=createHmac('sha256',secret).update(`${timestamp}\n192.0.2.3\nPOST\n/api/auth/login?test=1`).digest('hex');
  assert.equal(sent.headers.get('X-Elos-Client-Signature'),expected);
  assert.equal(sent.headers.get('ELOS_PROXY_SHARED_SECRET'),null);
});

test('strips client attestations when the proxy secret is not configured',async t=>{
  let headers;
  t.mock.method(globalThis,'fetch',async(url,init)=>{headers=init.headers;return new Response('{}');});
  await onRequest({request:new Request('https://app.wish4fans.com/api/health',{headers:{'X-Elos-Client-IP':'192.0.2.99','X-Elos-Client-Signature':'forged','X-Elos-Client-Timestamp':'123'}})});
  for(const name of ['X-Elos-Client-IP','X-Elos-Client-Signature','X-Elos-Client-Timestamp']) assert.equal(headers.get(name),null);
});

test('preserves rate-limit responses and Retry-After without retrying login',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async()=>new Response('{"detail":"Muitas tentativas."}',{status:429,headers:{'Retry-After':'900','Content-Type':'application/problem+json'}}));
  const response=await onRequest({request:new Request('https://app.wish4fans.com/api/auth/login',{method:'POST',body:'{}'})});
  assert.equal(response.status,429);assert.equal(response.headers.get('Retry-After'),'900');
  assert.equal(fetch.mock.calls.length,1);assert.match(await response.text(),/Muitas tentativas/);
});
