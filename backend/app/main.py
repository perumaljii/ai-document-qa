from fastapi import FastAPI
from app.routes.documents import router as documents_router
from app.routes.questions import router as questions_router

app = FastAPI(
    title="AI Document Q&A API"
)

app.include_router(documents_router)
app.include_router(questions_router)


@app.get("/health")
def health():
  return {
    "status": "ok"
    }