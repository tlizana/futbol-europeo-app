"""Tests contra la base de datos real.

Revisan que los resultados coincidan con la realidad, igual que la validación
del proyecto de Bases de Datos. Si la base no está disponible, se saltan.
"""

import psycopg2
import pytest
from fastapi.testclient import TestClient

import main

cliente = TestClient(main.app)


def base_disponible():
    try:
        psycopg2.connect(**main.parametros_conexion()).close()
        return True
    except Exception:
        return False


pytestmark = pytest.mark.skipif(not base_disponible(), reason="La base de datos no está disponible.")


def test_la_liga_2015_tiene_20_equipos_y_gana_el_barcelona():
    respuesta = cliente.get("/posiciones", params={"liga": "Spain LIGA BBVA", "temporada": 2015})

    tabla = respuesta.json()
    assert len(tabla) == 20
    assert all(fila["partidos"] == 38 for fila in tabla)
    assert tabla[0]["equipo"] == "FC Barcelona"
    assert tabla[0]["puntos"] == 91


def test_evolucion_de_messi():
    respuesta = cliente.get("/jugador", params={"nombre": "Lionel Messi"})

    mediciones = respuesta.json()
    assert len(mediciones) > 0
    assert all(fila["jugador"] == "Lionel Messi" for fila in mediciones)
    assert mediciones[0]["variacion"] is None  # la primera medición no tiene anterior


def test_mas_partidos_es_top_10_ordenado_y_posible():
    respuesta = cliente.get("/partidos", params={"liga": "Spain LIGA BBVA"})

    top = respuesta.json()
    partidos = [fila["partidos_jugados"] for fila in top]
    assert len(top) == 10
    assert partidos == sorted(partidos, reverse=True)
    assert partidos[0] <= 8 * 38  # 8 temporadas de 38 fechas
