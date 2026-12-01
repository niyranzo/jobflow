// Comunicación con n8n. Es el ÚNICO archivo que conoce la URL del webhook y las claves.
//
// - triggerSync(): llama al webhook; n8n responde enseguida con el id de la ejecución
//   (nodo "Respond to Webhook") y sigue trabajando por su cuenta.
// - getExecutionState(id): pregunta a la API de n8n cómo va esa ejecución.
//
// Los mensajes de error están pensados para verse en el dashboard: no incluyen URLs ni claves.
import { env } from '../config/env.js';
import { HttpError } from '../errors/HttpError.js';

const REQUEST_TIMEOUT_MS = 15_000;
const EXECUTION_ID = /^\d{1,18}$/;

export function isValidExecutionId(value) {
  return typeof value === 'string' && EXECUTION_ID.test(value);
}

export function missingSyncConfig() {
  const missing = [];
  if (!env.n8n.webhookUrl) missing.push('N8N_WEBHOOK_URL');
  if (!env.n8n.apiKey) missing.push('N8N_API_KEY');
  return missing;
}

function assertConfigured(names) {
  const missing = missingSyncConfig().filter((name) => names.includes(name));
  if (missing.length > 0) {
    throw new HttpError(
      503,
      `La sincronización no está configurada: falta ${missing.join(' y ')} en back/.env.`
    );
  }
}

async function n8nFetch(url, init, what) {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  } catch (err) {
    console.error(`[n8n] ${what}: ${err.name} ${err.cause?.code ?? err.message}`);
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      throw new HttpError(504, 'n8n no ha respondido a tiempo. Comprueba que está funcionando con normalidad.');
    }
    throw new HttpError(
      502,
      'No se puede conectar con n8n. Comprueba que el contenedor «jobflow» está arrancado y que N8N_BASE_URL / N8N_WEBHOOK_URL son correctas.'
    );
  }
}

async function readBody(response) {
  const text = await response.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // no era JSON
  }
  return { text, json };
}

function logUnexpected(what, response, text) {
  console.error(`[n8n] ${what}: respuesta ${response.status} ${text.slice(0, 200).replace(/\s+/g, ' ')}`);
}

// El webhook puede devolver { executionId } o una lista [{ executionId }] según cómo se configure el nodo
function extractExecutionId(json) {
  const item = Array.isArray(json) ? json[0] : json;
  const raw = item?.executionId ?? item?.id;
  const id = typeof raw === 'number' ? String(raw) : raw;
  return isValidExecutionId(id) ? id : null;
}

/** Inicia la sincronización en n8n y devuelve el id de la ejecución. */
export async function triggerSync() {
  assertConfigured(['N8N_WEBHOOK_URL', 'N8N_API_KEY']);

  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (env.n8n.webhookHeaderName) headers[env.n8n.webhookHeaderName] = env.n8n.webhookHeaderValue;

  const response = await n8nFetch(
    env.n8n.webhookUrl,
    { method: 'POST', headers, body: JSON.stringify({ source: 'jobflow-dashboard' }) },
    'webhook'
  );
  const { text, json } = await readBody(response);

  if (response.status === 401 || response.status === 403) {
    logUnexpected('webhook', response, text);
    throw new HttpError(
      502,
      'n8n ha rechazado la petición. Revisa que N8N_WEBHOOK_HEADER_NAME y N8N_WEBHOOK_HEADER_VALUE coinciden con la credencial Header Auth del Webhook.'
    );
  }
  if (response.status === 404) {
    logUnexpected('webhook', response, text);
    throw new HttpError(
      502,
      'n8n no encuentra el webhook. Comprueba que el workflow está activo y que N8N_WEBHOOK_URL es la URL de producción (/webhook/…, no /webhook-test/…).'
    );
  }
  if (!response.ok) {
    logUnexpected('webhook', response, text);
    throw new HttpError(502, 'n8n ha devuelto un error al iniciar la sincronización. Mira el historial de ejecuciones de n8n.');
  }

  const id = extractExecutionId(json);
  if (!id) {
    logUnexpected('webhook sin executionId', response, text);
    throw new HttpError(
      502,
      'El webhook de n8n ha respondido, pero no ha devuelto el identificador de la ejecución. El nodo «Respond to Webhook» debe devolver {"executionId": "{{ $execution.id }}"}.'
    );
  }
  return id;
}

// Quita URLs y recorta el texto de un error de n8n antes de enseñarlo
function cleanMessage(text) {
  return text.replace(/https?:\/\/\S+/g, '«enlace»').replace(/\s+/g, ' ').trim().slice(0, 300);
}

// Intenta explicar por qué falló una ejecución usando los datos que guarda n8n
async function describeFailure(id, rawStatus) {
  if (rawStatus === 'crashed') {
    return 'n8n se ha detenido en mitad de la ejecución. Comprueba que el contenedor «jobflow» sigue arrancado.';
  }
  if (rawStatus === 'canceled') {
    return 'La ejecución se ha cancelado en n8n.';
  }
  try {
    const response = await n8nFetch(
      `${env.n8n.baseUrl}/api/v1/executions/${id}?includeData=true`,
      { headers: { 'X-N8N-API-KEY': env.n8n.apiKey, Accept: 'application/json' } },
      'detalle del error'
    );
    if (response.ok) {
      const { json } = await readBody(response);
      const result = json?.data?.resultData;
      const message = result?.error?.message;
      const node = result?.error?.node?.name ?? result?.lastNodeExecuted;
      if (typeof message === 'string' && message.trim() !== '') {
        const where = typeof node === 'string' && node ? `el nodo «${cleanMessage(node)}»` : 'la ejecución';
        return `Ha fallado ${where}: ${cleanMessage(message)}`;
      }
    }
  } catch {
    // Si no se puede leer el detalle, se usa el mensaje general
  }
  return 'La ejecución ha terminado con un error en n8n. Mira su detalle en el historial de ejecuciones de n8n.';
}

/**
 * Estado real de una ejecución de n8n:
 *   { id, status: 'syncing' | 'completed' | 'error', startedAt, stoppedAt, message? }
 * Solo se devuelve "completed" cuando n8n confirma que terminó con éxito.
 */
export async function getExecutionState(id) {
  assertConfigured(['N8N_API_KEY']);

  const response = await n8nFetch(
    `${env.n8n.baseUrl}/api/v1/executions/${id}`,
    { headers: { 'X-N8N-API-KEY': env.n8n.apiKey, Accept: 'application/json' } },
    'estado de la ejecución'
  );
  const { text, json } = await readBody(response);

  if (response.status === 401 || response.status === 403) {
    throw new HttpError(502, 'n8n ha rechazado la clave de su API. Revisa N8N_API_KEY (n8n → Settings → n8n API).');
  }
  if (response.status === 404) {
    throw new HttpError(
      404,
      'n8n no conoce esa ejecución. Puede haberse borrado, o n8n no guarda las ejecuciones correctas (ajustes del workflow: «Save successful production executions»).'
    );
  }
  if (!response.ok || !json || typeof json !== 'object') {
    logUnexpected('estado de la ejecución', response, text);
    throw new HttpError(502, 'n8n ha devuelto una respuesta inesperada al consultar la ejecución.');
  }

  const raw = String(json.status ?? '');
  const base = { id: String(id), startedAt: json.startedAt ?? null, stoppedAt: json.stoppedAt ?? null };

  switch (raw) {
    case 'success':
      return { ...base, status: 'completed' };
    case 'error':
    case 'crashed':
    case 'canceled':
      return { ...base, status: 'error', message: await describeFailure(id, raw) };
    case 'new':
    case 'running':
    case 'waiting':
    case 'unknown':
      return { ...base, status: 'syncing' };
    default:
      console.error(`[n8n] estado de ejecución no reconocido: "${raw}"`);
      return { ...base, status: 'syncing' };
  }
}
