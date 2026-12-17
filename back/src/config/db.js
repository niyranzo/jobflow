// Conexión a PostgreSQL. Un único "pool" compartido por todo el backend.
import pg from 'pg';
import { env } from './env.js';

const connection = {
  host: env.db.host,
  port: env.db.port,
  database: env.db.database,
  user: env.db.user,
  password: env.db.password,
  max: 5,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
};

// Consultas normales: SOLO lectura. PostgreSQL rechaza cualquier INSERT/UPDATE/DELETE
// que se intentara ejecutar por error con este pool.
export const pool = new pg.Pool({ ...connection, options: '-c default_transaction_read_only=on' });

// Escritura: solo para cambiar el estado, eliminar una oferta y las migraciones.
export const writePool = new pg.Pool({ ...connection, max: 2 });

// Evita que un corte de conexión inactiva tumbe el proceso
for (const each of [pool, writePool]) {
  each.on('error', (err) => {
    console.error('[db] Error en una conexión inactiva:', err.message);
  });
}
