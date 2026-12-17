# JobFlow

Dashboard web personal para consultar las ofertas de empleo que recoge una automatización de
n8n a partir del correo. Las ofertas se guardan en PostgreSQL y el panel permite buscarlas,
filtrarlas, ver su detalle y lanzar a mano la sincronización de correos.

- **Estética retro-modernista:** colores cálidos, bordes marcados y sombras desplazadas.
- **Responsive:** funciona en escritorio y en móvil.
- **Datos reales:** todo lo que se ve viene de PostgreSQL a través de una API propia.

## Cómo encaja todo

```mermaid
flowchart LR
    Gmail[(Gmail)] --> N8N
    subgraph Docker
        N8N[n8n<br/>clasifica con Gemini] --> PG[(PostgreSQL<br/>tabla ofertas)]
    end
    subgraph Tu ordenador
        FRONT[Frontend<br/>Next.js :3000] --> BACK[Backend<br/>Express :4000]
    end
    BACK -- lee, guarda estados y elimina --> PG
    BACK -- webhook + API de ejecuciones --> N8N
```

| Pieza | Qué hace | Dónde corre |
|---|---|---|
| **n8n** | Lee los correos de Gmail, extrae y clasifica las ofertas con Gemini (IT, Atención al cliente, Otros), las guarda en PostgreSQL y etiqueta el correo | Docker (`localhost:5678`) |
| **PostgreSQL** | Guarda las ofertas en la tabla `public.ofertas` | Docker (`127.0.0.1:5432`) |
| **Backend** (`back/`) | API REST: consulta las ofertas, calcula estadísticas y lanza/vigila la sincronización en n8n | Tu ordenador (`localhost:4000`) |
| **Frontend** (`front/`) | El dashboard. Solo habla con el backend | Tu ordenador (`localhost:3000`) |

El frontend nunca toca PostgreSQL ni n8n y no contiene ninguna clave: solo el backend las conoce.

## Qué puedes hacer en el dashboard

- Ver el **total de ofertas** y cuántas hay de IT, Atención al cliente y Otros (las tarjetas
  también sirven de filtro rápido).
- **Buscar** por puesto o empresa, **filtrar** por categoría y ubicación y **ordenar** por fecha.
- Navegar el listado con **paginación** (12 ofertas por página).
- Abrir el **detalle** de una oferta: descripción completa y enlace a la oferta original.
- Pulsar **«Sincronizar correos»** para que n8n procese ahora los correos de los últimos dos
  días. El botón muestra el estado real (pendiente, sincronizando, completado, error), se
  bloquea mientras dura y, al terminar, actualiza las cifras y el listado sin recargar.

- Marcar cada oferta como **Pendiente, Aplicada, Entrevista, Descartada o Aceptada**, ver
  cuántas hay en cada estado y filtrar por él.
- **Eliminar** una oferta (con confirmación). Se borra de PostgreSQL.
- **Compartir** el enlace original: se copia al portapapeles y en móvil abre el menú del sistema.
- Cambiar entre **modo claro y oscuro**; la elección se recuerda en el navegador.

## Requisitos

- [Node.js](https://nodejs.org) 20.9 o superior (recomendado 22) y npm.
- [Docker](https://www.docker.com/) con n8n y PostgreSQL en marcha (ver más abajo).
- El workflow de n8n con su entrada por webhook (ver «Preparar n8n»).

## Puesta en marcha

### 1. n8n y PostgreSQL (Docker)

Los dos servicios corren con el `docker-compose.yml` que ya tienes (contenedores `jobflow` para
n8n y `jobflow-postgres` para la base de datos). Para que el backend pueda llegar a la base de
datos desde tu ordenador, el servicio `postgres` debe publicar el puerto **solo en local**:

```yaml
    ports:
      - "127.0.0.1:5432:5432"
```

```bash
docker compose up -d
```

La base de datos se llama `jobflow` y la tabla es `public.ofertas`:

| Campo | Tipo |
|---|---|
| `id` | SERIAL PRIMARY KEY |
| `message_id` | VARCHAR(255) |
| `puesto` | TEXT NOT NULL |
| `empresa`, `ubicacion`, `enlace`, `descripcion` | TEXT |
| `categoria` | VARCHAR(50): `IT`, `ATENCION_CLIENTE` u `OTROS` |
| `fecha_registro` | TIMESTAMP DEFAULT CURRENT_TIMESTAMP |

### 2. Preparar n8n para el botón de sincronización

El workflow existente se conserva tal cual (el *Gmail Trigger* automático y el *Manual Trigger*
siguen funcionando). Para el dashboard se añade una tercera entrada:

```text
Webhook (POST, Header Auth) → Respond to Webhook → Get many messages - Dashboard → Get a message → (resto del workflow)
```

1. **Webhook:** método `POST`, autenticación *Header Auth* (crea una credencial con un nombre de
   cabecera, por ejemplo `X-JobFlow-Key`, y un valor secreto), *Respond*: «Using Respond to
   Webhook Node».
2. **Respond to Webhook:** debe devolver `{"executionId": "{{ $execution.id }}"}`.
3. **Get many messages - Dashboard:** nodo Gmail propio que busca los correos de los últimos dos
   días **excluyendo los ya etiquetados**, para no reprocesarlos con Gemini:
   `newer_than:2d -label:JobFlow-IT -label:JobFlow-Atencion-al-cliente -label:JobFlow-Otros`
   (en la búsqueda de Gmail las etiquetas anidadas se escriben con guiones).
4. En los ajustes del workflow, *Save successful production executions* en **Save**; si no, n8n
   no guarda las ejecuciones correctas y el dashboard no puede confirmar que terminaron.
5. **Activa (publica) el workflow.**
6. Crea una **clave de API** en n8n: *Settings → n8n API → Create an API key*.

### 3. Backend

```bash
cd back
npm install
cp .env.example .env          # en Windows: copy .env.example .env
```

Edita `back/.env`:

| Variable | Qué poner |
|---|---|
| `PORT` | `4000` |
| `CORS_ORIGIN` | `http://localhost:3000` (dirección exacta del frontend) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Los de tu PostgreSQL de Docker |
| `N8N_BASE_URL` | `http://localhost:5678` |
| `N8N_WEBHOOK_URL` | URL de **producción** del webhook: `http://localhost:5678/webhook/<ruta>` (no `/webhook-test/`) |
| `N8N_WEBHOOK_HEADER_NAME`, `N8N_WEBHOOK_HEADER_VALUE` | Nombre y valor de la credencial Header Auth |
| `N8N_API_KEY` | La clave de API de n8n |

Las variables de n8n son opcionales: sin ellas el dashboard funciona, pero el botón de
sincronización avisa de que no está configurado.

```bash
npm run migrate               # crea la tabla de estados (no toca tus ofertas)
npm run dev
```

Debe mostrar:

```text
[server] JobFlow API escuchando en http://localhost:4000
[sync] Sincronización con n8n configurada
[db] Conectado a PostgreSQL. Ofertas en la tabla: N
```

Comprobación rápida: abre <http://localhost:4000/api/health>.

### 4. Frontend

```bash
cd front
npm install
npm run dev
```

Abre <http://localhost:3000>. Si tu backend no está en `http://localhost:4000`, copia
`.env.local.example` como `.env.local` y cambia `NEXT_PUBLIC_API_URL`.

> Abre el dashboard siempre con `localhost` (no con `127.0.0.1`): el backend solo acepta
> peticiones del origen indicado en `CORS_ORIGIN`.

## API del backend

| Método | URL | Qué hace |
|---|---|---|
| GET | `/api/health` | Comprueba la conexión con PostgreSQL |
| GET | `/api/stats` | Totales: `total`, `it`, `atencionCliente`, `otros`, `estados` |
| GET | `/api/offers` | Listado paginado. Parámetros: `page`, `limit` (1–50), `search`, `categoria`, `ubicacion`, `estado`, `order` (`desc`/`asc`) |
| GET | `/api/offers/:id` | Detalle de una oferta (incluye `descripcion`) |
| PATCH | `/api/offers/:id/estado` | Cambia el estado: `{ "estado": "APLICADA" }` |
| DELETE | `/api/offers/:id` | Elimina la oferta de la base de datos |
| POST | `/api/sync` | Inicia la sincronización en n8n (202 con el id de la ejecución) |
| GET | `/api/sync/status/:id` | Estado real: `syncing`, `completed` o `error` (con mensaje) |
| GET | `/api/sync/current` | Sincronización en curso o `null` (para retomarla al recargar) |

Los errores siempre tienen la forma `{ "status": "error", "message": "..." }`.

## Estructura del proyecto

```text
jobflow/
├── back/                     API REST (Node.js + Express)
│   └── src/
│       ├── config/           variables de entorno y conexión a PostgreSQL
│       ├── routes/           qué URL existe
│       ├── controllers/      reciben la petición y responden
│       ├── validators/       comprueban los parámetros recibidos
│       ├── services/         consultas SQL y comunicación con n8n
│       ├── middlewares/      errores y 404
│       └── app.js, server.js
└── front/                    Dashboard (Next.js + TypeScript + Tailwind CSS)
    └── src/
        ├── app/              página, fuentes y estilos globales (paleta)
        ├── components/       una pieza visual por archivo
        ├── hooks/            carga de datos, búsqueda con retardo, sincronización
        └── lib/              cliente de la API, tipos y formato de textos y fechas
```

Cada carpeta tiene su propio `README.md` con más detalle.

## Seguridad

- Las credenciales viven solo en `back/.env`, que **no se sube a GitHub** (está en `.gitignore`).
  Sube siempre `.env.example`, que solo lleva valores ficticios.
- Las consultas usan una conexión **de solo lectura**; solo cambiar un estado, eliminar una oferta y
  las migraciones usan otra con escritura.
- La API no tiene usuarios, por eso solo escucha en `127.0.0.1` (variable `HOST`).
- Los parámetros de la API se validan y todas las consultas SQL van parametrizadas.
- El navegador no conoce la URL del webhook, la clave de n8n ni la contraseña de la base de datos.
- `POST /api/sync` rechaza las peticiones que no vengan del dashboard (`CORS_ORIGIN`).
- Los enlaces de las ofertas solo se abren si son `http` o `https`.
- `NEXT_PUBLIC_API_URL` es pública (viaja al navegador): no pongas nada secreto en ella.
- Cambia la contraseña por defecto de PostgreSQL por una propia. Cambiar la variable del
  compose no modifica una base ya creada: hay que hacerlo con `ALTER USER jobflow WITH PASSWORD '...'`
  y actualizar después `back/.env` y la credencial de PostgreSQL en n8n.

## Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| El dashboard dice «No se pueden cargar las ofertas» | ¿Está el backend arrancado? ¿Abres `http://localhost:3000` y no `127.0.0.1`? |
| `/api/health` responde 503 | Contenedor `jobflow-postgres` arrancado, puerto `127.0.0.1:5432` publicado y datos `DB_*` correctos |
| «La sincronización no está configurada» | Faltan variables `N8N_*` en `back/.env` (el mensaje dice cuáles) |
| «n8n ha rechazado la petición» | `N8N_WEBHOOK_HEADER_NAME` / `VALUE` no coinciden con la credencial Header Auth |
| «n8n no encuentra el webhook» | Workflow inactivo, o `N8N_WEBHOOK_URL` es la de pruebas (`/webhook-test/`) |
| «…no ha devuelto el identificador de la ejecución» | El nodo *Respond to Webhook* no devuelve `{"executionId": "{{ $execution.id }}"}` |
| «n8n ha rechazado la clave de su API» | `N8N_API_KEY` incorrecta o sin crear |
| «n8n no conoce esa ejecución» | Activa *Save successful production executions* en los ajustes del workflow |
| «No se puede conectar con n8n» | Contenedor `jobflow` arrancado y `N8N_BASE_URL` / `N8N_WEBHOOK_URL` correctas |

## Notas

- El estado se guarda en `public.ofertas_seguimiento`; la tabla `ofertas` no cambia. Una oferta sin
  fila ahí está «Pendiente».
- La tabla `ofertas` no tiene restricción `UNIQUE` sobre `message_id`, así que pueden existir
  ofertas repetidas. La sincronización del dashboard evita reprocesar correos ya etiquetados,
  pero no deduplica ofertas ya guardadas.
- El `message_id` se guarda con un tabulador delante (por cómo está mapeado el nodo de
  PostgreSQL en n8n). No afecta al dashboard, pero conviene tenerlo en cuenta si algún día se
  deduplica por ese campo.
- El desplegable de ubicaciones se rellena recorriendo el listado de 50 en 50. Si crece mucho,
  conviene añadir un endpoint específico.

## Estado del proyecto

| Fase | Contenido | Estado |
|---|---|---|
| 1 | Backend Express y conexión con PostgreSQL | Completada |
| 2 | Endpoints de ofertas y estadísticas | Completada |
| 3 | Frontend y diseño del dashboard | Completada |
| 4 | Conexión del frontend con la API | Completada |
| 5 | Botón de sincronización con n8n | Implementada; pendiente de comprobar con el n8n real |
| 6 | Pruebas finales y corrección de errores | Pendiente |