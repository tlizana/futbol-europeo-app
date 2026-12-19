import { useState } from "react"
import type { FormEvent } from "react"
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { api, mensajeDeError } from "../api"
import type { MedicionRating } from "../api"

export default function EvolucionJugador() {
  const [nombre, setNombre] = useState("Lionel Messi")
  const [mediciones, setMediciones] = useState<MedicionRating[]>([])
  const [buscado, setBuscado] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function buscar(evento: FormEvent) {
    evento.preventDefault()
    if (!nombre.trim()) return
    setCargando(true)
    setError(null)
    try {
      setMediciones(await api.jugador(nombre.trim()))
      setBuscado(true)
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setCargando(false)
    }
  }

  // Puede haber jugadores con el mismo nombre: se muestra el primero.
  const ids = [...new Set(mediciones.map((m) => m.jugador_id))]
  const delPrimero = mediciones.filter((m) => m.jugador_id === ids[0])
  const datosGrafico = delPrimero.map((m) => ({ fecha: m.fecha.slice(0, 10), rating: m.rating }))
  const ratings = delPrimero.map((m) => m.rating).filter((r): r is number => r !== null)

  return (
    <section className="tarjeta">
      <h2>Evolución del rating de un jugador</h2>
      <form className="formulario" onSubmit={buscar}>
        <label>
          Nombre exacto del jugador
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Lionel Messi" />
        </label>
        <button type="submit" disabled={cargando}>{cargando ? "Buscando…" : "Ver evolución"}</button>
      </form>

      {error && <p className="error">{error}</p>}
      {buscado && mediciones.length === 0 && !error && (
        <p className="aviso">No se encontró a ese jugador. El nombre debe ser exacto, por ejemplo "Lionel Messi".</p>
      )}
      {ids.length > 1 && (
        <p className="aviso">Hay {ids.length} jugadores con ese nombre; se muestra el primero.</p>
      )}

      {ratings.length > 0 && (
        <>
          <div className="resumen">
            <div><span>Primer rating</span><strong>{ratings[0]}</strong></div>
            <div><span>Último rating</span><strong>{ratings[ratings.length - 1]}</strong></div>
            <div><span>Máximo</span><strong>{Math.max(...ratings)}</strong></div>
            <div><span>Mediciones</span><strong>{delPrimero.length}</strong></div>
          </div>
          <div className="grafico">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={datosGrafico} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                <CartesianGrid stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="fecha" tick={{ fontSize: 12 }} minTickGap={30} />
                <YAxis domain={["dataMin - 3", "dataMax + 3"]} tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip formatter={(valor) => [valor, "Rating"]} labelFormatter={(fecha) => `Fecha: ${fecha}`} />
                <Line type="monotone" dataKey="rating" stroke="#15803d" strokeWidth={2} dot={{ r: 3 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  )
}
