# Fútbol europeo: API y app web

Aplicación web para consultar una base de datos PostgreSQL de fútbol europeo (2008–2016): tabla de posiciones por liga y temporada, evolución del rating de un jugador y los jugadores con más partidos en una liga.

Tiene un **backend en Python con FastAPI**, que expone las consultas SQL como una API REST, y un **frontend en React con TypeScript**, que las consume y muestra los resultados en tablas y gráficos.

Usa la base de datos de mi proyecto anterior, [futbol-europeo-db](https://github.com/tlizana/futbol-europeo-db), donde está el modelo, la limpieza de datos y las consultas originales.

![Tabla de posiciones](docs/capturas/posiciones.png)

## Arquitectura

```
Navegador (React + TypeScript)  ──GET /posiciones?liga=...──►  API (FastAPI)  ──SQL──►  PostgreSQL
        localhost:5173          ◄────────── JSON ───────────   localhost:8000  ◄─filas─  base "futbol"
```

- El **frontend** nunca se conecta a la base: solo le pide datos a la API.
- La **API** es la única que tiene la contraseña de la base (en un archivo `.env` que no se sube) y solo ejecuta las consultas definidas en [`backend/consultas.py`](backend/consultas.py).
- Todas las consultas usan **sentencias precompiladas**: los valores del usuario viajan como parámetros y nunca se pegan al texto SQL, lo que evita la inyección SQL.

## Endpoints

| Método | Ruta | Parámetros | Devuelve |
| --- | --- | --- | --- |
| GET | `/ligas` | | Nombres de las ligas |
| GET | `/temporadas` | | Temporadas disponibles (2015 = 2015/16) |
| GET | `/posiciones` | `liga`, `temporada` | Tabla de posiciones: posición, equipo, partidos, puntos y diferencia de goles |
| GET | `/jugador` | `nombre` | Mediciones de rating de un jugador, con la variación respecto a la anterior |
| GET | `/partidos` | `liga` | Los 10 jugadores con más partidos en esa liga |

Con la API corriendo, `http://localhost:8000/docs` muestra una página interactiva para probar cada endpoint.

## Tecnologías

- **Backend:** Python, FastAPI, psycopg2, pytest
- **Frontend:** React, TypeScript, Vite, Recharts
- **Base de datos:** PostgreSQL

## Cómo correrlo

**Requisitos:** Python 3.12 o más nuevo, Node.js 22 o más nuevo, y PostgreSQL con la base `futbol` cargada (ver [futbol-europeo-db](https://github.com/tlizana/futbol-europeo-db)).

### 1. Backend

```powershell
cd backend
python -m venv venv
venv\Scripts\activate            # en Linux o macOS: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env           # en Linux o macOS: cp .env.example .env
notepad .env                     # pon tu contraseña de PostgreSQL
uvicorn main:app --reload
```

La API queda en http://localhost:8000.

### 2. Frontend (en otra terminal)

```powershell
cd frontend
npm install
npm run dev
```

La aplicación queda en http://localhost:5173.

## Tests

```powershell
cd backend
pytest -v
```

Hay dos tipos de tests:

- **`test_api.py`** (sin base de datos): reemplazan la conexión por una falsa y revisan el comportamiento de cada endpoint, por ejemplo que una temporada inválida responda con error 422 o que un intento de inyección SQL viaje como parámetro y no como código.
- **`test_integracion.py`** (con la base real): revisan que los resultados coincidan con la realidad, por ejemplo que La Liga 2015/16 tenga 20 equipos con 38 partidos cada uno y que el FC Barcelona sea campeón con 91 puntos. Si la base no está disponible, se saltan.

## Estructura

```
futbol-app/
├── backend/
│   ├── main.py              ← la API: conexión y endpoints
│   ├── consultas.py         ← las consultas SQL
│   ├── test_api.py          ← tests sin base de datos
│   ├── test_integracion.py  ← tests contra la base real
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/
│       ├── api.ts           ← funciones que llaman a la API y tipos de sus respuestas
│       ├── App.tsx          ← página principal con las pestañas
│       └── components/      ← TablaPosiciones, EvolucionJugador, MasPartidos
└── docs/capturas/
```

## Problemas comunes

- **`UnicodeDecodeError` al iniciar la API en Windows:** casi siempre es una contraseña incorrecta en `.env`. PostgreSQL responde con un mensaje de error en español y psycopg2 no logra leerlo.
- **La página dice que no se pudo conectar con la API:** revisa que `uvicorn` esté corriendo en la otra terminal.
- **`venv\Scripts\activate` no se ejecuta en PowerShell:** corre `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` una vez.

## Cómo usé IA

[Completa esta sección con lo que realmente hiciste. Por ejemplo: "El código inicial de la API y del frontend lo generé con un asistente de IA (Claude) a partir de mis consultas del proyecto de Bases de Datos. Lo revisé, lo corrí contra mi base, verifiqué los resultados con los tests de integración y luego agregué yo [el cambio que hagas]".]

## Próximos pasos

- Preguntas en lenguaje natural convertidas a SQL con un modelo de lenguaje, ejecutadas con un usuario de solo lectura.

## Autor

Tomás [Apellido], estudiante de Ingeniería Civil en Computación, Universidad de Chile.
