import { useState } from "react"
import type { FormEvent } from "react"
import { api, ligaPorDefecto, mensajeDeError } from "../api"
import type { FilaPartidos } from "../api"

type Props = { ligas: string[] }

export default function MasPartidos({ ligas }: Props) {
  // Si el usuario no ha elegido una liga, se usa la por defecto.
  const [ligaElegida, setLiga] = useState("")
  const liga = ligaElegida || ligaPorDefecto(ligas)
  const [filas, setFilas] = useState<FilaPartidos[]>([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function buscar(evento: FormEvent) {
    evento.preventDefault()
    if (!liga) return
    setCargando(true)
    setError(null)
    try {
      setFilas(await api.partidos(liga))
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setCargando(false)
    }
  }

  const maximo = Math.max(1, ...filas.map((f) => f.partidos_jugados))

  return (
    <section className="tarjeta">
      <h2>Jugadores con más partidos en una liga</h2>
      <form className="formulario" onSubmit={buscar}>
        <label>
          Liga
          <select value={liga} onChange={(e) => setLiga(e.target.value)}>
            {ligas.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={cargando}>{cargando ? "Buscando…" : "Ver top 10"}</button>
      </form>

      {error && <p className="error">{error}</p>}

      {filas.length > 0 && (
        <ol className="ranking">
          {filas.map((fila, i) => (
            <li key={fila.jugador}>
              <span className="lugar">{i + 1}</span>
              <span className="nombre">{fila.jugador}</span>
              <span className="barra">
                <span style={{ width: `${(fila.partidos_jugados / maximo) * 100}%` }} />
              </span>
              <span className="cantidad">{fila.partidos_jugados}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
