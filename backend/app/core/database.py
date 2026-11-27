"""
Engine, fábrica de sesiones y creación de tablas.
"""

from sqlmodel import Session, SQLModel, create_engine

from app.core.config import settings

engine = create_engine(settings.DATABASE_URL, echo=False)


def session_factory() -> Session:
    """Sesión nueva. expire_on_commit=False: los objetos siguen legibles después del commit."""
    return Session(engine, expire_on_commit=False)


def create_all_tables() -> None:
    """Crea las tablas registradas en SQLModel.metadata."""
    import app.modules.usuarios.models     # noqa: F401 — registra el modelo en metadata
    import app.modules.categorias.models   # noqa: F401
    import app.modules.productos.models    # noqa: F401
    import app.modules.pedidos.models      # noqa: F401
    SQLModel.metadata.create_all(engine)