"""Consultas SQL de la API.

Son las consultas del proyecto de Bases de Datos (repositorio futbol-europeo-db).
Los %s son parámetros: psycopg2 los envía aparte del texto SQL.
"""

LIGAS = """
    SELECT name AS liga
    FROM public.league
    ORDER BY name
"""

TEMPORADAS = """
    SELECT DISTINCT temporada
    FROM public.vista_puntos_equipo
    ORDER BY temporada
"""

POSICIONES = """
    SELECT DENSE_RANK() OVER (ORDER BY SUM(v.puntos) DESC,
                                     SUM(v.goles_favor - v.goles_contra) DESC) AS posicion,
           t.team_long_name AS equipo,
           COUNT(*) AS partidos,
           SUM(v.puntos) AS puntos,
           SUM(v.goles_favor - v.goles_contra) AS diferencia_goles
    FROM public.vista_puntos_equipo v
    JOIN public.team t ON t.team_api_id = v.team_id
    JOIN public.league l ON l.id = v.league_id
    WHERE l.name = %s AND v.temporada = %s
    GROUP BY t.team_api_id, t.team_long_name
    ORDER BY posicion
"""

EVOLUCION_JUGADOR = """
    SELECT p.player_api_id AS jugador_id,
           p.player_name AS jugador,
           p.birthday AS nacimiento,
           pa.date AS fecha,
           pa.overall_rating AS rating,
           LAG(pa.overall_rating) OVER (PARTITION BY p.player_api_id ORDER BY pa.date) AS rating_anterior,
           pa.overall_rating
             - LAG(pa.overall_rating) OVER (PARTITION BY p.player_api_id ORDER BY pa.date) AS variacion
    FROM public.player p
    JOIN public.player_attributes pa ON pa.player_api_id = p.player_api_id
    WHERE p.player_name = %s
    ORDER BY p.player_api_id, pa.date
"""

MAS_PARTIDOS = """
    SELECT p.player_name AS jugador,
           COUNT(a.match_id) AS partidos_jugados
    FROM public.player p
    JOIN public.alineacion a ON a.player_id = p.player_api_id
    WHERE a.match_id IN (
        SELECT m.id
        FROM public.match m
        JOIN public.league l ON l.id = m.league_id
        WHERE l.name = %s
    )
    GROUP BY p.player_api_id, p.player_name
    ORDER BY partidos_jugados DESC
    LIMIT 10
"""
