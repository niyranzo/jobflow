// Punto de entrada: valida la configuración, arranca Express y comprueba PostgreSQL.
let env, pool, writePool, app;

try {
  ({ env } = await import('./config/env.js'));
  ({ pool, writePool } = await import('./config/db.js'));
  ({ default: app } = await import('./app.js'));
} catch (err) {
  console.error(`\n[config] ${err.message}\n`);
  process.exit(1);
}

const { checkDatabase, describeDbError } = await import('./services/health.service.js');
const { missingSyncConfig } = await import('./services/n8n.service.js');

const server = app.listen(env.port, env.host, async (error) => {
  if (error) {
    console.error(`[server] No se pudo arrancar: ${error.message}`);
    process.exit(1);
  }
  console.log(`[server] JobFlow API escuchando en http://localhost:${env.port}`);

  const missing = missingSyncConfig();
  if (missing.length > 0) {
    console.warn(`[sync] Sincronización con n8n sin configurar: falta ${missing.join(' y ')} en back/.env`);
  } else {
    console.log('[sync] Sincronización con n8n configurada');
  }

  // Comprobación inicial: si falla, el servidor sigue vivo y lo avisa claramente
  try {
    const db = await checkDatabase();
    console.log(`[db] Conectado a PostgreSQL. Ofertas en la tabla: ${db.totalOffers}`);
    const { rows } = await pool.query("SELECT to_regclass('public.ofertas_seguimiento') AS tabla");
    if (!rows[0].tabla) console.warn('[db] Falta la tabla de estados: ejecuta «npm run migrate» en back/.');
  } catch (err) {
    console.error(`[db] ${describeDbError(err)}`);
  }
});

// Cierre ordenado con Ctrl+C
async function shutdown() {
  console.log('\n[server] Cerrando...');
  server.close();
  await Promise.all([pool.end(), writePool.end()]);
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
