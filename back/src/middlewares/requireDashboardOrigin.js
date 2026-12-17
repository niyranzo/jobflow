// Un navegador siempre indica de qué web viene una petición que cambia datos. Se rechaza
// cualquier otra que no sea el dashboard, para que otra página abierta no pueda actuar.
import { env } from '../config/env.js';
import { HttpError } from '../errors/HttpError.js';

export function requireDashboardOrigin(req, res, next) {
  const origin = req.get('Origin');
  if (origin && origin !== env.corsOrigin) throw new HttpError(403, 'Origen no permitido.');
  next();
}
