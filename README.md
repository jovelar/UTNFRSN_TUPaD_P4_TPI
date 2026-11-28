# Food Store

Trabajo Práctico Integrador de Programación 4: sistema de pedidos de comida con backend FastAPI + SQLModel y frontend React + TypeScript.

- **Repositorio:** https://github.com/jovelar/UTNFRSN_TUPaD_P4_TPI
- **Video de demostración:** https://www.youtube.com/watch?v=mqOlPWp-PJg

## Requisitos

- Python 3.11 a 3.13 (SQLModel 0.0.22 no funciona con 3.14)
- PostgreSQL 15 o superior
- Node.js 20.19 o superior
- pnpm 9 o superior

## Backend

### Instalación

```cmd
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

En Linux o macOS, activar el entorno con `source .venv/bin/activate` y copiar con `cp .env.example .env`.

Crear en PostgreSQL la base indicada en `DATABASE_URL` (por defecto `foodstore_db`) y completar el `.env`.

### Variables de entorno (`backend/.env`)

| Variable | Descripción | Ejemplo |
|---|---|---|
| `DATABASE_URL` | Conexión a la base | `postgresql://user:pass@localhost:5432/foodstore_db` (desarrollo: `sqlite:///./foodstore.db`) |
| `SECRET_KEY` | Firma del JWT, mínimo 32 caracteres | `cambiar-esta-clave-de-al-menos-32-caracteres` |
| `ALGORITHM` | Algoritmo del JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Expiración de la cookie y del token | `30` |
| `FRONTEND_ORIGIN` | Origen permitido en CORS | `http://localhost:5173` |

### Ejecución

```cmd
python -m app.db.seed
uvicorn app.main:app --reload
```

- API: `http://localhost:8000/api/v1`
- Documentación: `http://localhost:8000/docs` y `http://localhost:8000/redoc`

El seed es idempotente: crea el usuario administrador, 3 categorías y 8 productos con stock.

### Usuario administrador del seed

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `Admin1234!` | `admin` |

## Frontend

### Instalación

```cmd
cd frontend
copy .env.example .env
pnpm install
```

### Variables de entorno (`frontend/.env`)

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://localhost:8000/api/v1` |

### Ejecución

```cmd
pnpm dev
```

- Aplicación: `http://localhost:5173`
- `pnpm build` verifica los tipos y genera la versión de producción.
