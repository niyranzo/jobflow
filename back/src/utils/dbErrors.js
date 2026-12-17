// Reconoce errores de conexión/acceso a PostgreSQL y los traduce a mensajes comprensibles.
import { env } from '../config/env.js';

const DB_ERROR_CODES = new Set([
  'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'ECONNRESET',
  '28P01', '28000', '3D000', '42P01', '57P01', '08000', '08001', '08003', '08006',
]);

function isTimeout(err) {
  return String(err?.message ?? '').includes('timeout exceeded when trying to connect');
}

export function isDbError(err) {
  if (DB_ERROR_CODES.has(err?.code)) return true;
  const message = String(err?.message ?? '');
  return isTimeout(err) || message.includes('Connection terminated');
}

export function describeDbError(err) {
  const { host, port, database, user } = env.db;
  if (isTimeout(err)) {
    return `PostgreSQL no responde en ${host}:${port}. Revisa que el contenedor esté arrancado.`;
  }
  switch (err.code) {
    case 'ECONNREFUSED':
      return `No se puede conectar a PostgreSQL en ${host}:${port}. ¿Está el contenedor "jobflow-postgres" arrancado y el puerto publicado en el docker-compose?`;
    case 'ETIMEDOUT':
    case 'ENOTFOUND':
      return `PostgreSQL no responde en ${host}:${port}. Revisa DB_HOST y DB_PORT en back/.env.`;
    case 'ECONNRESET':
    case '57P01':
    case '08000':
    case '08001':
    case '08003':
    case '08006':
      return 'Se ha perdido la conexión con PostgreSQL. Inténtalo de nuevo en unos segundos.';
    case '28P01':
      return `PostgreSQL rechazó la contraseña del usuario "${user}". Revisa DB_PASSWORD en back/.env.`;
    case '28000':
      return `El usuario "${user}" no tiene acceso a PostgreSQL. Revisa DB_USER en back/.env.`;
    case '3D000':
      return `La base de datos "${database}" no existe. Revisa DB_NAME en back/.env.`;
    case '42P01':
      return 'Falta una tabla en la base de datos. Ejecuta «npm run migrate» en back/ (y comprueba que existe public.ofertas).';
    default:
      return 'Error inesperado al consultar PostgreSQL. Mira la consola del backend para más detalles.';
  }
}
