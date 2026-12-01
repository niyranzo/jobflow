// Punto de entrada: valida la configuración, arranca Express y comprueba PostgreSQL.
let env, pool, app;

try {
  ({ env } = await import('./config/env.js'));
  ({ pool } = await import('./config/db.js'));
  ({ default: app } = await import('./app.js'));
} catch (err) {
  console.error(`\n[config] ${err.message}\n`);
  process.exit(1);
}

const { checkDatabase, describeDbError } = await import('./services/health.service.js');
const { missingSyncConfig } = await import('./services/n8n.service.js');

const server = app.listen(env.port, async () => {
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
  } catch (err) {
    console.error(`[db] ${describeDbError(err)}`);
  }
});

// Cierre ordenado con Ctrl+C
async function shutdown() {
  console.log('\n[server] Cerrando...');
  server.close();
  await pool.end();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
