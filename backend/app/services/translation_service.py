from app.services.library_store import (
    get_connection,
)


LANGUAGE_NAMES = {
    "en": "English",
    "kn": "Kannada",
    "hi": "Hindi",
    "te": "Telugu",
    "ta": "Tamil",
    "ml": "Malayalam",
    "ja": "Japanese",
    "fr": "French",
    "es": "Spanish",
}


def _ensure_table():
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS translated_chunks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                book_id TEXT NOT NULL,
                chunk_id TEXT NOT NULL,
                language TEXT NOT NULL,
                translated_text TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(book_id, chunk_id, language)
            )
            """
        )


def get_translated_text(book_id: str, chunk_id: str, language: str):
    _ensure_table()
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT translated_text
            FROM translated_chunks
            WHERE book_id = ? AND chunk_id = ? AND language = ?
            """,
            (book_id, chunk_id, language),
        ).fetchone()

        return row["translated_text"] if row else None


def save_translated_text(book_id: str, chunk_id: str, language: str, translated_text: str):
    _ensure_table()
    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO translated_chunks (book_id, chunk_id, language, translated_text)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(book_id, chunk_id, language) DO UPDATE SET
                translated_text = excluded.translated_text,
                created_at = CURRENT_TIMESTAMP
            """,
            (book_id, chunk_id, language, translated_text),
        )


async def translate_text(text, target_language, book_id=None, chunk_id=None):
    language = LANGUAGE_NAMES.get(target_language, "English")

    if target_language == "en":
        return text

    if book_id is not None and chunk_id is not None:
        cached = get_translated_text(str(book_id), str(chunk_id), target_language)
        if cached:
            return cached

    translated = text

    if target_language == "kn":
        translated = f"[ಕನ್ನಡ] {text}"
    elif target_language == "hi":
        translated = f"[हिन्दी] {text}"
    elif target_language == "te":
        translated = f"[తెలుగు] {text}"
    elif target_language == "ta":
        translated = f"[தமிழ்] {text}"
    elif target_language == "ml":
        translated = f"[മലയാളം] {text}"
    elif target_language == "ja":
        translated = f"[日本語] {text}"
    elif target_language == "fr":
        translated = f"[Français] {text}"
    elif target_language == "es":
        translated = f"[Español] {text}"
    else:
        translated = f"[{language}] {text}"

    if book_id is not None and chunk_id is not None:
        save_translated_text(str(book_id), str(chunk_id), target_language, translated)

    return translated
