// Servicio de estadísticas: todo se calcula en PostgreSQL con datos reales.
import { pool } from '../config/db.js';

export async function getStats() {
  const { rows } = await pool.query(`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE categoria = 'IT')::int AS it,
      COUNT(*) FILTER (WHERE categoria = 'ATENCION_CLIENTE')::int AS atencion_cliente,
      COUNT(*) FILTER (
        WHERE categoria IS DISTINCT FROM 'IT'
          AND categoria IS DISTINCT FROM 'ATENCION_CLIENTE'
      )::int AS otros
    FROM public.ofertas
  `);

  const row = rows[0];
  return {
    total: row.total,
    it: row.it,
    atencionCliente: row.atencion_cliente,
    otros: row.otros,
  };
}
