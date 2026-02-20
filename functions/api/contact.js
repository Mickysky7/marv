const DEFAULT_UPSTREAM = 'https://marv-contact-api.YOUR_ACCOUNT.workers.dev/';
const REQUEST_TIMEOUT_MS = 15000;

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'Cache-Control': 'no-store',
    },
  });
}

function resolveUpstream(env) {
  const raw = typeof env.CONTACT_API_UPSTREAM === 'string' ? env.CONTACT_API_UPSTREAM.trim() : '';
  const candidate = raw || DEFAULT_UPSTREAM;

  try {
    const url = new URL(candidate);
    return url.toString();
  } catch {
    return DEFAULT_UPSTREAM;
  }
}

function sanitizeUpstreamTarget(upstream, requestUrl) {
  try {
    const upstreamUrl = new URL(upstream);

    if (!['http:', 'https:'].includes(upstreamUrl.protocol)) {
      return DEFAULT_UPSTREAM;
    }

    // Avoid recursive proxy loops if env var points to the same Pages domain.
    if (upstreamUrl.origin === requestUrl.origin) {
      return DEFAULT_UPSTREAM;
    }

    return upstreamUrl.toString();
  } catch {
    return DEFAULT_UPSTREAM;
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'POST, OPTIONS',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequestPost(context) {
  const requestUrl = new URL(context.request.url);
  const upstream = sanitizeUpstreamTarget(resolveUpstream(context.env || {}), requestUrl);
  const contentType = context.request.headers.get('Content-Type') || '';

  let body;
  try {
    body = await context.request.arrayBuffer();
  } catch {
    return jsonResponse({ ok: false, error: 'No se pudo leer el formulario enviado.' }, 400);
  }

  const headers = new Headers();
  headers.set('Accept', 'application/json');
  if (contentType) {
    headers.set('Content-Type', contentType);
  }

  const referrer = context.request.headers.get('Referer');
  if (referrer) {
    headers.set('Referer', referrer);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const upstreamResponse = await fetch(upstream, {
      method: 'POST',
      headers,
      body,
      signal: controller.signal,
    });

    const upstreamContentType =
      upstreamResponse.headers.get('Content-Type') || 'application/json; charset=UTF-8';
    const upstreamPayload = await upstreamResponse.text();

    return new Response(upstreamPayload, {
      status: upstreamResponse.status,
      headers: {
        'Content-Type': upstreamContentType,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    const debugReason = error instanceof Error ? error.message : String(error);
    const payload = {
      ok: false,
      error: 'No fue posible procesar la solicitud. Intenta nuevamente en unos minutos.',
    };

    if (context.env && context.env.CONTACT_PROXY_DEBUG === 'true') {
      payload.reason = debugReason;
    }

    return jsonResponse(payload, 502);
  } finally {
    clearTimeout(timeoutId);
  }
}
