from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./feelform.db"
    frontend_origin: str = "http://localhost:3000"
    public_base_url: str = "http://localhost:3000"
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
