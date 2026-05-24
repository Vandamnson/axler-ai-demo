/**
 * Cloudflare Pages Function — Anthropic API proxy.
 *
 * Mirrors the Vite dev proxy in run/vite.config.js:
 *   - Injects x-api-key from the ANTHROPIC_API_KEY env binding (server-side only;
 *     the key never reaches the browser).
 *   - Injects anthropic-version.
 *   - Strips browser-origin headers so Anthropic treats this as a server-side call.
 *
 * The browser's fetch shim in run/src/main.jsx rewrites
 *   https://api.anthropic.com/v1/messages  →  /api/anthropic/v1/messages
 * and Cloudflare routes /api/anthropic/* here.
 */

export async function onRequest(context) {
  const { request, env, params } = context;

  // Reconstruct the upstream path. params.path is an array of route segments
  // (Pages Functions [[path]] capture), e.g. ['v1', 'messages'].
  const subpath = Array.isArray(params.path) ? params.path.join('/') : (params.path || '');
  const url = new URL(request.url);
  const upstream = `https://api.anthropic.com/${subpath}${url.search}`;

  // Copy incoming headers but drop the browser-origin ones that would make
  // Anthropic treat this as a direct-from-browser request.
  const headers = new Headers(request.headers);
  ['origin', 'referer', 'sec-fetch-mode', 'sec-fetch-site', 'sec-fetch-dest',
   'host', 'cf-connecting-ip', 'cf-ipcountry', 'cf-ray', 'cf-visitor',
   'x-forwarded-for', 'x-forwarded-proto', 'x-real-ip']
    .forEach((h) => headers.delete(h));

  // Inject auth + version. The key lives in the Pages env, never the bundle.
  if (!env.ANTHROPIC_API_KEY) {
    return new Response(
      JSON.stringify({ error: { message: 'ANTHROPIC_API_KEY not configured on this deploy' } }),
      { status: 500, headers: { 'content-type': 'application/json' } }
    );
  }
  headers.set('x-api-key', env.ANTHROPIC_API_KEY);
  headers.set('anthropic-version', '2023-06-01');

  // Forward. We pass the body through as a stream for POSTs.
  const upstreamRes = await fetch(upstream, {
    method: request.method,
    headers,
    body: (request.method === 'GET' || request.method === 'HEAD') ? undefined : request.body,
    // Required when forwarding a body stream on Workers/Pages
    redirect: 'follow',
  });

  // Pass the response through to the browser unchanged.
  const respHeaders = new Headers(upstreamRes.headers);
  // No CORS needed — same-origin call.
  return new Response(upstreamRes.body, {
    status: upstreamRes.status,
    statusText: upstreamRes.statusText,
    headers: respHeaders,
  });
}
