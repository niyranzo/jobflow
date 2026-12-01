// Lógica de la sincronización manual: garantiza que solo haya una a la vez
// y recuerda cuál es la actual (en memoria; si reinicias el backend se olvida).
import { HttpError } from '../errors/HttpError.js';
import { getExecutionState, triggerSync } from './n8n.service.js';

// Si una sincronización lleva más de esto "en curso", se da por perdida y se permite lanzar otra
const STALE_AFTER_MS = 30 * 60 * 1000;

let current = null; // { id, startedAt }
let starting = false; // true mientras se llama al webhook (evita dos pulsaciones simultáneas)

// Devuelve la sincronización en curso (si n8n confirma que sigue trabajando) o null
async function findRunning() {
  if (!current) return null;

  if (Date.now() - Date.parse(current.startedAt) > STALE_AFTER_MS) {
    current = null;
    return null;
  }

  try {
    const state = await getExecutionState(current.id);
    if (state.status === 'syncing') return { ...state, startedAt: state.startedAt ?? current.startedAt };
  } catch (err) {
    // Si n8n no responde ahora, no bloqueamos: triggerSync dará el error adecuado
    console.error(`[sync] No se pudo comprobar la sincronización ${current.id}: ${err.message}`);
  }
  current = null;
  return null;
}

export async function startSync() {
  if (starting) {
    throw new HttpError(409, 'Ya se está iniciando una sincronización. Espera un momento.');
  }
  starting = true;
  try {
    const running = await findRunning();
    if (running) {
      throw new HttpError(409, 'Ya hay una sincronización en curso.', { data: { id: running.id } });
    }

    const id = await triggerSync();
    current = { id, startedAt: new Date().toISOString() };
    return { id, status: 'syncing', startedAt: current.startedAt, stoppedAt: null };
  } finally {
    starting = false;
  }
}

export async function getSyncStatus(id) {
  const state = await getExecutionState(id);
  if (state.status !== 'syncing' && current?.id === id) current = null;
  return state;
}

// Para que el dashboard pueda retomar una sincronización si se recarga la página
export async function getCurrentSync() {
  const running = await findRunning();
  return running ?? null;
}
