import { useEffect, useState } from "react";
import { Link } from "react-router";
import { API_URL } from "../api.js";

// Hasta cuántos km (en línea recta) un emprendimiento cuenta como "cerca"
const DISTANCIA_MAXIMA_KM = 60;

// Distancia en línea recta entre dos puntos del mapa (fórmula de Haversine)
function distanciaKm(lat1, lon1, lat2, lon2) {
  const radioTierra = 6371;
  const aRadianes = (grados) => (grados * Math.PI) / 180;
  const dLat = aRadianes(lat2 - lat1);
  const dLon = aRadianes(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(aRadianes(lat1)) * Math.cos(aRadianes(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * radioTierra * Math.asin(Math.sqrt(a));
}

export default function EmprendimientosCerca({ latitud, longitud }) {
  const [emprendimientos, setEmprendimientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarEmprendimientos() {
      try {
        const respuesta = await fetch(`${API_URL}/emprendimientos`);
        if (!respuesta.ok) {
          throw new Error(`La API respondió ${respuesta.status}`);
        }
        setEmprendimientos(await respuesta.json());
      } catch {
        setError("No se pudieron cargar los emprendimientos cercanos.");
      } finally {
        setCargando(false);
      }
    }
    cargarEmprendimientos();
  }, []);

  // Se calcula la distancia de cada emprendimiento a la ruta,
  // se dejan solo los cercanos y se ordenan del más cerca al más lejos
  const cercanos = emprendimientos
    .filter((item) => item.latitud != null && item.longitud != null)
    .map((item) => ({
      ...item,
      distancia: distanciaKm(latitud, longitud, item.latitud, item.longitud),
    }))
    .filter((item) => item.distancia <= DISTANCIA_MAXIMA_KM)
    .sort((a, b) => a.distancia - b.distancia);

  return (
    <section className="lista" aria-labelledby="titulo-cerca">
      <h2 id="titulo-cerca">Emprendimientos cerca de esta ruta</h2>

      {cargando && (
        <p className="estado" role="status">
          Buscando emprendimientos cercanos...
        </p>
      )}
      {error && (
        <p className="estado error" role="alert">
          {error}
        </p>
      )}

      {!cargando && !error && cercanos.length === 0 && (
        <p className="nota">
          Aún no tenemos emprendimientos registrados a menos de{" "}
          {DISTANCIA_MAXIMA_KM} km de esta ruta.{" "}
          <Link to="/emprendimientos">Ver todos los emprendimientos</Link>
        </p>
      )}

      {!cargando && !error && cercanos.length > 0 && (
        <div className="fila">
          {cercanos.map((item) => (
            <article className="tarjeta" key={item.id}>
              {item.imagen && (
                <img src={item.imagen} alt={item.alt || item.titulo} loading="lazy" />
              )}
              <div className="cuerpo">
                <h3>{item.titulo}</h3>
                <p className="descripcion-emprendimiento">{item.descripcion}</p>
                <div className="meta">
                  <span className="chip">{item.etiqueta}</span>
                  <span>
                    {item.distancia < 1.5
                      ? "a 1 km o menos"
                      : `a unos ${Math.round(item.distancia)} km`}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
