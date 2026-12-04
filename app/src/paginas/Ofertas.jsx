import { useState, useEffect } from "react";
import { Link } from "react-router";
import { API_URL } from "../api.js";

export default function Ofertas() {
  const [ofertas, setOfertas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarOfertas() {
      try {
        const respuesta = await fetch(`${API_URL}/ofertas`);
        if (!respuesta.ok) {
          throw new Error(`La API respondió ${respuesta.status}`);
        }
        setOfertas(await respuesta.json());
      } catch {
        setError("No se pudieron cargar las ofertas. ¿Está corriendo la API?");
      } finally {
        setCargando(false);
      }
    }
    cargarOfertas();
  }, []);

  return (
    <section className="lista" aria-labelledby="titulo-ofertas">
      <h2 id="titulo-ofertas">Ofertas populares</h2>
      <p className="subtitulo-emprendimientos">
        Estas promociones son referenciales. Antes de reservar, confirma las
        condiciones directamente con cada proveedor.
      </p>

      {cargando && (
        <p className="estado" role="status">
          Cargando ofertas...
        </p>
      )}
      {error && (
        <p className="estado error" role="alert">
          {error}
        </p>
      )}

      {!cargando && !error && (
        <div className="fila fila-rutas">
          {ofertas.map((oferta) => (
            <article className="tarjeta" key={oferta.id}>
              {oferta.imagen && <img src={oferta.imagen} alt={oferta.alt} loading="lazy" />}
              <div className="cuerpo">
                <h3>{oferta.titulo}</h3>
                <p className="descripcion-emprendimiento">{oferta.descripcion}</p>
                <div className="meta">
                  <span className="chip">{oferta.etiqueta}</span>
                </div>
                {oferta.enlaceUrl &&
                  (oferta.enlaceUrl.startsWith("/") ? (
                    <Link to={oferta.enlaceUrl} className="boton">
                      {oferta.enlaceTexto}
                    </Link>
                  ) : (
                    <a
                      href={oferta.enlaceUrl}
                      className="boton"
                      target="_blank"
                      rel="noopener"
                    >
                      {oferta.enlaceTexto}
                      <span className="sr-only"> (se abre en una pestaña nueva)</span>
                    </a>
                  ))}
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="nota">
        EcoRutas no vende servicios ni gestiona reservas. La información se
        entrega para orientar tu visita.
      </p>
    </section>
  );
}
