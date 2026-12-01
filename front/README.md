# JobFlow — Frontend (Next.js)

Panel web para consultar las ofertas de empleo. Solo habla con la API Express de `back/`
(`http://localhost:4000`): no se conecta a PostgreSQL ni contiene credenciales.

## Puesta en marcha

```bash
cd front
npm install
npm run dev          # http://localhost:3000
```

El backend debe estar arrancado (`cd back && npm run dev`). Si tu API no está en
`http://localhost:4000`, copia `.env.local.example` como `.env.local` y cambia
`NEXT_PUBLIC_API_URL`. Esa variable es pública (viaja al navegador): nunca pongas en ella
contraseñas ni claves.

## Estructura

```text
src/
├── app/            layout (fuentes), página y estilos globales (paleta y "cajas retro")
├── components/     piezas visuales, una por archivo
│   ├── Dashboard   guarda filtros y página, pide los datos y reparte el resultado
│   ├── Hero, SyncButton (SyncPanel)   bienvenida y botón «Sincronizar correos» con sus 4 estados
│   ├── StatsGrid   tarjetas de totales (también funcionan como filtro rápido)
│   ├── Filters     buscador y desplegables de categoría, ubicación y orden
│   ├── OfferList, OfferCard   listado, carga, vacío y error
│   ├── OfferModal  detalle con descripción y enlace original
│   └── Pagination
├── hooks/          useApiData (petición + carga + error + reintento), useDashboardData, useDebounce
└── lib/            api.ts (único sitio que llama al backend), tipos, formato de fechas y textos
```

## Diseño

Colores con significado fijo (definidos en `src/app/globals.css`): IT azul, Atención al cliente
amapola, Otros verde azulado y Total caléndula. Cada tarjeta lleva borde marcado y una sombra
desplazada en el tono oscuro de su propio color.

## Botón «Sincronizar correos»

Pide al backend que lance la sincronización en n8n y consulta cada pocos segundos su estado
real (`hooks/useSync.ts`). Mientras dura queda deshabilitado; al terminar bien actualiza las
cifras, las ubicaciones y el listado sin recargar la página, y avisa de cuántas ofertas
nuevas hay. Si recargas la página con una sincronización en marcha, la retoma. Si n8n falla,
se muestra el motivo y el botón pasa a «Reintentar sincronización».

Para ver los estados sin llamar a n8n, en desarrollo abre `http://localhost:3000/?syncPreview=syncing`
(también `completed` y `error`). Ese parámetro no funciona en la versión de producción.

## Notas

- El desplegable de ubicaciones se rellena recorriendo el listado en páginas de 50 (el backend
  aún no tiene un endpoint de ubicaciones). Con cientos de ofertas son pocas peticiones; si crece
  mucho, conviene añadir ese endpoint.
- Los puestos y empresas guardados TODO EN MAYÚSCULAS se muestran en formato título; el dato de
  la base no se modifica.
- Los enlaces solo se abren si son `http` o `https`.
