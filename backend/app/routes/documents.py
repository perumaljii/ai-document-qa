import os
import tempfile

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
)
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.services.chunk_service import create_chunks
from app.services.ollama_service import create_embedding
from app.services.pdf_service import extract_text


router = APIRouter(
    prefix="/documents",
    tags=["Documents"],
)


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    # 1. Validate file type

    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed",
        )

    # 2. Create temporary PDF file

    temp_file_path = None

    try:
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".pdf",
        ) as temp_file:

            temp_file_path = temp_file.name

            content = await file.read()

            temp_file.write(content)

        # 3. Extract text from PDF

        text = extract_text(
            temp_file_path
        )

        if not text.strip():
            raise HTTPException(
                status_code=400,
                detail="Could not extract text from PDF",
            )

        # 4. Create Document

        document = Document(
            filename=file.filename
        )

        db.add(document)

        # Flush to get document.id
        db.flush()

        # 5. Create chunks

        chunks = create_chunks(text)

        if not chunks:
            raise HTTPException(
                status_code=400,
                detail="No chunks created from PDF",
            )

        # 6. Generate embeddings

        for index, chunk in enumerate(chunks):

            embedding = create_embedding(
                chunk
            )

            document_chunk = DocumentChunk(
                document_id=document.id,
                content=chunk,
                chunk_index=index,
                embedding=embedding,
            )

            db.add(document_chunk)

        # 7. Commit everything

        db.commit()

        # 8. Return response

        return {
            "message": "PDF uploaded successfully",
            "document_id": document.id,
            "filename": document.filename,
            "chunks_created": len(chunks),
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as e:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Failed to process PDF: {str(e)}",
        )

    finally:

        if temp_file_path and os.path.exists(temp_file_path):
            os.remove(temp_file_path)