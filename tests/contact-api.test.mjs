import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildPlainText } from '../workers/contact-api.js';

test('buildPlainText renders core fields', () => {
  const output = buildPlainText({
    name: 'Miguel',
    company: 'MARV',
    email: 'miguel@example.com',
    phone: '+56993510736',
    serviceType: 'Plataforma de Datos',
    message: 'Necesito apoyo en arquitectura.',
    sentAt: '2026-02-20T00:00:00.000Z',
    sourceUrl: 'https://marv.lat/contacto',
    ip: '127.0.0.1',
    country: 'CL',
  });

  assert.match(output, /Nueva solicitud de contacto web \(MARV\)/);
  assert.match(output, /Nombre: Miguel/);
  assert.match(output, /Tipo de proyecto: Plataforma de Datos/);
  assert.match(output, /Necesito apoyo en arquitectura\./);
});
