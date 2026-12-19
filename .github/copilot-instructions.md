# Instrucciones para el asistente

## El proyecto

App web sobre una base PostgreSQL de fútbol europeo (2008-2016).

- `backend/`: API REST en Python con FastAPI. `main.py` tiene la conexión y los endpoints; `consultas.py`, las consultas SQL.
- `frontend/`: React con TypeScript, creado con Vite. `src/api.ts` tiene las llamadas a la API y los tipos; `src/components/`, las secciones de la página.

## Reglas

- Todo SQL va en `backend/consultas.py` y usa parámetros `%s`. Nunca armes SQL concatenando texto del usuario.
- Cada endpoint nuevo lleva al menos un test en `backend/test_api.py`.
- Los alias del SELECT son los nombres de los campos del JSON. Si cambias un alias, actualiza el tipo correspondiente en `frontend/src/api.ts`.
- Nombres de variables, funciones y textos de la interfaz en español.
- Cambios pequeños: una tarea a la vez. Explica qué cambiaste y por qué.

## Comandos

- Backend: `cd backend`, `venv\Scripts\activate`, `uvicorn main:app --reload`
- Tests: `cd backend`, `pytest -v`
- Frontend: `cd frontend`, `npm run dev`
- Revisar el frontend: `npm run build` (compila y revisa los tipos) y `npm run lint`
