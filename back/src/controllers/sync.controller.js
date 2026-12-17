import { HttpError } from '../errors/HttpError.js';
import { isValidExecutionId } from '../services/n8n.service.js';
import { getCurrentSync, getSyncStatus, startSync } from '../services/sync.service.js';

export async function postSync(req, res) {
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
