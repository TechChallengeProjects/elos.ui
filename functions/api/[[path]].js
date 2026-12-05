const API_ORIGIN = 'https://api.wish4fans.com';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// The upstream is fixed: callers cannot use this endpoint as an open proxy.
export async function onRequest({ request, env = {} }) {
  const incoming = new URL(request.url);
  if (incoming.pathname !== '/api' && !incoming.pathname.startsWith('/api/')) {
    return new Response(null, { status: 404 });
  }

  const origin = request.headers.get('Origin');
  if (!SAFE_METHODS.has(request.method) && origin && origin !== incoming.origin) {
    return Response.json({ detail: 'Origem da requisição não autorizada.' }, {
      status: 403, headers: { 'Cache-Control': 'no-store' }
    });
  }

  const target = new URL(API_ORIGIN);
  target.pathname = incoming.pathname;
  target.search = incoming.search;
  const headers = new Headers(request.headers);
  headers.delete('Host');
  headers.delete('Content-Length');
  // Never forward user-supplied attestations. The API trusts only our HMAC.
  for (const name of ['X-Elos-Client-IP', 'X-Elos-Client-Timestamp', 'X-Elos-Client-Signature', 'X-Forwarded-For', 'X-Real-IP']) headers.delete(name);

  try {
    const ip = request.headers.get('CF-Connecting-IP');
    const secret = env.ELOS_PROXY_SHARED_SECRET;
    if (secret && secret.length < 32) return unavailable();
    if (secret && ip) {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
      const payload = `${timestamp}\n${ip}\n${request.method}\n${incoming.pathname}${incoming.search}`;
      const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(payload)));
      headers.set('X-Elos-Client-IP', ip);
      headers.set('X-Elos-Client-Timestamp', timestamp);
      headers.set('X-Elos-Client-Signature', Array.from(bytes, byte => byte.toString(16).padStart(2,'0')).join(''));
    }
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
      redirect: 'manual',
      signal: AbortSignal.timeout(15000)
    });

    // API redirects must not send the browser (or its credentials) to another host.
    if (upstream.status >= 300 && upstream.status < 400) {
      await upstream.body?.cancel();
      return unavailable();
    }

    const responseHeaders = new Headers(upstream.headers);
    responseHeaders.set('Cache-Control', 'no-cache, no-store');
    responseHeaders.set('Pragma', 'no-cache');
    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders
    });
  } catch {
    return unavailable();
  }
}

function unavailable() {
  return Response.json({ detail: 'Não foi possível conectar à API. Tente novamente.' }, {
    status: 502, headers: { 'Cache-Control': 'no-store' }
  });
}
