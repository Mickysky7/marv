import { buildCorsHeaders, buildRawEmail, resolveCorsOrigin, splitCsv } from './contact-shared.js';

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUBJECT = 'Nuevo contacto web - MARV';

function jsonResponse(payload, status, corsOrigin) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'Cache-Control': 'no-store',
      ...buildCorsHeaders(corsOrigin),
    },
  });
}

function getTrimmed(formData, field) {
  const value = formData.get(field);
  return typeof value === 'string' ? value.trim() : '';
}

export async function verifyTurnstile({ token, secret, remoteIp }) {
  const body = new URLSearchParams({
    secret,
    response: token,
  });

  if (remoteIp) {
    body.set('remoteip', remoteIp);
  }

  let verificationResponse;
  try {
    verificationResponse = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    });
  } catch {
    return false;
  }

  if (!verificationResponse.ok) {
    return false;
  }

  const data = await verificationResponse.json().catch(() => null);
  return Boolean(data && data.success);
}

export function buildPlainText(fields) {
  const {
    name,
    company,
    email,
    phone,
    serviceType,
    message,
    sentAt,
    sourceUrl,
    ip,
    country,
  } = fields;

  return [
    'Nueva solicitud de contacto web (MARV):',
    '',
    `Nombre: ${name}`,
    `Empresa: ${company || '-'}`,
    `Email: ${email}`,
    `Telefono: ${phone}`,
    `Tipo de proyecto: ${serviceType}`,
    '',
    'Mensaje:',
    message,
    '',
    `Fecha envio: ${sentAt}`,
    `URL origen: ${sourceUrl || '-'}`,
    `IP visitante: ${ip || '-'}`,
    `Pais visitante: ${country || '-'}`,
  ].join('\n');
}

async function buildEmailMessage(from, to, rawEmail) {
  try {
    const { EmailMessage } = await import('cloudflare:email');
    return new EmailMessage(from, to, rawEmail);
  } catch {
    // Local/node fallback so tests can validate logic without Cloudflare runtime.
    return { from, to, raw: rawEmail };
  }
}

export async function sendEmailWithFallback({ binding, from, to, rawEmail }) {
  const emailMessage = await buildEmailMessage(from, to, rawEmail);
  await binding.send(emailMessage);
}

export async function handleContact(request, env, corsOrigin) {
  const turnstileSecret = env.TURNSTILE_SECRET_KEY;
  const contactFromEmail = env.CONTACT_FROM_EMAIL;
  const contactToEmail = env.CONTACT_TO_EMAIL;
  const emailBinding = env.CONTACT_EMAIL;

  if (!turnstileSecret || !contactFromEmail || !contactToEmail || !emailBinding) {
    return jsonResponse(
      {
        ok: false,
        error:
          'El formulario no esta configurado completamente en el servidor. Escribenos por WhatsApp mientras lo resolvemos.',
      },
      500,
      corsOrigin
    );
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ ok: false, error: 'No se pudo procesar el formulario enviado.' }, 400, corsOrigin);
  }

  const honeypot = getTrimmed(formData, '_gotcha');
  if (honeypot) {
    return jsonResponse({ ok: true }, 200, corsOrigin);
  }

  const name = getTrimmed(formData, 'name');
  const company = getTrimmed(formData, 'company');
  const email = getTrimmed(formData, 'email');
  const phone = getTrimmed(formData, 'phone');
  const serviceType = getTrimmed(formData, 'service_type');
  const message = getTrimmed(formData, 'message');
  const turnstileToken = getTrimmed(formData, 'cf-turnstile-response');

  if (!name || !email || !phone || !serviceType || !message) {
    return jsonResponse({ ok: false, error: 'Completa todos los campos obligatorios.' }, 400, corsOrigin);
  }

  if (!EMAIL_REGEX.test(email)) {
    return jsonResponse({ ok: false, error: 'Ingresa un email valido.' }, 400, corsOrigin);
  }

  if (!turnstileToken) {
    return jsonResponse(
      { ok: false, error: 'Completa la verificacion anti-spam e intenta nuevamente.' },
      400,
      corsOrigin
    );
  }

  const remoteIp = request.headers.get('CF-Connecting-IP') || '';
  const turnstileOk = await verifyTurnstile({
    token: turnstileToken,
    secret: turnstileSecret,
    remoteIp,
  });

  if (!turnstileOk) {
    return jsonResponse(
      { ok: false, error: 'No pudimos validar la verificacion anti-spam. Intenta otra vez.' },
      400,
      corsOrigin
    );
  }

  const requestUrl = new URL(request.url);
  const sourceUrl = request.headers.get('Referer') || `${requestUrl.origin}/contacto`;
  const country = request.cf && request.cf.country ? request.cf.country : '';
  const sentAt = new Date().toISOString();

  const mailBody = buildPlainText({
    name,
    company,
    email,
    phone,
    serviceType,
    message,
    sentAt,
    sourceUrl,
    ip: remoteIp,
    country,
  });

  let rawEmail;
  try {
    rawEmail = buildRawEmail({
      from: contactFromEmail,
      to: contactToEmail,
      replyTo: email,
      subject: `${SUBJECT} - ${name}`,
      textBody: mailBody,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const responsePayload = {
      ok: false,
      error: 'No se pudo construir el correo de salida. Intenta nuevamente en unos minutos.',
    };

    if (env.CONTACT_DEBUG === 'true') {
      responsePayload.reason = errorMessage;
    }

    console.error('Contact mail build failed', {
      error: errorMessage,
      from: contactFromEmail,
      to: contactToEmail,
    });

    return jsonResponse(responsePayload, 500, corsOrigin);
  }

  try {
    await sendEmailWithFallback({
      binding: emailBinding,
      from: contactFromEmail,
      to: contactToEmail,
      rawEmail,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const responsePayload = {
      ok: false,
      error: 'No se pudo enviar la solicitud en este momento. Intenta nuevamente o escribenos por WhatsApp.',
    };

    if (env.CONTACT_DEBUG === 'true') {
      responsePayload.reason = errorMessage;
    }

    console.error('Contact mail send failed', {
      error: errorMessage,
      from: contactFromEmail,
      to: contactToEmail,
    });

    return jsonResponse(responsePayload, 502, corsOrigin);
  }

  return jsonResponse({ ok: true }, 200, corsOrigin);
}

export default {
  async fetch(request, env) {
    const requestOrigin = request.headers.get('Origin') || '';
    const allowedOrigins = splitCsv(env.CORS_ALLOW_ORIGINS);
    const corsOrigin = resolveCorsOrigin(requestOrigin, allowedOrigins);
    try {
      if (requestOrigin && allowedOrigins.length > 0 && !corsOrigin) {
        return jsonResponse(
          { ok: false, error: 'Origen no autorizado para esta API.' },
          403,
          ''
        );
      }

      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: buildCorsHeaders(corsOrigin),
        });
      }

      if (request.method !== 'POST') {
        return jsonResponse({ ok: false, error: 'Metodo no permitido.' }, 405, corsOrigin);
      }

      return handleContact(request, env, corsOrigin);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const responsePayload = {
        ok: false,
        error: 'Error interno al procesar la solicitud. Intenta nuevamente en unos minutos.',
      };

      if (env.CONTACT_DEBUG === 'true') {
        responsePayload.reason = errorMessage;
      }

      console.error('Unhandled contact API error', { error: errorMessage });
      return jsonResponse(responsePayload, 500, corsOrigin);
    }
  },
};
