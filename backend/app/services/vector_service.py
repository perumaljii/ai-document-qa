from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.document_chunk import DocumentChunk


def search_similar_chunks(
    db: Session,
    document_id: int,
    query_embedding: list[float],
    limit: int = 5,
):
    distance = DocumentChunk.embedding.cosine_distance(
        query_embedding
    )

    statement = (
        select(
            DocumentChunk,
            distance.label("distance"),
        )
        .where(
            DocumentChunk.document_id == document_id
        )
        .order_by(distance)
        .limit(limit)
    )

    results = db.execute(statement).all()

    return results