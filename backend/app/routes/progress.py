from fastapi import APIRouter, HTTPException

from app.services.library_store import get_progress, save_progress

router = APIRouter(prefix="/api/progress", tags=["Reading Progress"])


@router.get("/{book_id}")
async def read_progress(book_id: str):
    return get_progress(book_id)


@router.post("/")
async def write_progress(data: dict):
    book_id = data.get("book_id")

    if not book_id:
        raise HTTPException(status_code=400, detail="book_id is required.")

    save_progress(
        book_id=book_id,
        current_index=int(data.get("current_index", 0)),
        current_page=int(data.get("current_page", 1)),
        current_part=data.get("current_part"),
        current_chapter=data.get("current_chapter"),
        current_sentence_index=int(data.get("current_sentence_index", 0)),
        progress_percentage=float(data.get("progress_percentage", 0)),
        reading_speed=float(data.get("reading_speed", 1.0)),
        voice_name=data.get("voice_name"),
        reading_language=data.get("reading_language", "en"),
    )

    return {"status": "saved", "book_id": book_id}
