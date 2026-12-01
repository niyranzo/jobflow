// Middlewares de error. Siempre responden JSON y nunca filtran detalles internos.
import { HttpError } from '../errors/HttpError.js';
import { describeDbError, isDbError } from '../utils/dbErrors.js';

export function notFound(req, res) {
  res.status(404).json({ status: 'error', message: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

// Express reconoce un manejador de errores por sus 4 parámetros
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Errores lanzados a propósito (validación, n8n...): su mensaje ya es comprensible
  if (err instanceof HttpError) {
    if (err.status >= 500) console.error(`[error] ${err.status} ${err.message}`);
    return res.status(err.status).json({ status: 'error', message: err.message, ...err.extra });
  }

  // Problemas con PostgreSQL: 503 con un mensaje que explique qué revisar
  if (isDbError(err)) {
    console.error('[db]', err.code || '', err.message);
    return res.status(503).json({ status: 'error', message: describeDbError(err) });
  }

  const status = err.status || 500;
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({
    status: 'error',
    message: status >= 500 ? 'Error interno del servidor.' : err.message,
  });
}
