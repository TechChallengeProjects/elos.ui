const API_ORIGIN = 'https://api.wish4fans.com';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// The upstream is fixed: callers cannot use this endpoint as an open proxy.
export async function onRequest({ request }) {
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

  try {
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
