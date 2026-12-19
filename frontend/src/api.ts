// Funciones para pedirle datos a la API (backend en FastAPI).
// Cada función hace un GET a un endpoint y devuelve el JSON ya tipado.

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000"

// Tipos: describen la forma del JSON que devuelve cada endpoint.
// Coinciden con los alias de las consultas SQL del backend.
export type FilaPosicion = {
  posicion: number
  equipo: string
  partidos: number
  puntos: number
  diferencia_goles: number
}

export type MedicionRating = {
  jugador_id: number
  jugador: string
  nacimiento: string | null
  fecha: string
  rating: number | null
  rating_anterior: number | null
  variacion: number | null
}

export type FilaPartidos = {
  jugador: string
  partidos_jugados: number
}

async function obtener<T>(ruta: string, parametros: Record<string, string | number> = {}): Promise<T> {
  const consulta = new URLSearchParams()
  for (const [clave, valor] of Object.entries(parametros)) {
    consulta.set(clave, String(valor)) // URLSearchParams escribe los espacios como corresponde en una URL
  }
  const textoConsulta = consulta.toString()
  const url = `${API_URL}${ruta}${textoConsulta ? `?${textoConsulta}` : ""}`

  const respuesta = await fetch(url)
  if (!respuesta.ok) {
    throw new Error(`La API respondió con el código ${respuesta.status}.`)
  }
  return (await respuesta.json()) as T
}

export const api = {
  ligas: () => obtener<string[]>("/ligas"),
  temporadas: () => obtener<number[]>("/temporadas"),
  posiciones: (liga: string, temporada: number) => obtener<FilaPosicion[]>("/posiciones", { liga, temporada }),
  jugador: (nombre: string) => obtener<MedicionRating[]>("/jugador", { nombre }),
  partidos: (liga: string) => obtener<FilaPartidos[]>("/partidos", { liga }),
}

// Convierte cualquier error en un mensaje para mostrar en pantalla.
export function mensajeDeError(error: unknown): string {
  if (error instanceof TypeError) {
    // fetch lanza TypeError cuando no logra conectarse
    return `No se pudo conectar con la API en ${API_URL}. Revisa que el backend esté corriendo.`
  }
  return error instanceof Error ? error.message : "Ocurrió un error inesperado."
}

// 2015 -> "2015/16"
export function nombreTemporada(temporada: number): string {
  return `${temporada}/${String(temporada + 1).slice(2)}`
}

// Liga elegida por defecto: La Liga si existe, si no la primera de la lista.
export function ligaPorDefecto(ligas: string[]): string {
  return ligas.includes("Spain LIGA BBVA") ? "Spain LIGA BBVA" : (ligas[0] ?? "")
}
