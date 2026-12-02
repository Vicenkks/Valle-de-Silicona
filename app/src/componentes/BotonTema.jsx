import { useEffect, useState } from "react";

export default function BotonTema() {
  // Al abrir la página, lee el tema que el usuario eligió la vez anterior
  const [oscuro, setOscuro] = useState(
    () => localStorage.getItem("tema") === "oscuro"
  );

  // Cada vez que cambia "oscuro", actualiza el <body> y lo guarda
  useEffect(() => {
    document.body.classList.toggle("tema-oscuro", oscuro);
    localStorage.setItem("tema", oscuro ? "oscuro" : "claro");
  }, [oscuro]);

  return (
    <button
      type="button"
      className="boton-tema"
      onClick={() => setOscuro(!oscuro)}
    >
      {oscuro ? "☀︎" : "❨"}
    </button>
  );
}
