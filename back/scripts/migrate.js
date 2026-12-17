// Ejecuta las migraciones de back/migrations en orden, dentro de una transacción.
// Todas son repetibles, así que "npm run migrate" se puede lanzar las veces que haga falta.
import { readdir, readFile } from 'node:fs/promises';

const folder = new URL('../migrations/', import.meta.url);
let pool;

try {
  const { writePool } = await import('../src/config/db.js');
  pool = writePool;
  const files = (await readdir(folder)).filter((name) => name.endsWith('.sql')).sort();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const file of files) {
      await client.query(await readFile(new URL(file, folder), 'utf8'));
      console.log(`[migrate] ${file} aplicada`);
    }
    await client.query('COMMIT');
    const { rows } = await client.query('SELECT COUNT(*)::int AS total FROM public.ofertas');
    console.log(`[migrate] Listo. Ofertas en la tabla (sin cambios): ${rows[0].total}`);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
} catch (err) {
  console.error(`[migrate] No se ha aplicado nada: ${err.message}`);
  process.exitCode = 1;
} finally {
  await pool?.end();
}
