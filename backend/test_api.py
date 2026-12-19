"""Tests de la API sin base de datos.

Reemplazan la función `ejecutar` por una falsa, así revisan solo el
comportamiento de los endpoints: qué parámetros aceptan, qué le pasan a la
consulta y qué JSON devuelven. Corren en cualquier computador.
"""

import pytest
from fastapi.testclient import TestClient

import consultas
import main

cliente = TestClient(main.app)


@pytest.fixture
def base_falsa(monkeypatch):
    """Reemplaza `ejecutar` y guarda cada llamada para revisarla después."""
    llamadas = []
    respuestas = {}

    def ejecutar_falso(sql, params=None):
        llamadas.append((sql, params))
        return respuestas.get(sql, [])

    monkeypatch.setattr(main, "ejecutar", ejecutar_falso)
    return llamadas, respuestas


def test_posiciones_pasa_liga_y_temporada_a_la_consulta(base_falsa):
    llamadas, respuestas = base_falsa
    respuestas[consultas.POSICIONES] = [
        {"posicion": 1, "equipo": "FC Barcelona", "partidos": 38, "puntos": 91, "diferencia_goles": 83},
    ]

    respuesta = cliente.get("/posiciones", params={"liga": "Spain LIGA BBVA", "temporada": 2015})

    assert respuesta.status_code == 200
    assert respuesta.json()[0]["equipo"] == "FC Barcelona"
    assert llamadas == [(consultas.POSICIONES, ["Spain LIGA BBVA", 2015])]


def test_posiciones_rechaza_temporada_que_no_es_numero(base_falsa):
    llamadas, _ = base_falsa

    respuesta = cliente.get("/posiciones", params={"liga": "Spain LIGA BBVA", "temporada": "hola"})

    assert respuesta.status_code == 422
    assert llamadas == []  # la consulta nunca se ejecuta


def test_posiciones_exige_liga(base_falsa):
    respuesta = cliente.get("/posiciones", params={"temporada": 2015})

    assert respuesta.status_code == 422


def test_jugador_pasa_el_nombre_como_parametro(base_falsa):
    llamadas, _ = base_falsa

    respuesta = cliente.get("/jugador", params={"nombre": "Lionel Messi"})

    assert respuesta.status_code == 200
    assert llamadas == [(consultas.EVOLUCION_JUGADOR, ["Lionel Messi"])]


def test_un_intento_de_inyeccion_viaja_como_texto(base_falsa):
    llamadas, _ = base_falsa
    ataque = "' OR 1=1 --"

    cliente.get("/jugador", params={"nombre": ataque})

    sql, params = llamadas[0]
    assert params == [ataque]  # va como parámetro...
    assert ataque not in sql  # ...y nunca se pega al texto SQL


def test_partidos_devuelve_la_lista_de_la_consulta(base_falsa):
    _, respuestas = base_falsa
    respuestas[consultas.MAS_PARTIDOS] = [{"jugador": "Jugador A", "partidos_jugados": 200}]

    respuesta = cliente.get("/partidos", params={"liga": "Spain LIGA BBVA"})

    assert respuesta.json() == [{"jugador": "Jugador A", "partidos_jugados": 200}]


def test_ligas_devuelve_solo_los_nombres(base_falsa):
    _, respuestas = base_falsa
    respuestas[consultas.LIGAS] = [{"liga": "England Premier League"}, {"liga": "Spain LIGA BBVA"}]

    respuesta = cliente.get("/ligas")

    assert respuesta.json() == ["England Premier League", "Spain LIGA BBVA"]
