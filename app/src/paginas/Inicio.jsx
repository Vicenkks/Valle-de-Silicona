import { useState, useEffect, lazy, Suspense } from "react";
import { Link } from "react-router";
import { API_URL, EN_PUBLICACION } from "../api.js";
import BannerPrincipal from "../componentes/banner-principal.jsx";
import TarjetaRuta from "../componentes/tarjeta-ruta.jsx";
import Clima from "../componentes/Clima.jsx";
import CalidadAire from "../componentes/CalidadAire.jsx";

// El mapa (Leaflet) pesa bastante: se descarga aparte, solo cuando se va a mostrar,
// para que la página de inicio aparezca antes.
const MapaRutas = lazy(() => import("../componentes/MapaRutas.jsx"));

export default function Inicio() {
  const [rutas, setRutas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarRutas() {
      try {
        const respuesta = await fetch(`${API_URL}/rutas`);
        if (!respuesta.ok) {
          throw new Error(`La API respondió ${respuesta.status}`);
        }
        setRutas(await respuesta.json());
      } catch {
        setError("No se pudieron cargar las rutas. ¿Está corriendo la API?");
      } finally {
        setCargando(false);
      }
    }
    cargarRutas();
  }, []);

  // Los estados de carga y error quedan dentro de la sección de rutas:
  // si la API propia falla, el resto de la vista (y la API externa) sigue.
  return (
    <>
      <BannerPrincipal
        titulo="Descubre la Araucanía"
        subtitulo="Explora rutas, naturaleza y emprendimientos locales en un solo lugar."
      />

      <section className="lista">
        <h2>Rutas destacadas</h2>
        {/* Mientras cargan, se dejan 3 tarjetas vacías del mismo alto que las
            reales: así el resto de la página no salta cuando llegan los datos.
            En la versión publicada la API propia no responde, por eso ahí solo
            se muestra el texto (que luego cambia por el mensaje de error). */}
        {cargando && (
          <p className={EN_PUBLICACION ? "estado" : "sr-only"} role="status">
            Cargando rutas...
          </p>
        )}
        {cargando && !EN_PUBLICACION && (
          <div className="fila" aria-hidden="true">
            <div className="tarjeta tarjeta-cargando" />
            <div className="tarjeta tarjeta-cargando" />
            <div className="tarjeta tarjeta-cargando" />
          </div>
        )}
        {error && (
          <p className="estado error" role="alert">
            {error}
          </p>
        )}
        {!cargando && !error && (
          <div className="fila">
            {rutas.slice(0, 3).map((ruta) => (
              <TarjetaRuta
                key={ruta.id}
                id={ruta.id}
                nombre={ruta.nombre}
                imagen={ruta.imagen}
                alt={ruta.alt}
                distanciaKm={ruta.distanciaKm}
                dificultad={ruta.dificultad}
                accesible={ruta.accesible}
                descripcion={ruta.descripcion}
                enlaceTexto={ruta.enlaceTexto}
                enlaceUrl={ruta.enlaceUrl}
              />
            ))}
          </div>
        )}

        <div style={{ marginTop: "20px" }}>
          <Link to="/rutas" className="boton">
            Ver todas las rutas
          </Link>
        </div>
      </section>

      <section className="lista" aria-labelledby="titulo-mapa">
        <h2 id="titulo-mapa">Mapa de rutas</h2>
        <p className="subtitulo-emprendimientos">
          Haz clic en un punto para ver el nombre de la ruta y entrar a su ficha.
        </p>
        {/* El mapa usa las mismas rutas que ya se cargaron arriba */}
        {cargando && !EN_PUBLICACION && (
          <div className="mapa-rutas" aria-hidden="true" />
        )}
        {!cargando && !error && (
          <Suspense fallback={<div className="mapa-rutas" />}>
            <MapaRutas rutas={rutas} />
          </Suspense>
        )}
      </section>

      <section className="lista" aria-labelledby="titulo-explora">
        <h2 id="titulo-explora">Ofertas y emprendimientos</h2>
        <div className="fila">
          <article className="tarjeta">
            <img src="img/ofertas.jpeg" alt="Ofertas de emprendimientos locales" loading="lazy" />
            <div className="cuerpo">
              <h3>Ofertas populares</h3>
              <p>Revisa las ofertas del momento en tours, hospedaje y gastronomía.</p>
              <Link to="/ofertas" className="boton">
                Ver ofertas
              </Link>
            </div>
          </article>
          <article className="tarjeta">
            <img src="img/feria-rain-mapu.jpg" alt="Productos a la venta en una feria local" loading="lazy" />
            <div className="cuerpo">
              <h3>Emprendimientos locales</h3>
              <p>Ferias, mercados y servicios de La Araucanía, como la Feria Rain Mapu.</p>
              <Link to="/emprendimientos" className="boton">
                Conocer emprendimientos
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* APIs externas con las coordenadas de Temuco (valor por defecto).
          No dependen de la API propia, así que también funcionan publicadas. */}
      <Clima />
      <CalidadAire />
        </>
    );
}
