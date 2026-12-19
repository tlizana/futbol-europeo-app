"""API REST sobre la base de datos de fútbol europeo (2008-2016).

Expone las consultas del proyecto de Bases de Datos como endpoints que
responden JSON. El frontend en React consume estos endpoints.
"""

import os

import psycopg2
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

import consultas

# Lee las variables del archivo .env (contraseña de la base, etc.) si existe.
load_dotenv()

app = FastAPI(
    title="Fútbol europeo API",
    description="Consultas sobre partidos, equipos y jugadores de fútbol europeo (2008-2016).",
)

# CORS: el navegador solo deja que la página del frontend (otro puerto) lea
# las respuestas de esta API si la API lo permite explícitamente.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_ORIGIN", "http://localhost:5173")],
    allow_methods=["GET"],
)


def parametros_conexion():
    """Datos para conectarse a PostgreSQL, leídos de variables de entorno."""
    return {
        "dbname": os.environ.get("DB_NAME", "futbol"),
        "user": os.environ.get("DB_USER", "postgres"),
        "password": os.environ.get("DB_PASSWORD", ""),
        "host": os.environ.get("DB_HOST", "localhost"),
        "port": os.environ.get("DB_PORT", "5432"),
    }


def ejecutar(sql, params=None):
    """Ejecuta una consulta y devuelve las filas como lista de diccionarios.

    Los valores van aparte (%s): sentencia precompilada, segura contra
    inyección SQL. Las llaves de cada diccionario son los alias del SELECT.
    """
    try:
        conexion = psycopg2.connect(**parametros_conexion())
    except psycopg2.OperationalError as error:
        raise HTTPException(status_code=503, detail="No se pudo conectar a la base de datos.") from error
    try:
        with conexion.cursor() as cursor:
            cursor.execute(sql, params)
            columnas = [columna[0] for columna in cursor.description]
            return [dict(zip(columnas, fila)) for fila in cursor.fetchall()]
    finally:
        conexion.close()


@app.get("/ligas")
def ligas():
    """Nombres de todas las ligas, para llenar los selectores del frontend."""
    return [fila["liga"] for fila in ejecutar(consultas.LIGAS)]


@app.get("/temporadas")
def temporadas():
    """Temporadas disponibles (2015 = temporada 2015/16)."""
    return [fila["temporada"] for fila in ejecutar(consultas.TEMPORADAS)]


@app.get("/posiciones")
def posiciones(liga: str, temporada: int):
    """Tabla de posiciones de una liga en una temporada."""
    return ejecutar(consultas.POSICIONES, [liga, temporada])


@app.get("/jugador")
def jugador(nombre: str):
    """Evolución del rating de un jugador en el tiempo."""
    return ejecutar(consultas.EVOLUCION_JUGADOR, [nombre])


@app.get("/partidos")
def partidos(liga: str):
    """Los 10 jugadores con más partidos en una liga."""
    return ejecutar(consultas.MAS_PARTIDOS, [liga])
