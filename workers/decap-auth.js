function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}

function buildSetCookie(value) {
  return `decap_oauth_state=${value}; HttpOnly; Path=/; Max-Age=600; SameSite=Lax; Secure`;
}

function randomState() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return btoa(String.fromCharCode(...bytes)).replace(/[+/=]/g, '').slice(0, 24);
}

function html(body, status = 200) {
  return new Response(`<!doctype html><html><body>${body}</body></html>`, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=UTF-8',
      'Cache-Control': 'no-store',
    },
  });
}

function readCookie(request, key) {
  const cookie = request.headers.get('Cookie') || '';
  const pairs = cookie.split(';').map((entry) => entry.trim());
  const hit = pairs.find((pair) => pair.startsWith(`${key}=`));
  if (!hit) return '';
  return hit.slice(key.length + 1);
}

async function exchangeCodeForToken({ code, id, secret }) {
  const payload = {
    client_id: id,
    client_secret: secret,
    code,
  };

  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    return { ok: false, error: `GitHub token exchange failed with status ${response.status}` };
  }

  const data = await response.json().catch(() => null);
  if (!data || !data.access_token) {
    return { ok: false, error: 'GitHub token exchange returned no access_token' };
  }

  return { ok: true, token: data.access_token };
}

function callbackSuccessHtml(token) {
  const payload = JSON.stringify({ token, provider: 'github' });
  return `
  <script>
    (function() {
      if (window.opener) {
        window.opener.postMessage('authorization:github:success:${payload}', '*');
      }
      window.close();
    })();
  </script>
  <p>Autorizacion completada. Puedes cerrar esta ventana.</p>`;
}

function callbackErrorHtml(message) {
  const safeMessage = JSON.stringify(message);
  return `
  <script>
    (function() {
      if (window.opener) {
        window.opener.postMessage('authorization:github:error:${safeMessage}', '*');
      }
    })();
  </script>
  <p>${message}</p>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return new Response('ok', { status: 200 });
    }

    const oauthId = env.GITHUB_OAUTH_ID;
    const oauthSecret = env.GITHUB_OAUTH_SECRET;
    if (!oauthId || !oauthSecret) {
      return json({ ok: false, error: 'Missing GITHUB_OAUTH_ID or GITHUB_OAUTH_SECRET' }, 500);
    }

    if (url.pathname === '/auth') {
      const state = randomState();
      const callbackUrl = `${url.origin}/callback?provider=github`;
      const githubAuthorizeUrl = new URL('https://github.com/login/oauth/authorize');
      githubAuthorizeUrl.searchParams.set('client_id', oauthId);
      githubAuthorizeUrl.searchParams.set('redirect_uri', callbackUrl);
      githubAuthorizeUrl.searchParams.set('scope', 'repo,user');
      githubAuthorizeUrl.searchParams.set('state', state);

      return new Response(null, {
        status: 302,
        headers: {
          Location: githubAuthorizeUrl.toString(),
          'Set-Cookie': buildSetCookie(state),
          'Cache-Control': 'no-store',
        },
      });
    }

    if (url.pathname === '/callback') {
      const error = url.searchParams.get('error');
      if (error) {
        return html(callbackErrorHtml(`GitHub OAuth error: ${error}`), 400);
      }

      const code = url.searchParams.get('code') || '';
      const incomingState = url.searchParams.get('state') || '';
      const expectedState = readCookie(request, 'decap_oauth_state');

      if (!code) {
        return html(callbackErrorHtml('Missing OAuth code'), 400);
      }

      if (!incomingState || !expectedState || incomingState !== expectedState) {
        return html(callbackErrorHtml('Invalid OAuth state'), 400);
      }

      const exchange = await exchangeCodeForToken({ code, id: oauthId, secret: oauthSecret });
      if (!exchange.ok) {
        return html(callbackErrorHtml(exchange.error), 502);
      }

      return new Response(callbackSuccessHtml(exchange.token), {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=UTF-8',
          'Cache-Control': 'no-store',
          'Set-Cookie': 'decap_oauth_state=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax; Secure',
        },
      });
    }

    return json({ ok: false, error: 'Not found' }, 404);
  },
};
