import { useEffect, useState } from "react";
import IconoClima from "./IconoClima.jsx";

// Cuántos días de pronóstico se muestran (hoy incluido)
const DIAS_PRONOSTICO = 4;

// Desde qué probabilidad de lluvia (%) se destaca el día
const PROBABILIDAD_LLUVIA_ALTA = 60;

// La URL se arma con las coordenadas que recibe el componente.
// Si no recibe ninguna, usa Temuco.
function urlClima(latitud, longitud) {
    return (
        "https://api.open-meteo.com/v1/forecast" +
        `?latitude=${latitud}&longitude=${longitud}` +
        "&current=temperature_2m,wind_speed_10m,weather_code" +
        // Pronóstico de los próximos días, para planificar la salida
        "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
        `&forecast_days=${DIAS_PRONOSTICO}` +
        "&timezone=America/Santiago"
    );
}

// Convierte "2026-12-05" en "Hoy", "Mañana" o el nombre del día ("sábado").
// Se agrega T12:00 para que la zona horaria no cambie el día.
function nombreDia(fecha, posicion) {
    if (posicion === 0) return "Hoy";
    if (posicion === 1) return "Mañana";
    const dia = new Date(`${fecha}T12:00:00`).toLocaleDateString("es-CL", {
        weekday: "long",
    });
    return dia.charAt(0).toUpperCase() + dia.slice(1);
}

// Junta los arreglos que entrega Open-Meteo en una lista de días
function armarPronostico(daily) {
    if (!daily) return [];
    return daily.time.map((fecha, posicion) => ({
        fecha,
        nombre: nombreDia(fecha, posicion),
        codigo: daily.weather_code[posicion],
        maxima: Math.round(daily.temperature_2m_max[posicion]),
        minima: Math.round(daily.temperature_2m_min[posicion]),
        lluvia: daily.precipitation_probability_max[posicion],
    }));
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
    const [dias, setDias] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        // Si la persona cambia de ruta antes de que llegue la respuesta,
        // se ignora la respuesta vieja para no mostrar el clima equivocado.
        let vigente = true;
        setCargando(true);
        setError("");
        setClima(null);
        setDias([]);

        async function cargarClima() {
            try {
                const respuesta = await fetch(urlClima(latitud, longitud));

                if (!respuesta.ok) {
                    throw new Error("La API respondió con error");
                }

                const datos = await respuesta.json();
                if (vigente) {
                    setClima(datos.current);
                    setDias(armarPronostico(datos.daily));
                }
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
            <h2 id="titulo-clima">Clima y pronóstico en {lugar}</h2>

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
                    <p className="cielo-actual">
                        <IconoClima codigo={clima.weather_code} />
                        Cielo: {describirCielo(clima.weather_code)}
                    </p>
                </>
            )}

            {dias.length > 0 && (
                <>
                    <h3 className="titulo-pronostico">Próximos días</h3>
                    <ul className="pronostico">
                        {dias.map((dia) => (
                            <li
                                key={dia.fecha}
                                className={
                                    dia.lluvia >= PROBABILIDAD_LLUVIA_ALTA
                                        ? "dia-lluvioso"
                                        : undefined
                                }
                            >
                                <strong>{dia.nombre}</strong>
                                <IconoClima codigo={dia.codigo} />
                                <span>{describirCielo(dia.codigo)}</span>
                                <span>
                                    {dia.minima}° a {dia.maxima} °C
                                </span>
                                <span className="lluvia">Lluvia: {dia.lluvia}%</span>
                            </li>
                        ))}
                    </ul>
                </>
            )}

            <p className="fuente">
                Datos de <a href="https://open-meteo.com/">Open-Meteo</a>
            </p>
        </section>
    );
}