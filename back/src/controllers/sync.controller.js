import { env } from '../config/env.js';
import { HttpError } from '../errors/HttpError.js';
import { isValidExecutionId } from '../services/n8n.service.js';
import { getCurrentSync, getSyncStatus, startSync } from '../services/sync.service.js';

export async function postSync(req, res) {
  // Un navegador siempre indica de qué web viene la petición. Se rechaza cualquier otra
  // que no sea el dashboard, para que otra página abierta no pueda lanzar sincronizaciones.
  const origin = req.get('Origin');
  if (origin && origin !== env.corsOrigin) {
    throw new HttpError(403, 'Origen no permitido.');
  }
  res.status(202).json({ data: await startSync() });
}

export async function getStatus(req, res) {
  const { id } = req.params;
  if (!isValidExecutionId(id)) {
    throw new HttpError(400, 'El identificador de la sincronización no es válido.');
  }
  res.json({ data: await getSyncStatus(id) });
}

export async function getCurrent(req, res) {
  res.json({ data: await getCurrentSync() });
}
