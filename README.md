# Valle-de-Silicona

Equipo de desarrollo para el proyecto "EcoRutas" de la asignatura Desarrollo de FrontEnd.

## Integrantes y roles (Sprint actual)

| Nombre | Rol ágil |
|---|---|
| Javier E. Gutierrez | Scrum Master |
| Rallen I. Castro | Developer |
| Vicente J. Huilcaman | QA/Tester |
| Keisy D. Epul| QA/Tester |
| Josefa I. Duarte | Product Owner |
| Maria R. Henríquez | Developer |

## Descripción breve

EcoRutas es un sitio web para habitantes y turistas de La Araucanía que reúne en un solo lugar rutas con su dificultad y accesibilidad, el clima y el pronóstico de cada ruta, los emprendimientos cercanos y las reseñas de la comunidad.

## Tecnologías utilizadas

- HTML5 semántico
- CSS3 con enfoque mobile-first
- Diseño responsivo y accesible (criterios base de WCAG AA)
- React + Vite (`HashRouter`) y `json-server` para API REST local

## Estructura del proyecto

```text
Valle-de-Silicona/
├── app/            # Aplicación React + Vite y API local (db.json)
├── aplicacion/     # Build de producción publicado en GitHub Pages
├── docs/           # Documentación y entregables del proyecto
├── css/            # Estilos del sitio estático (CSS)
├── js/             # Scripts y lógica del sitio estático (JavaScript)
├── img/            # Imágenes y recursos gráficos
├── pages/          # Páginas secundarias del sitio estático (HTML)
└── index.html      # Página principal del sitio estático
```

## Cómo ejecutar el proyecto

- **Sitio Estático:** abrir `index.html`(en la raiz del repositorio) en un navegador web.
- **Aplicación React:** seguir los pasos de la siguiente sección.

## Cómo levantar la API en local

La aplicación React está en `app/`. El sitio HTML estático permanece en la raíz.
La API usa json-server **0.17.4**, con los datos de ejemplo de `app/db.json`.

Desde la raíz, instalar las dependencias:

```bash
cd app
npm install
```

Mantener dos terminales abiertas, ambas dentro de `app`:

| Terminal | Comando | Dirección |
|---|---|---|
| API | `npm run api` | `http://localhost:3001` |
| React | `npm run dev` | `http://localhost:5173` |

Abrir `http://localhost:3001/rutas` para comprobar que la API devuelve JSON.
También existen `/emprendimientos`, `/ofertas` y `/resenas`. La dirección base se define en
`app/src/api.js` mediante `API_URL`. Las imágenes están en `app/public/img`.

En el detalle de una ruta se pueden crear y borrar reseñas. Su campo de relación
es `actividadId`: `/resenas?actividadId=1` devuelve las reseñas de la ruta 1.
Al crear una reseña se envían `actividadId`, `nombre`, `comentario`, `fecha`
(formato DD-MM-YYYY) y `puntuacion` (número de 1 a 10); el servidor asigna el `id`.

json-server guarda las creaciones y eliminaciones en `app/db.json`. Si fueron
solo pruebas, revisar y restaurar el archivo antes de hacer commit, desde la raíz:

```bash
git diff -- app/db.json
git restore app/db.json
```

Para compilar React, ejecutar `npm run build` dentro de `app`.
GitHub Pages no ejecuta json-server: la demostración de la API propia se realiza
localmente con ambos servidores encendidos.

## API pública externa

El proyecto usa **dos APIs públicas de Open-Meteo**. Ninguna requiere clave (*API key*) ni registro, y ambas responden con cabeceras CORS abiertas (`Access-Control-Allow-Origin: *`), por lo que se consultan con `fetch` directo desde el navegador, tanto en `localhost` como en GitHub Pages, sin proxy. Las dos reciben `latitude` y `longitude`: sin parámetros usan las de Temuco (`-38.74`, `-72.60`) y en el detalle de una ruta usan las coordenadas de esa ruta.

### 1. Open-Meteo Forecast (clima, obligatoria)

- **URL base:** `https://api.open-meteo.com`
- **Endpoint utilizado:** `/v1/forecast?latitude=-38.74&longitude=-72.60&current=temperature_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=4&timezone=America/Santiago`
- **Autenticación:** No requiere clave.
- **Vistas donde aparece:** **Inicio** (`app/src/paginas/Inicio.jsx`), con las coordenadas de Temuco, y **detalle de ruta** (`app/src/paginas/DetalleRuta.jsx`), con la `latitud` y `longitud` de la ruta. En ambos casos mediante el componente `Clima.jsx`.
- **Utilidad para el usuario:** Muestra el clima actual (temperatura, viento y estado del cielo, con ícono) y el pronóstico de los próximos 4 días con temperatura máxima y mínima y probabilidad de lluvia (el código del clima se traduce a texto, por ejemplo "Lluvia" o "Despejado"), para decidir si conviene hacer la ruta y qué día.

### 2. Open-Meteo Air Quality (calidad del aire)

- **URL base:** `https://air-quality-api.open-meteo.com`
- **Endpoint utilizado:** `/v1/air-quality?latitude=-38.74&longitude=-72.60&current=pm2_5,pm10,uv_index&timezone=America/Santiago`
- **Autenticación:** No requiere clave.
- **Vistas donde aparece:** **Inicio**, con las coordenadas de Temuco, y **detalle de ruta**, con las coordenadas de la ruta. En ambos casos mediante el componente `CalidadAire.jsx`.
- **Utilidad para el usuario:** Permite consultar en vivo los niveles de material particulado (PM 2,5 y PM 10) y el índice UV, y entrega un consejo para salir al aire libre (por ejemplo, evitar el ejercicio intenso si la calidad del aire es mala o usar bloqueador si el UV es alto). El nivel de PM 2,5 se clasifica según los rangos de la norma chilena.

Si una API externa falla, el error se muestra dentro de su propia sección y el resto de la página sigue funcionando.

## Decisiones técnicas

- **`HashRouter`:** las rutas de React van después de `#` (por ejemplo `#/rutas/3`). GitHub Pages es un hosting estático sin servidor que redirija todas las rutas a `index.html`, así que con un router normal, recargar la página o abrir un enlace directo daría error 404. Con `HashRouter` el navegador siempre carga el mismo archivo y React resuelve la ruta.
- **`json-server`:** simula una API REST completa a partir de `app/db.json` (GET, POST y DELETE) sin programar un backend. Se usa la versión 0.17.4 y se levanta con `npm run api` en el puerto 3001. Sirve para demostrar el CRUD de reseñas con una API propia.
- **`API_URL` según `import.meta.env.PROD`:** en `app/src/api.js`, cuando la app se compila para publicar (`npm run build`), `import.meta.env.PROD` es `true` y `API_URL` apunta a una dirección que no existe (`https://api-propia.invalid`), porque GitHub Pages no puede ejecutar json-server. En desarrollo (`npm run dev`) vale `http://localhost:3001`. El mismo valor activa el aviso de versión publicada (`AvisoPublicacion.jsx`). Así el mismo código funciona en ambos entornos sin editarlo a mano, y la demostración de la API propia se hace en local.
- **Leaflet + mapa de Esri:** el mapa de rutas de Inicio (`MapaRutas.jsx`) usa Leaflet con teselas grises de Esri (`World_Light_Gray` y `World_Dark_Gray`), que no piden clave. Cada ruta se dibuja con su `latitud` y `longitud`, y al hacer clic en un punto se muestra su nombre y un enlace a su ficha.
- **Modo oscuro con clase en `<body>`:** `BotonTema.jsx` agrega o quita la clase `tema-oscuro` en `<body>` y guarda la elección en `localStorage`, de modo que se recuerda al volver. Todo el CSS oscuro se activa con esa única clase, y el mapa observa el cambio de clase para cambiar entre su versión clara y oscura.
- **Clima por ruta con latitud y longitud:** cada ruta guarda sus coordenadas en `db.json`. El detalle de la ruta se las pasa a `Clima.jsx` y `CalidadAire.jsx`, por lo que el pronóstico y el aire corresponden al lugar exacto de la ruta y no solo a Temuco. Si una ruta no tiene coordenadas, esas secciones no se muestran.

## Recursos de la API propia

Todos los recursos viven en `app/db.json` y se consultan desde `API_URL`.

| Recurso | Endpoint | Dónde se usa |
|---|---|---|
| Rutas | `/rutas` | Inicio, Rutas, detalle de ruta y mapa |
| Emprendimientos | `/emprendimientos` | Emprendimientos y "emprendimientos cerca" en el detalle |
| Ofertas | `/ofertas` | Ofertas |
| Reseñas | `/resenas` | Detalle de ruta y listado de reseñas |

### `/rutas`

Campos: `id`, `nombre`, `distanciaKm`, `dificultad`, `descripcion`, `imagen`, `alt`, `enlaceTexto`, `enlaceUrl` y los tres siguientes, que se agregaron para el clima, el mapa y la accesibilidad:

| Campo | Tipo | Ejemplo | Notas |
|---|---|---|---|
| `latitud` | number | `-39.0356` | Se usa para el mapa, el clima y la calidad del aire. |
| `longitud` | number | `-73.0586` | Se usa para el mapa, el clima y la calidad del aire. |
| `accesible` | boolean | `true` | Si es `true` muestra el sello "Accesible"; si es `false`, avisa que no es accesible para movilidad reducida. |

### `/ofertas`

| Campo | Tipo | Ejemplo | Notas |
|---|---|---|---|
| `id` | number | `1` | Lo genera el servidor. |
| `titulo` | string | `Tour de aventura` | Obligatorio. |
| `descripcion` | string | `Algunos operadores locales ofrecen descuentos...` | Obligatorio. |
| `etiqueta` | string | `Aventura` | Categoría de la oferta. |
| `imagen` | string | `img/descenso-rio-tolten.jpg` | Ruta de la imagen. |
| `alt` | string | `Grupo de personas con chaleco salvavidas remando en una balsa...` | Texto alternativo de la imagen. |
| `enlaceTexto` | string | `Consultar en Sernatur` | Opcional. |
| `enlaceUrl` | string | `https://www.sernatur.cl/` | Opcional. Si empieza con `/` es un enlace interno; si no, se abre en una pestaña nueva. |

### `/resenas`

| Campo | Tipo | Ejemplo | Notas |
|---|---|---|---|
| `id` | number | `1` | Lo genera el servidor. |
| `actividadId` | number | `3` | Relación con `/rutas` (`id` de la ruta). |
| `nombre` | string | `juanita` | Obligatorio. |
| `comentario` | string | `La ruta está muy buena` | Obligatorio. |
| `fecha` | string | `11-11-2026` | La genera el frontend (DD-MM-YYYY). |
| `puntuacion` | number | `10` | Obligatoria, de 1 a 10. |

## Verificación QA (Publicación y APIs)

- **Entorno publicado:** Comprobado el aviso de versión publicada, carga de recursos con rutas relativas, enlace de navegación hacia `aplicacion/` y enrutamiento mediante `HashRouter` sin errores `404`.
- **Resiliencia ante fallos:** Validado mediante bloqueo de URL en DevTools (*Network*) que tanto la indisponibilidad de la API propia (`json-server`) como de la API externa (`Open-Meteo`) muestran mensajes controlados dentro de su propia sección sin interrumpir el resto de la interfaz.
- **Diseño responsivo:** Revisada la visualización móvil a `375px` de ancho, sin desbordamiento horizontal ni errores en consola.
- **Accesibilidad:** Lighthouse, categoria de accesibilidad con `90%` en Inicio y en las demás vistas revisadas.

## Estado del proyecto

- **Sprint actual:** Sprint 3
- **Última actualización:** 4 de diciembre de 2026

## Tablero Kanban

- **Enlace al tablero:** `https://trello.com/invite/b/6a7dd26c5f91dc253e750160/ATTIc3e52326d5f21e7cf5f390e0e5718ad33A1C425B/valle-de-silicona-frontend`

## Enlace de despliegue

- **Sitio estático:** `https://vicenkks.github.io/Valle-de-Silicona/`
- **Aplicación React:** `https://vicenkks.github.io/Valle-de-Silicona/aplicacion/`