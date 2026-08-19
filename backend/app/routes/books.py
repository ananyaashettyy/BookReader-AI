import io
import hashlib
import re
import shutil
import uuid
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile
from pypdf import PdfReader

from app.services.chunking import create_chunks
from app.services.vector_store import create_vector_store, search_vectors
from app.services.book_search import search_book as search_book_content
from app.services.book_ai import build_ai_context, build_context, get_readable_queue
from app.services.book_summary import create_basic_summary, get_chapter_text, get_part_text
from app.services.cover_extractor import extract_cover
from app.services.llm_service import generate_answer
from app.services.language_detection import detect_language
from app.services.translation_service import LANGUAGE_NAMES, translate_text
from app.services.command_interpreter import interpret_command
from app.services.book_structure import detect_structure
from app.services.library_store import (
    delete_book,
    get_book,
    find_book_by_content_hash,
    get_books_with_content_hash,
    initialize_database,
    list_bookmarks,
    list_books,
    save_book,
    save_book_cover,
    save_book_details,
    save_bookmark,
)
from app.services.reading_controller import create_session, get_session
from app.services.reading_engine import create_reading_queue

try:
    import fitz
except Exception:
    fitz = None

router = APIRouter(prefix="/api/books", tags=["Books"])

BACKEND_ROOT = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BACKEND_ROOT / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
initialize_database()


def book_pdf_url(book_id: str) -> str:
    return f"/uploads/{book_id}.pdf"


def book_cover_url(book_id: str, filename: str | None) -> str | None:
    if not filename:
        return None
    return f"/uploads/{book_id}/{filename}"


def extract_pdf_pages(file_path: Path, contents: bytes | None = None):
    pages = []
    full_text = ""

    if fitz is not None:
        if contents is None:
            document = fitz.open(file_path)
        else:
            document = fitz.open(stream=contents, filetype="pdf")
        try:
            for page_number, page in enumerate(document):
                text = page.get_text()
                pages.append({"page_number": page_number + 1, "text": text})
                full_text += text + "\n"
            page_count = len(document)
        finally:
            document.close()
    else:
        reader = PdfReader(io.BytesIO(contents) if contents is not None else str(file_path))
        page_count = len(reader.pages)
        for page_number, page in enumerate(reader.pages):
            text = page.extract_text() or ""
            pages.append({"page_number": page_number + 1, "text": text})
            full_text += text + "\n"

    return pages, full_text, page_count


def require_pdf_filename(filename: str | None):
    if not filename or not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")


def build_book_title(filename: str, pdf_path: Path | None = None) -> str:
    """Prefer publisher-supplied metadata over noisy download filenames."""
    if fitz is not None and pdf_path and pdf_path.is_file():
        try:
            document = fitz.open(pdf_path)
            metadata = document.metadata or {}
            document.close()
            title = (metadata.get("title") or "").strip()
            author = (metadata.get("author") or "").strip()
            if title:
                return f"{title} - {author}" if author else title
        except Exception:
            pass

    name = Path(filename).stem.replace("_", " ").replace("-", " ")
    name = re.sub(r"(?i)\b(?:oceanofpdf|oceanofpdf\.com|pdfdrive|z-library)\b", "", name)
    name = re.sub(r"(?i)\b(?:day|part|chapter)\s*\d+\b", "", name)
    return re.sub(r"\s+", " ", name).strip(" .-_").title() or "Untitled Book"


def file_hash(pdf_path: Path) -> str:
    digest = hashlib.sha256()
    with pdf_path.open("rb") as file:
        for block in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def ensure_book_details(book: dict) -> dict:
    pdf_path = Path(book["pdf_path"]) if book.get("pdf_path") else None
    if not pdf_path or not pdf_path.is_file():
        return book

    title = build_book_title(book.get("file_name") or pdf_path.name, pdf_path)
    content_hash = book.get("content_hash") or file_hash(pdf_path)
    if title != book.get("title") or content_hash != book.get("content_hash"):
        save_book_details(book["id"], title, content_hash)
    return {**book, "title": title, "content_hash": content_hash}


def ensure_book_cover(book: dict) -> dict:
    """Generate a missing cover for books uploaded before cover extraction existed."""
    book = ensure_book_details(book)
    if book.get("cover_image_path"):
        return book

    pdf_path = book.get("pdf_path")
    if not pdf_path or not Path(pdf_path).is_file():
        return book

    try:
        cover = extract_cover(Path(pdf_path), UPLOAD_DIR / book["id"], max_pages=20)
    except Exception:
        return book

    if not cover:
        return book

    cover_path = book_cover_url(book["id"], Path(cover["path"]).name)
    save_book_cover(book["id"], cover_path, cover["page"])
    return {**book, "cover_image_path": cover_path, "cover_page_number": cover["page"]}


@router.post("/upload")
async def upload_book(file: UploadFile = File(...)):
    require_pdf_filename(file.filename)

    book_id = str(uuid.uuid4())
    file_path = UPLOAD_DIR / f"{book_id}.pdf"
    contents = await file.read()
    content_hash = hashlib.sha256(contents).hexdigest()
    existing_book = find_book_by_content_hash(content_hash)
    if existing_book:
        return {"book_id": existing_book["id"], "duplicate": True}

    file_path.write_bytes(contents)

    try:
        pages, full_text, page_count = extract_pdf_pages(file_path, contents)
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Could not process PDF: {str(error)}")

    cover = None
    try:
        cover = extract_cover(file_path, UPLOAD_DIR / book_id, max_pages=20)
    except Exception:
        cover = None

    structure = detect_structure(pages)
    title = build_book_title(file.filename, file_path)
    queue = create_reading_queue(pages)

    save_book(
        book_id=book_id,
        title=title,
        file_name=file.filename,
        pdf_path=file_path,
        total_pages=page_count,
        total_paragraphs=len(queue),
        cover_image_path=book_cover_url(book_id, Path(cover["path"]).name if cover else None),
        cover_page_number=cover["page"] if cover else None,
        content_hash=content_hash,
    )
    create_session(book_id, queue, current_index=0)

    return {
        "book_id": book_id,
        "title": title,
        "filename": file.filename,
        "total_pages": page_count,
        "total_paragraphs": len(queue),
        "page_count": page_count,
        "text_length": len(full_text),
        "pages": pages,
        "structure": structure,
        "queue": queue,
        "pdf_url": book_pdf_url(book_id),
        "cover_image_path": book_cover_url(book_id, Path(cover["path"]).name if cover else None),
        "cover_page_number": cover["page"] if cover else None,
    }


@router.post("/analyze")
async def analyze_book(file: UploadFile = File(...)):
    require_pdf_filename(file.filename)

    contents = await file.read()

    try:
        if fitz is not None:
            document = fitz.open(stream=contents, filetype="pdf")
            try:
                pages = [
                    {"page_number": page_number + 1, "text": page.get_text()}
                    for page_number, page in enumerate(document)
                ]
            finally:
                document.close()
        else:
            reader = PdfReader(io.BytesIO(contents))
            pages = [
                {"page_number": page_number + 1, "text": page.extract_text() or ""}
                for page_number, page in enumerate(reader.pages)
            ]
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Could not analyze book: {str(error)}")

    return {
        "filename": file.filename,
        "structure": detect_structure(pages),
    }


@router.post("/reading-queue")
async def create_queue(file: UploadFile = File(...)):
    require_pdf_filename(file.filename)

    book_id = str(uuid.uuid4())
    file_path = UPLOAD_DIR / f"{book_id}.pdf"
    contents = await file.read()
    content_hash = hashlib.sha256(contents).hexdigest()
    existing_book = find_book_by_content_hash(content_hash)
    if existing_book:
        return {"book_id": existing_book["id"], "duplicate": True}

    file_path.write_bytes(contents)

    try:
        pages, _, _ = extract_pdf_pages(file_path, contents)
        queue = create_reading_queue(pages)
        title = build_book_title(file.filename, file_path)
        cover = None
        try:
            cover = extract_cover(file_path, UPLOAD_DIR / book_id, max_pages=20)
        except Exception:
            cover = None
        save_book(
            book_id=book_id,
            title=title,
            file_name=file.filename,
            pdf_path=file_path,
            total_pages=len(pages),
            total_paragraphs=len(queue),
            cover_image_path=book_cover_url(book_id, Path(cover["path"]).name if cover else None),
            cover_page_number=cover["page"] if cover else None,
            content_hash=content_hash,
        )
        create_session(book_id, queue, current_index=0)
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Could not create reading queue: {str(error)}")

    return {
        "book_id": book_id,
        "title": build_book_title(file.filename),
        "filename": file.filename,
        "total_pages": len(pages),
        "total_paragraphs": len(queue),
        "queue": queue,
        "pdf_url": book_pdf_url(book_id),
        "cover_image_path": book_cover_url(book_id, Path(cover["path"]).name if cover else None),
        "cover_page_number": cover["page"] if cover else None,
    }


@router.get("/library")
async def get_library():
    # Repair legacy records lazily so users do not need to re-upload their PDFs.
    unique_books = {}
    for book in (ensure_book_cover(book) for book in list_books()):
        key = book.get("content_hash") or book["id"]
        current = unique_books.get(key)
        if current is None or book.get("progress_percentage", 0) > current.get("progress_percentage", 0):
            unique_books[key] = book
    return {"books": list(unique_books.values())}


@router.get("/{book_id}")
async def get_book_detail(book_id: str):
    book = get_book(book_id)

    if not book:
        raise HTTPException(status_code=404, detail="Book not found.")

    book = ensure_book_cover(book)

    pdf_path = book.get("pdf_path")
    if not pdf_path or not Path(pdf_path).exists():
        raise HTTPException(status_code=404, detail="Book file not found on disk.")

    try:
        pages, _, page_count = extract_pdf_pages(Path(pdf_path))
        queue = create_reading_queue(pages)
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Could not load book: {str(error)}")

    progress = book.get("progress") or {}
    current_index = int(progress.get("current_index", 0))
    create_session(book_id, queue, current_index=current_index)

    return {
        "book_id": book_id,
        "title": book["title"],
        "filename": book["file_name"],
        "pdf_url": book_pdf_url(book_id),
        "cover_image_path": book.get("cover_image_path"),
        "cover_page_number": book.get("cover_page_number"),
        "page_count": page_count,
        "total_paragraphs": book["total_paragraphs"],
        "queue": queue,
        "progress": progress,
        "structure": detect_structure(pages),
    }


@router.delete("/{book_id}")
async def delete_book_route(book_id: str):
    book = get_book(book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found.")

    matching_books = get_books_with_content_hash(book.get("content_hash")) or [book]
    upload_root = UPLOAD_DIR.resolve()
    vector_root = (BACKEND_ROOT / "data" / "vectors").resolve()
    for matching_book in matching_books:
        matching_id = matching_book["id"]
        # Only remove files inside this application's upload directory.
        pdf_path = Path(matching_book["pdf_path"]).resolve()
        if pdf_path.parent == upload_root and pdf_path.is_file():
            pdf_path.unlink()

        cover_dir = (UPLOAD_DIR / matching_id).resolve()
        if cover_dir.parent == upload_root and cover_dir.is_dir():
            shutil.rmtree(cover_dir)

        vector_path = (vector_root / f"{matching_id}.json").resolve()
        if vector_path.parent == vector_root and vector_path.is_file():
            vector_path.unlink()

        delete_book(matching_id)
    return {"deleted": True, "book_id": book_id}


@router.post("/interpret-command")
async def interpret_book_command(data: dict):
    command = data.get("command")

    if not command:
        raise HTTPException(status_code=400, detail="Command is required.")

    result = interpret_command(command)

    return {"command": command, "result": result}


@router.post("/search")
async def search_book_content_route(data: dict):
    queue = data.get("queue", [])
    query = data.get("query")

    if not query:
        raise HTTPException(status_code=400, detail="Search query is required.")

    results = search_book_content(queue, query)

    return {"query": query, "results": results}


@router.post("/index")
async def index_book(data: dict):
    book_id = data.get("book_id")
    queue = data.get("queue", [])

    if not book_id:
        raise HTTPException(status_code=400, detail="Book ID is required.")

    if not queue:
        raise HTTPException(status_code=400, detail="Book content is required.")

    chunks = create_chunks(queue)
    count = create_vector_store(book_id, chunks)

    return {"message": "Book indexed successfully", "book_id": book_id, "chunks": count}


@router.post("/semantic-search")
async def semantic_search(data: dict):
    book_id = data.get("book_id")
    question = data.get("question")
    current_index = data.get("current_index")
    spoiler_protection = bool(data.get("spoiler_protection", True))

    if not book_id:
        raise HTTPException(status_code=400, detail="Book ID is required.")

    if not question:
        raise HTTPException(status_code=400, detail="Question is required.")

    readable_index = None
    if spoiler_protection and current_index is not None:
        readable_index = int(current_index)

    results = search_vectors(
        book_id,
        question,
        top_k=5,
        readable_index=readable_index,
    )

    return {"question": question, "results": results}


@router.post("/ask-ai")
async def ask_ai(data: dict):
    book_id = data.get("book_id")
    question = data.get("question")
    current_index = int(data.get("current_index", 0))
    spoiler_protection = bool(data.get("spoiler_protection", True))
    conversation = data.get("conversation", [])
    simple_language = bool(data.get("simple_language", False))
    language = data.get("language", "en")

    if not book_id:
        raise HTTPException(status_code=400, detail="Book ID is required.")

    if not question:
        raise HTTPException(status_code=400, detail="Question is required.")

    results = search_vectors(
        book_id,
        question,
        top_k=5,
        readable_index=current_index if spoiler_protection else None,
    )

    results = [item for item in results if item.get("score", 0) >= 0.35]

    context_parts = []
    for item in results:
        context_parts.append(
            f"""
Chapter: {item.get("chapter")}
Part: {item.get("part")}
Page: {item.get("page")}

{item.get("text")}
"""
        )

    context = "\n".join(context_parts)

    if not context:
        return {
            "answer": "I couldn't find that information in the part of the book you've read.",
            "sources": [],
        }

    result = await generate_answer(
        question=question,
        context=context,
        conversation=conversation,
        language=language,
        spoiler_protection=spoiler_protection,
        simple_language=simple_language,
    )

    return {"answer": result["answer"], "sources": results}


@router.post("/ask")
async def ask_book_question(data: dict):
    queue = data.get("queue", [])
    question = data.get("question")
    current_context = data.get("currentContext", {})
    spoiler_protection = bool(data.get("spoilerProtection", True))
    conversation = data.get("conversation", [])
    book_id = data.get("book_id")

    if not question:
        raise HTTPException(status_code=400, detail="Question is required.")

    if book_id:
        semantic_results = search_vectors(
            book_id,
            question,
            top_k=5,
            readable_index=int(current_context.get("currentIndex", len(queue) - 1))
            if spoiler_protection
            else None,
        )
        if semantic_results:
            context = build_ai_context(semantic_results)
            matches = semantic_results
        else:
            current_index = int(current_context.get("currentIndex", len(queue) - 1))
            readable_queue = get_readable_queue(queue, current_index) if spoiler_protection else queue
            matches = build_context(readable_queue, question)
            context = build_ai_context(matches)
    else:
        current_index = int(current_context.get("currentIndex", len(queue) - 1))
        readable_queue = get_readable_queue(queue, current_index) if spoiler_protection else queue
        matches = build_context(readable_queue, question)
        context = build_ai_context(matches)

    return {
        "question": question,
        "context": context,
        "matches": matches,
        "current_context": current_context,
        "conversation": conversation,
        "spoiler_protection": spoiler_protection,
    }


@router.post("/summary")
async def generate_summary(data: dict):
    queue = data.get("queue", [])
    current_index = int(data.get("current_index", 0))
    summary_type = data.get("type", "part")
    language = data.get("language", "en")

    if not queue:
        raise HTTPException(status_code=400, detail="Book content is required.")

    if summary_type == "chapter":
        text = get_chapter_text(queue, current_index)
    else:
        text = get_part_text(queue, current_index)

    summary = create_basic_summary(text)
    if language and language != "en":
        summary = await translate_text(summary, language)

    return {"type": summary_type, "summary": summary}


@router.post("/translate")
async def translate_book_text(data: dict):
    text = data.get("text", "")
    target_language = data.get("target_language", "en")
    book_id = data.get("book_id")
    chunk_id = data.get("chunk_id")

    if not text:
        raise HTTPException(status_code=400, detail="Text is required.")

    translated = await translate_text(text, target_language, book_id=book_id, chunk_id=chunk_id)
    detected = detect_language(text)

    return {
        "text": text,
        "translated_text": translated,
        "target_language": target_language,
        "language_name": LANGUAGE_NAMES.get(target_language, "English"),
        "detected_language": detected,
    }


@router.get("/{book_id}/bookmarks")
async def get_bookmarks(book_id: str):
    return {"book_id": book_id, "bookmarks": list_bookmarks(book_id)}


@router.post("/{book_id}/bookmarks")
async def add_bookmark(book_id: str, data: dict):
    page_number = int(data.get("page_number", 1))
    paragraph_index = int(data.get("paragraph_index", 0))
    sentence_index = int(data.get("sentence_index", 0))
    part_name = data.get("part_name")
    chapter_name = data.get("chapter_name")
    note = data.get("note", "")

    save_bookmark(
        book_id=book_id,
        paragraph_index=paragraph_index,
        page_number=page_number,
        sentence_index=sentence_index,
        part_name=part_name,
        chapter_name=chapter_name,
        note=note,
    )

    return {
        "status": "saved",
        "bookmark": {
                "book_id": book_id,
                "paragraph_index": paragraph_index,
                "page_number": page_number,
                "sentence_index": sentence_index,
                "part_name": part_name,
                "chapter_name": chapter_name,
                "note": note,
        },
    }


@router.post("/{book_id}/start")
async def start_reading(book_id: str):
    session = get_session(book_id)
    if not session:
        raise HTTPException(status_code=404, detail="Reading session not found.")

    current = session.start()
    return {"status": "reading", "current": current}


@router.post("/{book_id}/next")
async def next_paragraph(book_id: str):
    session = get_session(book_id)
    if not session:
        raise HTTPException(status_code=404, detail="Reading session not found.")

    current = session.next()
    if not current:
        return {"status": "finished", "message": "You have reached the end of the book."}

    return {"status": "reading", "current": current}


@router.post("/{book_id}/previous")
async def previous_paragraph(book_id: str):
    session = get_session(book_id)
    if not session:
        raise HTTPException(status_code=404, detail="Reading session not found.")

    current = session.previous()
    return {"status": "reading", "current": current}


@router.post("/{book_id}/pause")
async def pause_reading(book_id: str):
    session = get_session(book_id)
    if not session:
        raise HTTPException(status_code=404, detail="Reading session not found.")

    current = session.pause()
    return {"status": "paused", "current": current}


@router.post("/{book_id}/resume")
async def resume_reading(book_id: str):
    session = get_session(book_id)
    if not session:
        raise HTTPException(status_code=404, detail="Reading session not found.")

    current = session.resume()
    return {"status": "reading", "current": current}
