import { createMimeMessage } from 'mimetext/browser';

export function splitCsv(value) {
  return String(value || '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function stripTrailingSlash(value) {
  return value.endsWith('/') ? value.slice(0, -1) : value;
}

export function normalizeOriginFromRule(rule) {
  const cleaned = stripTrailingSlash(rule);
  if (!cleaned) {
    return '';
  }

  if (cleaned.includes('://')) {
    return cleaned;
  }

  return `https://${cleaned}`;
}

export function matchesWildcardHostname(hostname, wildcardRule) {
  const suffix = wildcardRule.startsWith('*.') ? wildcardRule.slice(1) : wildcardRule;
  return hostname.endsWith(suffix);
}

export function isOriginAllowed(requestOrigin, rule) {
  if (!rule) {
    return false;
  }

  if (rule === '*') {
    return true;
  }

  let requestUrl;
  try {
    requestUrl = new URL(requestOrigin);
  } catch {
    return false;
  }

  const normalizedRule = normalizeOriginFromRule(rule);
  if (!normalizedRule) {
    return false;
  }

  if (normalizedRule.includes('://*.')) {
    const [ruleProtocol, wildcardHost] = normalizedRule.split('://');
    const requestProtocol = requestUrl.protocol.replace(':', '');

    if (ruleProtocol && ruleProtocol !== requestProtocol) {
      return false;
    }

    return matchesWildcardHostname(requestUrl.hostname, wildcardHost);
  }

  if (normalizedRule.startsWith('*.')) {
    return matchesWildcardHostname(requestUrl.hostname, normalizedRule);
  }

  return stripTrailingSlash(requestUrl.origin) === normalizedRule;
}

export function resolveCorsOrigin(requestOrigin, allowlist) {
  if (!requestOrigin || allowlist.length === 0) {
    return '';
  }

  for (const rule of allowlist) {
    if (isOriginAllowed(requestOrigin, rule)) {
      return rule === '*' ? '*' : requestOrigin;
    }
  }

  return '';
}

export function buildCorsHeaders(corsOrigin) {
  if (!corsOrigin) {
    return {};
  }

  return {
    'Access-Control-Allow-Origin': corsOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Accept, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

export function sanitizeHeaderValue(value) {
  return String(value || '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

export function extractDomainFromEmail(address) {
  const value = sanitizeHeaderValue(address);
  const atIndex = value.lastIndexOf('@');
  if (atIndex === -1) {
    return 'marv.lat';
  }

  const domain = value.slice(atIndex + 1).trim().toLowerCase();
  return domain || 'marv.lat';
}

export function buildMessageId(fromAddress) {
  const domain = extractDomainFromEmail(fromAddress);
  const randomToken = `${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 10)}`;
  return `<${randomToken}@${domain}>`;
}

export function buildRawEmail({ from, to, replyTo, subject, textBody }) {
  const safeFrom = sanitizeHeaderValue(from);
  const safeTo = sanitizeHeaderValue(to);
  const safeReplyTo = sanitizeHeaderValue(replyTo);
  const safeSubject = sanitizeHeaderValue(subject);
  const safeDate = new Date().toUTCString();
  const safeMessageId = buildMessageId(safeFrom);

  try {
    const message = createMimeMessage();
    message.setSender({ addr: safeFrom });
    message.setRecipient(safeTo);
    message.setSubject(safeSubject);
    message.setHeader('Date', safeDate);
    message.setHeader('Message-ID', safeMessageId);

    if (safeReplyTo) {
      message.setHeader('Reply-To', safeReplyTo);
    }

    message.addMessage({
      contentType: 'text/plain',
      data: textBody,
    });

    return message.asRaw();
  } catch {
    return [
      `From: ${safeFrom}`,
      `To: ${safeTo}`,
      safeReplyTo ? `Reply-To: ${safeReplyTo}` : '',
      `Subject: ${safeSubject}`,
      `Date: ${safeDate}`,
      `Message-ID: ${safeMessageId}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: 8bit',
      '',
      textBody,
    ]
      .filter(Boolean)
      .join('\r\n');
  }
}
