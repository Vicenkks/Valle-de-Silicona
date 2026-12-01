import { useState } from "react";
import { useNavigate } from "react-router";

export default function Buscador({ placeholder }) {
    const [busqueda, setBusqueda] = useState("");
    const navigate = useNavigate();

    function buscar(evento) {
        evento.preventDefault();

        const texto = busqueda.trim();

        if (texto === "") {
            navigate("/rutas");
            return;
        }

        navigate(`/rutas?buscar=${encodeURIComponent(texto)}`);
    }

    return (
        <form className="buscador" role="search" onSubmit={buscar}>
            <label htmlFor="busqueda" className="sr-only">
                Buscar en EcoRutas
            </label>

            <input
                type="search"
                id="busqueda"
                placeholder={placeholder}
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
            />

            <button type="submit" className="boton">
                Buscar
            </button>
        </form>
    );
}