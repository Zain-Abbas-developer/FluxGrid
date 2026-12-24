from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "FluxGrid Compute Service"
    APP_VERSION: str = "1.0.0"

    PYTHON_ENV: str = "development"

    HOST: str = "0.0.0.0"
    PORT: int = 8000

    LOG_LEVEL: str = "INFO"

    MAX_PAYLOAD_SIZE: int = Field(default=1_048_576, gt=0)
    COMPUTE_TIMEOUT_SECONDS: int = Field(default=60, gt=0)

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()