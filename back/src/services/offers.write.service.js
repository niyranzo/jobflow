// Las ÚNICAS consultas que escriben en PostgreSQL. Usan writePool; todo lo demás sigue en solo lectura.
import { writePool } from '../config/db.js';

/** Guarda el estado de una oferta. Devuelve null si la oferta no existe. */
export async function setOfferStatus(id, estado) {
  const { rows } = await writePool.query(
    `INSERT INTO public.ofertas_seguimiento (oferta_id, estado)
     SELECT id, $2 FROM public.ofertas WHERE id = $1
     ON CONFLICT (oferta_id) DO UPDATE SET estado = EXCLUDED.estado, actualizado_en = now()
     RETURNING oferta_id AS id, estado`,
    [id, estado]
  );
  return rows[0] ?? null;
}

/** Borra la oferta de la base (su estado cae en cascada). Devuelve false si no existía. */
export async function deleteOfferById(id) {
  const { rowCount } = await writePool.query('DELETE FROM public.ofertas WHERE id = $1', [id]);
  return rowCount > 0;
}
