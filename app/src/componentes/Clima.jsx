import { useEffect, useState } from "react";

const URL_CLIMA =
    "https://api.open-meteo.com/v1/forecast" +
    "?latitude=-38.74&longitude=-72.60" +
    "&current=temperature_2m,wind_speed_10m,weather_code" +
    "&timezone=America/Santiago";

function describirCielo(codigo) {
    switch (codigo) {
        case 0:
            return "Despejado";
        case 1:
            return "Principalmente despejado";
        case 2:
            return "Parcialmente nublado";
        case 3:
            return "Nublado";
        case 45:
        case 48:
            return "Niebla";
        case 51:
        case 53:
        case 55:
            return "Llovizna";
        case 56:
        case 57:
            return "Llovizna helada";
        case 61:
        case 63:
        case 65:
            return "Lluvia";
        case 66:
        case 67:
            return "Lluvia helada";
        case 71:
        case 73:
        case 75:
        case 77:
            return "Nieve";
        case 80:
        case 81:
        case 82:
            return "Chubascos";
        case 85:
        case 86:
            return "Chubascos de nieve";
        case 95:
        case 96:
        case 99:
            return "Tormenta eléctrica";
        default:
            return "Condición desconocida";
    }
}

export default function Clima() {
    const [clima, setClima] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function cargarClima() {
            try {
                const respuesta = await fetch(URL_CLIMA);

                if (!respuesta.ok) {
                    throw new Error("La API respondió con error");
                }

                const datos = await respuesta.json();
                setClima(datos.current);
            } catch {
                setError("No pudimos cargar el clima. Revisa tu conexión.");
            } finally {
                setCargando(false);
            }
        }

        cargarClima();
    }, []);

    return (
        <section
            className="lista calidad-aire"
            aria-labelledby="titulo-clima"
        >
            <h2 id="titulo-clima">Clima actual en Temuco</h2>

            {cargando && (
                <p className="estado" role="status">
                    Cargando clima...
                </p>
            )}

            {error && (
                <p className="estado error" role="alert">
                    {error}
                </p>
            )}

            {clima && (
                <>
                    <p>Temperatura: {clima.temperature_2m} °C</p>
                    <p>Viento: {clima.wind_speed_10m} km/h</p>
                    <p>Cielo: {describirCielo(clima.weather_code)}</p>
                </>
            )}

            <p className="fuente">
                Datos de <a href="https://open-meteo.com/">Open-Meteo</a>
            </p>
        </section>
    );
}