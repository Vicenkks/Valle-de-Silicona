
function archivoSegunCodigo(codigo) {
  if (codigo === 0) return "clear-day";
  if (codigo === 1 || codigo === 2) return "partly-cloudy-day";
  if (codigo === 45 || codigo === 48) return "fog";
  if ([71, 73, 75, 77, 85, 86].includes(codigo)) return "snow";
  if ([95, 96, 99].includes(codigo)) return "thunderstorms";
  if (codigo >= 51 && codigo <= 82) return "rain";
  return "cloudy";
}

export default function IconoClima({ codigo }) {
  return (
    <img
      className="icono-clima"
      src={`img/clima/${archivoSegunCodigo(codigo)}.svg`}
      alt=""
      width="44"
      height="44"
    />
  );
}
