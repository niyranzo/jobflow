// Conexión a PostgreSQL. Un único "pool" compartido por todo el backend.
import pg from 'pg';
import { env } from './env.js';

export const pool = new pg.Pool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.database,
  user: env.db.user,
  password: env.db.password,
  max: 5,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
  // Seguridad extra: este backend SOLO lee. Con esta opción, PostgreSQL rechaza
  // cualquier INSERT/UPDATE/DELETE que se intentara ejecutar por error.
  options: '-c default_transaction_read_only=on',
});

// Evita que un corte de conexión inactiva tumbe el proceso
pool.on('error', (err) => {
  console.error('[db] Error en una conexión inactiva:', err.message);
});
