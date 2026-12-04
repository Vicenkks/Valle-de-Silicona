import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En "npm run dev", Vite entrega las librerías (React, React Router, Leaflet)
// con su "mapa de código" pegado al final: sirve para depurar el código de
// las librerías, pero triplica lo que descarga la página. Aquí se quita solo
// para las librerías; nuestro propio código sigue con su mapa.
function libreriasSinMapa() {
  return {
    name: "librerias-sin-mapa",
    apply: "serve",
    transform(codigo, id) {
      if (!id.includes("/node_modules/")) return;
      return {
        code: codigo.replace(/\n\/\/# sourceMappingURL=.*$/m, ""),
        map: { mappings: "" },
      };
    },
  };
}

export default defineConfig({
  plugins: [react(), libreriasSinMapa()],
  base: "./",
  build: {
    outDir: "../aplicacion",
    emptyOutDir: true,
  },
  // Las librerías también se entregan minificadas en "npm run dev"
  optimizeDeps: {
    rolldownOptions: {
      output: { minify: true },
    },
  },
});
