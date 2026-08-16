import requests

from app.config import settings


def create_embedding(
    text: str,
) -> list[float]:

    response = requests.post(
        f"{settings.ollama_base_url}/api/embed",
        json={
            "model": "nomic-embed-text",
            "input": text,
        },
        timeout=120,
    )

    response.raise_for_status()

    data = response.json()

    return data["embeddings"][0]


def generate_answer(prompt: str) -> str:
    response = requests.post(
        f"{settings.ollama_base_url}/api/generate",
        json={
            "model": "llama3.2",
            "prompt": prompt,
            "stream": False,
        },
        timeout=120,
    )

    response.raise_for_status()

    return response.json()["response"]