import { useEffect, useState } from "react"
import { api, mensajeDeError } from "./api"
import EvolucionJugador from "./components/EvolucionJugador"
import MasPartidos from "./components/MasPartidos"
import TablaPosiciones from "./components/TablaPosiciones"

type Seccion = "posiciones" | "jugador" | "partidos"

const SECCIONES: { id: Seccion; titulo: string }[] = [
  { id: "posiciones", titulo: "Tabla de posiciones" },
  { id: "jugador", titulo: "Evolución de un jugador" },
  { id: "partidos", titulo: "Más partidos por liga" },
]

export default function App() {
  const [seccion, setSeccion] = useState<Seccion>("posiciones")
  const [ligas, setLigas] = useState<string[]>([])
  const [temporadas, setTemporadas] = useState<number[]>([])
  const [error, setError] = useState<string | null>(null)

  // Ligas y temporadas se piden una sola vez (en paralelo) y se comparten
  // con las secciones que las usan.
  useEffect(() => {
    Promise.all([api.ligas(), api.temporadas()])
      .then(([listaLigas, listaTemporadas]) => {
        setLigas(listaLigas)
        setTemporadas(listaTemporadas)
      })
      .catch((e) => setError(mensajeDeError(e)))
  }, [])

  return (
    <div className="app">
      <header className="encabezado">
        <h1>Fútbol europeo 2008–2016</h1>
        <p>Consultas sobre más de 25.000 partidos de 11 ligas europeas.</p>
        <nav className="pestanas">
          {SECCIONES.map((s) => (
            <button
              key={s.id}
              className={s.id === seccion ? "pestana activa" : "pestana"}
              onClick={() => setSeccion(s.id)}
            >
              {s.titulo}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {error && <p className="error">{error}</p>}
        {seccion === "posiciones" && <TablaPosiciones ligas={ligas} temporadas={temporadas} />}
        {seccion === "jugador" && <EvolucionJugador />}
        {seccion === "partidos" && <MasPartidos ligas={ligas} />}
      </main>
    </div>
  )
}
