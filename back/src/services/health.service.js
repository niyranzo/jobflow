// Servicio: comprueba que el backend puede hablar con PostgreSQL.
// (Los servicios contienen la lógica y el SQL; no saben nada de HTTP.)
import { pool } from '../config/db.js';

export { describeDbError } from '../utils/dbErrors.js';

export async function checkDatabase() {
  const startedAt = Date.now();
  const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM public.ofertas');
  return {
    connected: true,
    totalOffers: rows[0].total,
    latencyMs: Date.now() - startedAt,
  };
}
