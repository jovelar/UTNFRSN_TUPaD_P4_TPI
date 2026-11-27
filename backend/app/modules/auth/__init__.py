# """
# Configuración centralizada leída desde .env con pydantic-settings.
# """

# from pydantic import Field
# from pydantic_settings import BaseSettings


# class Settings(BaseSettings):
#     # Base de datos: PostgreSQL (para desarrollo local se acepta SQLite)
#     DATABASE_URL: str

#     # JWT
#     SECRET_KEY: str = Field(min_length=32)
#     ALGORITHM: str = "HS256"
#     ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

#     # CORS: origen del frontend
#     FRONTEND_ORIGIN: str = "http://localhost:5173"

#     model_config = {
#         "env_file": ".env",
#         "env_file_encoding": "utf-8",
#         "extra": "ignore",
#     }


# settings = Settings()