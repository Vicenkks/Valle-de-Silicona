import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Centro aproximado de La Araucanía, para que se vean todas las rutas
const CENTRO = [-38.75, -72.3];
const ZOOM_INICIAL = 7;

// Mapa gris simple de Esri (no pide clave), en claro y en oscuro.
// "Base" es la forma del territorio y "Reference" son los nombres de ciudades.
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas";
const urlBase = (tono) => `${ESRI}/World_${tono}_Gray_Base/MapServer/tile/{z}/{y}/{x}`;
const urlNombres = (tono) => `${ESRI}/World_${tono}_Gray_Reference/MapServer/tile/{z}/{y}/{x}`;

const tonoSegunTema = () =>
  document.body.classList.contains("tema-oscuro") ? "Dark" : "Light";

// Arma el contenido del globo con textContent (no con HTML),
// así un nombre con caracteres raros no puede romper la página.
function crearGlobo(ruta) {
  const contenedor = document.createElement("div");
  contenedor.className = "globo-mapa";

  const titulo = document.createElement("strong");
  titulo.textContent = ruta.nombre;

  const datos = document.createElement("p");
  datos.textContent = `${ruta.distanciaKm} km · dificultad ${ruta.dificultad}`;

  const enlace = document.createElement("a");
  enlace.href = `#/rutas/${ruta.id}`;
  enlace.className = "enlace-globo";
  enlace.textContent = "Ver ruta";

  contenedor.append(titulo, datos, enlace);
  return contenedor;
}

export default function MapaRutas({ rutas }) {
  const contenedorRef = useRef(null);
  const mapaRef = useRef(null);
  const capaPuntosRef = useRef(null);

  // Crea el mapa una sola vez y lo elimina al salir de la vista
  useEffect(() => {
    const mapa = L.map(contenedorRef.current, {
      scrollWheelZoom: false, // así la rueda del mouse sigue bajando la página
    }).setView(CENTRO, ZOOM_INICIAL);

    const capaBase = L.tileLayer(urlBase(tonoSegunTema()), {
      maxZoom: 16,
      attribution: "Mapa &copy; Esri, HERE, Garmin, OpenStreetMap",
    }).addTo(mapa);
    const capaNombres = L.tileLayer(urlNombres(tonoSegunTema()), {
      maxZoom: 16,
    }).addTo(mapa);

    capaPuntosRef.current = L.layerGroup().addTo(mapa);
    mapaRef.current = mapa;

    // El botón de tema cambia la clase del <body>: cuando eso pasa,
    // se cambia el mapa claro por el oscuro (o al revés)
    const observador = new MutationObserver(() => {
      const tono = tonoSegunTema();
      capaBase.setUrl(urlBase(tono));
      capaNombres.setUrl(urlNombres(tono));
    });
    observador.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      observador.disconnect();
      mapa.remove();
      mapaRef.current = null;
    };
  }, []);

  // Dibuja un punto por cada ruta que tenga coordenadas
  useEffect(() => {
    const capa = capaPuntosRef.current;
    if (!capa) return;
    capa.clearLayers();

    const conUbicacion = rutas.filter(
      (ruta) => ruta.latitud != null && ruta.longitud != null
    );

    conUbicacion.forEach((ruta) => {
      L.marker([ruta.latitud, ruta.longitud], {
        icon: L.divIcon({ className: "punto-mapa", iconSize: [24, 24] }), // 24 px: tamaño mínimo para tocar con el dedo
        title: ruta.nombre, // se lee al pasar el mouse y con lector de pantalla
        alt: ruta.nombre,
        keyboard: true, // se puede llegar con Tab y abrir con Enter
      })
        .bindPopup(crearGlobo(ruta))
        .addTo(capa);
    });

    if (conUbicacion.length > 0) {
      const limites = L.latLngBounds(
        conUbicacion.map((ruta) => [ruta.latitud, ruta.longitud])
      );
      mapaRef.current.fitBounds(limites, { padding: [30, 30] });
    }
  }, [rutas]);

  return (
    <div
      ref={contenedorRef}
      className="mapa-rutas"
      role="region"
      aria-label="Mapa de las rutas. Usa Tab para recorrer los puntos y Enter para abrir uno."
    />
  );
}
