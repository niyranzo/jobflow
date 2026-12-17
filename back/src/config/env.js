// Lee y valida las variables de entorno (back/.env).
// Si falta algo importante, el servidor no arranca y te dice qué falta.
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

// Carga back/.env aunque ejecutes el comando desde otra carpeta
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });

function required(name) {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(
      `Falta la variable de entorno ${name}. Revisa back/.env (usa .env.example como plantilla).`
    );
  }
  return value;
}

function port(name, fallback) {
  const raw = process.env[name] ?? String(fallback);
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`${name} debe ser un puerto válido (1-65535). Valor recibido: "${raw}"`);
  }
  return value;
}

// URL opcional: vacía = no configurada; si existe, debe ser http(s)
function optionalHttpUrl(name) {
  const raw = (process.env[name] ?? '').trim();
  if (raw === '') return '';
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`${name} no es una URL válida (por ejemplo: http://localhost:5678/webhook/mi-ruta).`);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`${name} debe empezar por http:// o https://.`);
  }
  return raw;
}

// --- n8n (sincronización). Todo es opcional: sin configurar, el resto de la API funciona igual ---
const webhookHeaderName = (process.env.N8N_WEBHOOK_HEADER_NAME ?? '').trim();
const webhookHeaderValue = process.env.N8N_WEBHOOK_HEADER_VALUE ?? '';

if (webhookHeaderName && !/^[A-Za-z0-9-]+$/.test(webhookHeaderName)) {
  throw new Error('N8N_WEBHOOK_HEADER_NAME solo puede contener letras, números y guiones (por ejemplo: X-JobFlow-Key).');
}
if (webhookHeaderName && webhookHeaderValue === '') {
  throw new Error('Has indicado N8N_WEBHOOK_HEADER_NAME pero falta N8N_WEBHOOK_HEADER_VALUE.');
}
if (!webhookHeaderName && webhookHeaderValue !== '') {
  throw new Error('Has indicado N8N_WEBHOOK_HEADER_VALUE pero falta N8N_WEBHOOK_HEADER_NAME.');
}
if (/[\r\n]/.test(webhookHeaderValue)) {
  throw new Error('N8N_WEBHOOK_HEADER_VALUE no puede contener saltos de línea.');
}

export const env = {
  port: port('PORT', 4000),
  // Solo accesible desde este ordenador: la API puede borrar ofertas y no tiene usuarios.
  host: process.env.HOST || '127.0.0.1',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: port('DB_PORT', 5432),
    database: required('DB_NAME'),
    user: required('DB_USER'),
    password: required('DB_PASSWORD'),
  },
  n8n: {
    // Dirección de n8n, usada para consultar el estado de las ejecuciones (API pública de n8n)
    baseUrl: (optionalHttpUrl('N8N_BASE_URL') || 'http://localhost:5678').replace(/\/+$/, ''),
    // URL de PRODUCCIÓN del webhook (la que empieza por /webhook/, no /webhook-test/)
    webhookUrl: optionalHttpUrl('N8N_WEBHOOK_URL'),
    webhookHeaderName,
    webhookHeaderValue,
    // Clave de la API de n8n (Settings → n8n API)
    apiKey: (process.env.N8N_API_KEY ?? '').trim(),
  },
};
