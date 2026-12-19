import { useState } from "react"
import type { FormEvent } from "react"
import { api, ligaPorDefecto, mensajeDeError, nombreTemporada } from "../api"
import type { FilaPosicion } from "../api"

type Props = { ligas: string[]; temporadas: number[] }

export default function TablaPosiciones({ ligas, temporadas }: Props) {
  // Si el usuario no ha elegido una liga, se usa la por defecto.
  const [ligaElegida, setLiga] = useState("")
  const liga = ligaElegida || ligaPorDefecto(ligas)
  // Si el usuario no ha elegido una temporada, se usa la más reciente.
  const [temporadaElegida, setTemporada] = useState<number | null>(null)
  const temporada = temporadaElegida ?? temporadas[temporadas.length - 1] ?? null
  const [filas, setFilas] = useState<FilaPosicion[]>([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function buscar(evento: FormEvent) {
    evento.preventDefault() // evita que el formulario recargue la página
    if (!liga || temporada === null) return
    setCargando(true)
    setError(null)
    try {
      setFilas(await api.posiciones(liga, temporada))
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setCargando(false)
    }
  }

  return (
    <section className="tarjeta">
      <h2>Tabla de posiciones</h2>
      <form className="formulario" onSubmit={buscar}>
        <label>
          Liga
          <select value={liga} onChange={(e) => setLiga(e.target.value)}>
            {ligas.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          Temporada
          <select value={temporada ?? ""} onChange={(e) => setTemporada(Number(e.target.value))}>
            {temporadas.map((t) => (
              <option key={t} value={t}>{nombreTemporada(t)}</option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={cargando}>{cargando ? "Buscando…" : "Ver tabla"}</button>
      </form>

      {error && <p className="error">{error}</p>}

      {filas.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Equipo</th>
              <th className="numero">PJ</th>
              <th className="numero">DG</th>
              <th className="numero">Pts</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((fila) => (
              <tr key={fila.equipo}>
                <td>{fila.posicion}</td>
                <td>{fila.equipo}</td>
                <td className="numero">{fila.partidos}</td>
                <td className="numero">{fila.diferencia_goles > 0 ? `+${fila.diferencia_goles}` : fila.diferencia_goles}</td>
                <td className="numero destacado">{fila.puntos}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
