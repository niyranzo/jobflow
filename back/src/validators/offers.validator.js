// Valida y normaliza lo que llega del navegador antes de tocar la base de datos.
// Si algo no es válido lanza un HttpError 400 con un mensaje claro.
import { HttpError } from '../errors/HttpError.js';
import { STATUSES } from './status.js';

export const CATEGORIES = ['IT', 'ATENCION_CLIENTE', 'OTROS'];

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;
const MAX_PAGE = 1_000_000;
const MAX_TEXT_LENGTH = 100;
const MAX_INT4 = 2_147_483_647; // el id es un SERIAL (entero de 4 bytes)

// Texto opcional: sin espacios sobrantes, vacío = no se usa el filtro
function optionalText(value, name) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw new HttpError(400, `El parámetro "${name}" debe ser un texto (no repetirlo en la URL).`);
  }
  const text = value.trim();
  if (text === '') return undefined;
  if (text.length > MAX_TEXT_LENGTH) {
    throw new HttpError(400, `El parámetro "${name}" no puede superar ${MAX_TEXT_LENGTH} caracteres.`);
  }
  return text;
}

function integerInRange(value, name, { fallback, min, max }) {
  if (value === undefined || value === '') return fallback;
  if (typeof value !== 'string' || !/^\d{1,9}$/.test(value)) {
    throw new HttpError(400, `El parámetro "${name}" debe ser un número entero.`);
  }
  const number = Number(value);
  if (number < min || number > max) {
    throw new HttpError(400, `El parámetro "${name}" debe estar entre ${min} y ${max}.`);
  }
  return number;
}

function assertStatus(estado) {
  if (!STATUSES.includes(estado)) {
    throw new HttpError(400, `El estado debe ser uno de: ${STATUSES.join(', ')}.`);
  }
}

// Cuerpo de PATCH /api/offers/:id/estado → { "estado": "APLICADA" }
export function parseStatusBody(body) {
  const estado = typeof body?.estado === 'string' ? body.estado.trim().toUpperCase() : '';
  assertStatus(estado);
  return estado;
}

// Query de GET /api/offers → filtros limpios y seguros
export function parseListQuery(query) {
  const categoria = optionalText(query.categoria, 'categoria')?.toUpperCase();
  if (categoria && !CATEGORIES.includes(categoria)) {
    throw new HttpError(400, `La categoría debe ser una de: ${CATEGORIES.join(', ')}.`);
  }

  const order = optionalText(query.order, 'order')?.toLowerCase() ?? 'desc';
  if (order !== 'asc' && order !== 'desc') {
    throw new HttpError(400, 'El parámetro "order" debe ser "asc" o "desc".');
  }

  const estado = optionalText(query.estado, 'estado')?.toUpperCase();
  if (estado) assertStatus(estado);

  return {
    page: integerInRange(query.page, 'page', { fallback: 1, min: 1, max: MAX_PAGE }),
    limit: integerInRange(query.limit, 'limit', { fallback: DEFAULT_LIMIT, min: 1, max: MAX_LIMIT }),
    search: optionalText(query.search, 'search'),
    categoria,
    estado,
    ubicacion: optionalText(query.ubicacion, 'ubicacion'),
    order,
  };
}

// Parámetro :id de GET /api/offers/:id
export function parseOfferId(raw) {
  if (typeof raw !== 'string' || !/^\d{1,10}$/.test(raw) || Number(raw) < 1 || Number(raw) > MAX_INT4) {
    throw new HttpError(400, 'El identificador de la oferta debe ser un número entero válido.');
  }
  return Number(raw);
}
