from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.ollama_service import (
    create_embedding,
    generate_answer,
)
from app.services.vector_service import (
    search_similar_chunks,
)


router = APIRouter(
    prefix="/documents",
    tags=["Questions"],
)


@router.post("/{document_id}/ask")
def ask_question(
    document_id: int,
    question: str,
    db: Session = Depends(get_db),
):
    # 1. Create embedding for the question

    query_embedding = create_embedding(
        question
    )

    # 2. Search similar document chunks

    results = search_similar_chunks(
        db=db,
        document_id=document_id,
        query_embedding=query_embedding,
        limit=5,
    )

    # 3. Build context from retrieved chunks

    context = "\n\n".join(
        result[0].content
        for result in results
    )

    # 4. Create prompt

    prompt = f"""
You are a helpful document question-answering assistant.

Answer the question using ONLY the provided context.

If the answer cannot be found in the context,
say that the information is not available
in the document.

Context:
{context}

Question:
{question}

Answer:
"""

    # 5. Ask llama3.2

    answer = generate_answer(
        prompt
    )

    # 6. Return response

    return {
        "document_id": document_id,
        "question": question,
        "answer": answer,
        "chunks_used": len(results),
    }