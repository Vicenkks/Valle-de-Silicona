import { lazy, Suspense } from 'react';
import { Routes, Route } from "react-router";
import Nav from './componentes/nav.jsx';
import Footer from './componentes/footer.jsx';

import Inicio from './paginas/Inicio.jsx';
import NoEncontrada from './paginas/NoEncontrada.jsx';

// Inicio viene en la carga principal; las demás páginas se descargan
// recién cuando la persona entra a ellas.
const Rutas = lazy(() => import('./paginas/Rutas.jsx'));
const DetalleRuta = lazy(() => import('./paginas/DetalleRuta.jsx'));
const Emprendimientos = lazy(() => import('./paginas/Emprendimientos.jsx'));
const Listado2 = lazy(() => import('./paginas/Listado2.jsx'));
const Ofertas = lazy(() => import('./paginas/Ofertas.jsx'));
import AvisoPublicacion from './componentes/AvisoPublicacion.jsx';

export default function App() {
  return (
    <div className="app-container">
      <Nav />
      
      <main>
        <AvisoPublicacion />
        <Suspense
          fallback={
            <p className="estado" role="status">
              Cargando página...
            </p>
          }
        >
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/rutas" element={<Rutas />} />
          <Route path="/rutas/:id" element={<DetalleRuta />} />
          <Route path="/emprendimientos" element={<Emprendimientos />} />
          <Route path="/ofertas" element={<Ofertas />} />
          <Route path="/resenas" element={<Listado2 />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
