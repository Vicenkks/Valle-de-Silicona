export default function TarjetaEmprendimiento({
  titulo,
  descripcion,
  imagen,
  alt,
}) {
  return (
    <article className="tarjeta">
      {imagen && (
        <img
          src={imagen}
          alt={alt || titulo || ""}
          loading="lazy"
        />
      )}
      <div className="cuerpo">
        <h3>{titulo}</h3>
        <p className="descripcion-emprendimiento">
          {descripcion}
        </p>
      </div>
    </article>
  );
}