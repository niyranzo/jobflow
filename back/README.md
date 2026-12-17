# JobFlow — Backend (Express)

API REST que lee las ofertas de PostgreSQL y, más adelante, lanzará la sincronización de n8n.

## Puesta en marcha

```bash
cd back
npm install
cp .env.example .env     # en Windows: copy .env.example .env
# edita .env y pon la contraseña real de PostgreSQL
npm run dev
```

## Endpoints

| Método | URL | Qué hace |
|---|---|---|
| GET | `/api/health` | Comprueba la conexión con PostgreSQL |
| GET | `/api/stats` | Totales: `total`, `it`, `atencionCliente`, `otros` |
| GET | `/api/offers` | Listado paginado con búsqueda y filtros |
| GET | `/api/offers/:id` | Detalle de una oferta (incluye `descripcion`) |
| PATCH | `/api/offers/:id/estado` | Cambia el estado de una oferta |
| DELETE | `/api/offers/:id` | Elimina la oferta (y su estado) |
| POST | `/api/sync` | Inicia la sincronización de correos en n8n (responde 202 con el id de la ejecución) |
| GET | `/api/sync/status/:id` | Estado real de esa ejecución: `syncing`, `completed` o `error` (con mensaje) |
| GET | `/api/sync/current` | La sincronización en curso, o `null` (para retomarla tras recargar la página) |

Parámetros de `GET /api/offers` (todos opcionales):

| Parámetro | Valores | Por defecto |
|---|---|---|
| `page` | entero ≥ 1 | 1 |
| `limit` | 1–50 | 12 |
| `search` | texto (busca en puesto y empresa) | — |
| `categoria` | `IT`, `ATENCION_CLIENTE`, `OTROS` | — |
| `ubicacion` | texto (contiene) | — |
| `estado` | `PENDIENTE`, `APLICADA`, `ENTREVISTA`, `DESCARTADA`, `ACEPTADA` | — |
| `order` | `desc` (más recientes primero) o `asc` | `desc` |

Respuesta: `{ "data": [...], "pagination": { "page", "limit", "total", "totalPages" } }`.
Los errores siempre son `{ "status": "error", "message": "..." }`.

## Estructura

```text
src/
├── config/       env.js (variables de entorno), db.js (conexión a PostgreSQL)
├── routes/       qué URL existe
├── controllers/  reciben la petición y responden
├── validators/   comprueban los parámetros recibidos
├── services/     lógica y consultas SQL (siempre parametrizadas)
├── middlewares/  errores y 404
├── errors/       HttpError (errores con código HTTP)
├── utils/        mensajes de error de PostgreSQL
├── app.js        configura Express
└── server.js     arranca el servidor
```

Las consultas usan una conexión de solo lectura. La escritura está limitada a
`services/offers.write.service.js` y a las migraciones (`npm run migrate`).

## Sincronización con n8n

Solo este backend conoce la URL del webhook y las claves; el navegador nunca las ve.
Añade estas variables a `back/.env` (hay un ejemplo en `.env.example`):

| Variable | Qué es |
|---|---|
| `N8N_BASE_URL` | Dirección de n8n, normalmente `http://localhost:5678` |
| `N8N_WEBHOOK_URL` | URL de **producción** del nodo Webhook (`…/webhook/<ruta>`, no `…/webhook-test/…`) |
| `N8N_WEBHOOK_HEADER_NAME` / `N8N_WEBHOOK_HEADER_VALUE` | Nombre y valor de la credencial *Header Auth* del Webhook |
| `N8N_API_KEY` | Clave de la API de n8n (*Settings → n8n API → Create an API key*) |

Cómo funciona: `POST /api/sync` llama al webhook; n8n responde enseguida con
`{"executionId": "…"}` (nodo *Respond to Webhook*) y sigue trabajando. El backend consulta
después `GET /api/v1/executions/<id>` en n8n y solo da la sincronización por completada cuando
n8n confirma que terminó con éxito. Solo puede haber una sincronización a la vez.

Para que funcione, en n8n:
- El workflow debe estar **activo** (publicado).
- El nodo *Respond to Webhook* debe devolver `{"executionId": "{{ $execution.id }}"}`.
- En los ajustes del workflow, *Save successful production executions* debe estar en *Save*;
  si no, n8n no guarda las ejecuciones correctas y no se puede confirmar que terminaron.
