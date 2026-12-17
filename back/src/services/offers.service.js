// Servicio de ofertas: construye y ejecuta las consultas SQL.
// Todos los valores del usuario viajan como parámetros ($1, $2...) y nunca
// se pegan dentro del texto SQL, así no es posible una inyección SQL.
import { pool } from '../config/db.js';

// fecha_registro es TIMESTAMP *sin* zona horaria: guarda la hora local del servidor
// PostgreSQL. Con AT TIME ZONE la convertimos al instante real, de modo que el
// navegador la muestre bien (en hora de Madrid) sin depender de cómo esté
// configurada la zona horaria de Docker.
const FECHA = `(fecha_registro AT TIME ZONE current_setting('TimeZone')) AS fecha_registro`;

// El listado no incluye "descripcion" (puede ser larga): se pide al abrir una oferta.
// message_id tampoco se expone: es un dato interno de Gmail.
const ESTADO = `COALESCE(s.estado, 'PENDIENTE')`;
const LIST_COLUMNS = `id, puesto, empresa, ubicacion, categoria, enlace, ${FECHA}, ${ESTADO} AS estado`;
const DETAIL_COLUMNS = `${LIST_COLUMNS}, descripcion`;
// Sin fila de seguimiento, la oferta está pendiente
const FROM = `FROM public.ofertas LEFT JOIN public.ofertas_seguimiento s ON s.oferta_id = id`;

// En un ILIKE, % y _ son comodines: los escapamos para que se busquen como texto normal
function escapeLike(text) {
  return text.replace(/[\\%_]/g, '\\$&');
}

function buildWhere({ search, categoria, ubicacion, estado }) {
  const conditions = [];
  const params = [];

  if (search) {
    params.push(`%${escapeLike(search)}%`);
    conditions.push(`(puesto ILIKE $${params.length} OR empresa ILIKE $${params.length})`);
  }

  if (categoria === 'OTROS') {
    // "Otros" = todo lo que no es IT ni Atención al Cliente (igual que la tarjeta de estadísticas)
    conditions.push(`(categoria IS DISTINCT FROM 'IT' AND categoria IS DISTINCT FROM 'ATENCION_CLIENTE')`);
  } else if (categoria) {
    params.push(categoria);
    conditions.push(`categoria = $${params.length}`);
  }

  if (ubicacion) {
    params.push(`%${escapeLike(ubicacion)}%`);
    conditions.push(`ubicacion ILIKE $${params.length}`);
  }

  if (estado) {
    params.push(estado);
    conditions.push(`${ESTADO} = $${params.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { where, params };
}

export async function getOffers(filters) {
  const { page, limit, order } = filters;
  const { where, params } = buildWhere(filters);

  // "order" ya está validado como asc/desc: se elige entre dos textos fijos
  const direction = order === 'asc' ? 'ASC' : 'DESC';
  const offset = (page - 1) * limit;

  const countQuery = pool.query(`SELECT COUNT(*)::int AS total ${FROM} ${where}`, params);
  const dataQuery = pool.query(
    `SELECT ${LIST_COLUMNS}
       ${FROM}
       ${where}
      ORDER BY fecha_registro ${direction} NULLS LAST, id ${direction}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset]
  );

  const [{ rows: countRows }, { rows }] = await Promise.all([countQuery, dataQuery]);
  const total = countRows[0].total;

  return {
    data: rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getOfferById(id) {
  const { rows } = await pool.query(
    `SELECT ${DETAIL_COLUMNS} ${FROM} WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}
