import { useEffect, useState } from "react";

// La URL se arma con las coordenadas que recibe el componente.
// Si no recibe ninguna, usa Temuco.
function urlClima(latitud, longitud) {
    return (
        "https://api.open-meteo.com/v1/forecast" +
        `?latitude=${latitud}&longitude=${longitud}` +
        "&current=temperature_2m,wind_speed_10m,weather_code" +
        "&timezone=America/Santiago"
    );
}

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

export default function Clima({
    latitud = -38.74,
    longitud = -72.6,
    lugar = "Temuco",
}) {
    const [clima, setClima] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        // Si la persona cambia de ruta antes de que llegue la respuesta,
        // se ignora la respuesta vieja para no mostrar el clima equivocado.
        let vigente = true;
        setCargando(true);
        setError("");
        setClima(null);

        async function cargarClima() {
            try {
                const respuesta = await fetch(urlClima(latitud, longitud));

                if (!respuesta.ok) {
                    throw new Error("La API respondió con error");
                }

                const datos = await respuesta.json();
                if (vigente) setClima(datos.current);
            } catch {
                if (vigente) setError("No pudimos cargar el clima. Revisa tu conexión.");
            } finally {
                if (vigente) setCargando(false);
            }
        }

        cargarClima();
        return () => {
            vigente = false;
        };
    }, [latitud, longitud]);

    return (
        <section
            className="lista calidad-aire"
            aria-labelledby="titulo-clima"
        >
            <h2 id="titulo-clima">Clima actual en {lugar}</h2>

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