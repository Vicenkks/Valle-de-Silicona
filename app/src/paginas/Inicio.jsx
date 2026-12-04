import { useState, useEffect } from "react";
import { Link } from "react-router";
import { API_URL } from "../api.js";
import BannerPrincipal from "../componentes/banner-principal.jsx";
import TarjetaRuta from "../componentes/tarjeta-ruta.jsx";
import MapaRutas from "../componentes/MapaRutas.jsx";
import Clima from "../componentes/Clima.jsx";
import CalidadAire from "../componentes/CalidadAire.jsx";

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
        {cargando && (
          <p className="estado" role="status">
            Cargando rutas...
          </p>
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
        {!cargando && !error && <MapaRutas rutas={rutas} />}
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
