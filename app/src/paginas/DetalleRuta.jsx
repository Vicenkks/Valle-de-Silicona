import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import Resenas from "../componentes/Resenas.jsx";
import Clima from "../componentes/Clima.jsx";
import CalidadAire from "../componentes/CalidadAire.jsx";
import EmprendimientosCerca from "../componentes/EmprendimientosCerca.jsx";
import { API_URL } from "../api.js";

// Indicaciones para llegar al punto de la ruta desde donde esté la persona.
// Es un enlace público de Google Maps: no necesita clave.
function urlComoLlegar(latitud, longitud) {
  return `https://www.google.com/maps/dir/?api=1&destination=${latitud},${longitud}`;
}

export default function DetalleRuta() {
  const { id } = useParams();
  const [ruta, setRuta] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [noEncontrada, setNoEncontrada] = useState(false);

  useEffect(() => {
    setCargando(true);
    setNoEncontrada(false);
    setError("");
    setRuta(null);

    fetch(`${API_URL}/rutas/${id}`)
      .then((respuesta) => {
        if (respuesta.status === 404) {
          setNoEncontrada(true);
          return null;
        }
        if (!respuesta.ok) throw new Error(`La API respondió ${respuesta.status}`);
        return respuesta.json();
      })
      .then((datosRuta) => {
        if (!datosRuta) return;
        setRuta(datosRuta);
      })
      .catch(() => {
        setError("No se pudo cargar la ruta. ¿Está corriendo la API?");
      })
      .finally(() => {
        setCargando(false);
      });
  }, [id]);

  if (cargando) {
    return (
      <section className="lista" aria-labelledby="titulo-detalle">
        <h1 id="titulo-detalle">Cargando ruta...</h1>
        <p>Obteniendo los datos desde el servidor.</p>
      </section>
    );
  }

  if (error) return <p className="lista estado error" role="alert">{error}</p>;

  if (noEncontrada || !ruta) {
    return (
      <section className="lista" aria-labelledby="titulo-detalle">
        <h1 id="titulo-detalle">Ruta no encontrada</h1>
        <p>No existe una ruta con el número {id}.</p>
        <br />
        <Link to="/rutas" className="boton">
          Volver a las rutas
        </Link>
      </section>
    );
  }

  return (
    <>
      <section className="lista" aria-labelledby="titulo-detalle">
        <article className="tarjeta">
          {ruta.imagen && (
            <img
              src={ruta.imagen}
              alt={ruta.alt || `Vista de ${ruta.nombre}`}
            />
          )}
          <div className="cuerpo">
            <h1 id="titulo-detalle">{ruta.nombre}</h1>
            <p>{ruta.descripcion}</p>
            <div className="meta">
              <span>{ruta.distanciaKm} km</span>
              <span>·</span>
              <span className={`chip ${ruta.dificultad}`}>
                dificultad {ruta.dificultad}
              </span>
            </div>
            <p className={ruta.accesible ? "sello" : "sello no-accesible"}>
              {ruta.accesible
                ? "Accesible"
                : "No accesible para movilidad reducida"}
            </p>
            <div className="acciones-ruta">
              <Link to="/rutas" className="boton">
                ← Volver a las rutas
              </Link>
              {ruta.latitud != null && ruta.longitud != null && (
                <a
                  href={urlComoLlegar(ruta.latitud, ruta.longitud)}
                  className="boton"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Cómo llegar
                  <span className="sr-only"> (abre Google Maps en una pestaña nueva)</span>
                </a>
              )}
            </div>
          </div>
        </article>
      </section>

      {/* Clima y aire del lugar de la ruta (solo si tiene coordenadas) */}
      {ruta.latitud != null && ruta.longitud != null && (
        <>
          <Clima latitud={ruta.latitud} longitud={ruta.longitud} lugar={ruta.nombre} />
          <CalidadAire latitud={ruta.latitud} longitud={ruta.longitud} lugar={ruta.nombre} />
          <EmprendimientosCerca latitud={ruta.latitud} longitud={ruta.longitud} />
        </>
      )}

      <Resenas rutaId={ruta.id} />
    </>
  );
}