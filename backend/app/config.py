import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    database_url = os.getenv("DATABASE_URL")
    ollama_base_url = os.getenv("OLLAMA_BASE_URL")


settings = Settings()