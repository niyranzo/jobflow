// Controlador: recibe la petición HTTP y devuelve la respuesta.
// Delega el trabajo real en el servicio.
import { checkDatabase, describeDbError } from '../services/health.service.js';

export async function getHealth(req, res) {
  try {
    const database = await checkDatabase();
    res.json({ status: 'ok', database });
  } catch (err) {
    console.error('[health] Fallo al consultar PostgreSQL:', err.code || '', err.message);
    res.status(503).json({
      status: 'error',
      database: { connected: false, message: describeDbError(err) },
    });
  }
}
