import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
DB_PATH = BASE_DIR / "bookreader.db"


def get_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_connection() as connection:
        connection.execute("PRAGMA foreign_keys = ON")
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS books (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                file_name TEXT,
                pdf_path TEXT,
                content_hash TEXT,
                cover_image_path TEXT,
                cover_page_number INTEGER,
                total_pages INTEGER DEFAULT 0,
                total_paragraphs INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS reading_progress (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                book_id TEXT NOT NULL UNIQUE,
                current_index INTEGER DEFAULT 0,
                current_page INTEGER DEFAULT 1,
                current_part TEXT,
                current_chapter TEXT,
                current_sentence_index INTEGER DEFAULT 0,
                progress_percentage REAL DEFAULT 0,
                reading_speed REAL DEFAULT 1.00,
                voice_name TEXT,
                reading_language TEXT DEFAULT 'en',
                last_read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS reading_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                book_id TEXT NOT NULL,
                paragraph_index INTEGER,
                page_number INTEGER,
                chapter_name TEXT,
                part_name TEXT,
                started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS bookmarks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                book_id TEXT NOT NULL,
                paragraph_index INTEGER NOT NULL,
                page_number INTEGER NOT NULL,
                sentence_index INTEGER DEFAULT 0,
                part_name TEXT,
                chapter_name TEXT,
                note TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
            )
            """
        )

        existing_progress_columns = {
            row["name"]
            for row in connection.execute("PRAGMA table_info(reading_progress)").fetchall()
        }
        if "reading_language" not in existing_progress_columns:
            connection.execute(
                "ALTER TABLE reading_progress ADD COLUMN reading_language TEXT DEFAULT 'en'"
            )
        if "current_sentence_index" not in existing_progress_columns:
            connection.execute(
                "ALTER TABLE reading_progress ADD COLUMN current_sentence_index INTEGER DEFAULT 0"
            )

        existing_bookmark_columns = {
            row["name"]
            for row in connection.execute("PRAGMA table_info(bookmarks)").fetchall()
        }
        if "sentence_index" not in existing_bookmark_columns:
            connection.execute(
                "ALTER TABLE bookmarks ADD COLUMN sentence_index INTEGER DEFAULT 0"
            )

        existing_book_columns = {
            row["name"]
            for row in connection.execute("PRAGMA table_info(books)").fetchall()
        }
        if "cover_image_path" not in existing_book_columns:
            connection.execute("ALTER TABLE books ADD COLUMN cover_image_path TEXT")
        if "cover_page_number" not in existing_book_columns:
            connection.execute("ALTER TABLE books ADD COLUMN cover_page_number INTEGER")
        if "content_hash" not in existing_book_columns:
            connection.execute("ALTER TABLE books ADD COLUMN content_hash TEXT")


def save_book(
    book_id,
    title,
    file_name,
    pdf_path,
    total_pages,
    total_paragraphs,
    cover_image_path=None,
    cover_page_number=None,
    content_hash=None,
):
    with get_connection() as connection:
        connection.execute("PRAGMA foreign_keys = ON")
        connection.execute(
            """
            INSERT INTO books (
                id,
                title,
                file_name,
                pdf_path,
                content_hash,
                cover_image_path,
                cover_page_number,
                total_pages,
                total_paragraphs
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                title = excluded.title,
                file_name = excluded.file_name,
                pdf_path = excluded.pdf_path,
                content_hash = excluded.content_hash,
                cover_image_path = excluded.cover_image_path,
                cover_page_number = excluded.cover_page_number,
                total_pages = excluded.total_pages,
                total_paragraphs = excluded.total_paragraphs,
                updated_at = CURRENT_TIMESTAMP
            """,
            (
                book_id,
                title,
                file_name,
                str(pdf_path),
                content_hash,
                cover_image_path,
                cover_page_number,
                total_pages,
                total_paragraphs,
            ),
        )


def find_book_by_content_hash(content_hash):
    if not content_hash:
        return None

    with get_connection() as connection:
        row = connection.execute(
            "SELECT id FROM books WHERE content_hash = ? LIMIT 1", (content_hash,)
        ).fetchone()
    return get_book(row["id"]) if row else None


def save_book_details(book_id, title, content_hash):
    with get_connection() as connection:
        connection.execute(
            """
            UPDATE books
            SET title = ?, content_hash = COALESCE(content_hash, ?), updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (title, content_hash, book_id),
        )


def delete_book(book_id):
    """Delete a book and all reading records associated with it."""
    with get_connection() as connection:
        connection.execute("PRAGMA foreign_keys = ON")
        connection.execute("DELETE FROM reading_history WHERE book_id = ?", (book_id,))
        connection.execute("DELETE FROM books WHERE id = ?", (book_id,))


def get_books_with_content_hash(content_hash):
    if not content_hash:
        return []
    with get_connection() as connection:
        rows = connection.execute("SELECT id FROM books WHERE content_hash = ?", (content_hash,)).fetchall()
    return [get_book(row["id"]) for row in rows]


def get_book(book_id):
    with get_connection() as connection:
        connection.execute("PRAGMA foreign_keys = ON")
        book = connection.execute(
            "SELECT * FROM books WHERE id = ?",
            (book_id,),
        ).fetchone()

        if not book:
            return None

        progress = connection.execute(
            "SELECT * FROM reading_progress WHERE book_id = ?",
            (book_id,),
        ).fetchone()

        return {
            "id": book["id"],
            "title": book["title"],
            "file_name": book["file_name"],
            "pdf_path": book["pdf_path"],
            "content_hash": book["content_hash"],
            "cover_image_path": book["cover_image_path"],
            "cover_page_number": book["cover_page_number"],
            "total_pages": book["total_pages"],
            "total_paragraphs": book["total_paragraphs"],
            "created_at": book["created_at"],
            "updated_at": book["updated_at"],
            "progress": dict(progress) if progress else None,
        }


def save_book_cover(book_id, cover_image_path, cover_page_number):
    """Store a cover discovered after the original upload completed."""
    with get_connection() as connection:
        connection.execute(
            """
            UPDATE books
            SET cover_image_path = ?, cover_page_number = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (cover_image_path, cover_page_number, book_id),
        )


def list_books():
    with get_connection() as connection:
        connection.execute("PRAGMA foreign_keys = ON")
        rows = connection.execute(
            """
            SELECT
                b.id,
                b.title,
                b.file_name,
                b.pdf_path,
                b.content_hash,
                b.total_pages,
                b.total_paragraphs,
                b.cover_image_path,
                b.cover_page_number,
                b.created_at,
                b.updated_at,
                COALESCE(p.current_index, 0) AS current_index,
                COALESCE(p.current_page, 1) AS current_page,
                p.current_part,
                p.current_chapter,
                COALESCE(p.progress_percentage, 0) AS progress_percentage,
                COALESCE(p.reading_speed, 1.0) AS reading_speed,
                p.voice_name,
                COALESCE(p.reading_language, 'en') AS reading_language,
                p.last_read_at
            FROM books b
            LEFT JOIN reading_progress p ON p.book_id = b.id
            ORDER BY b.updated_at DESC
            """
        ).fetchall()

        books = []
        for row in rows:
            item = dict(row)
            item["pdf_url"] = f"/uploads/{item['id']}.pdf"
            books.append(item)
        return books


def get_progress(book_id):
    with get_connection() as connection:
        connection.execute("PRAGMA foreign_keys = ON")
        progress = connection.execute(
            "SELECT * FROM reading_progress WHERE book_id = ?",
            (book_id,),
        ).fetchone()

        if not progress:
            return {
                "book_id": book_id,
                "current_index": 0,
                "current_page": 1,
                "current_part": None,
                "current_chapter": None,
                "current_sentence_index": 0,
                "progress_percentage": 0,
                "reading_speed": 1.0,
                "voice_name": None,
                "reading_language": "en",
            }

        return dict(progress)


def save_progress(
    book_id,
    current_index,
    current_page,
    current_part,
    current_chapter,
    current_sentence_index,
    progress_percentage,
    reading_speed,
    voice_name,
    reading_language="en",
):
    with get_connection() as connection:
        connection.execute("PRAGMA foreign_keys = ON")
        connection.execute(
            """
            INSERT INTO reading_progress (
                book_id,
                current_index,
                current_page,
                current_part,
                current_chapter,
                current_sentence_index,
                progress_percentage,
                reading_speed,
                voice_name,
                reading_language,
                last_read_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(book_id) DO UPDATE SET
                current_index = excluded.current_index,
                current_page = excluded.current_page,
                current_part = excluded.current_part,
                current_chapter = excluded.current_chapter,
                current_sentence_index = excluded.current_sentence_index,
                progress_percentage = excluded.progress_percentage,
                reading_speed = excluded.reading_speed,
                voice_name = excluded.voice_name,
                reading_language = excluded.reading_language,
                last_read_at = CURRENT_TIMESTAMP
            """,
            (
                book_id,
                current_index,
                current_page,
                current_part,
                current_chapter,
                current_sentence_index,
                progress_percentage,
                reading_speed,
                voice_name,
                reading_language,
            ),
        )
        connection.execute(
            """
            INSERT INTO reading_history (
                book_id,
                paragraph_index,
                page_number,
                chapter_name,
                part_name
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (book_id, current_index, current_page, current_chapter, current_part),
        )


def save_bookmark(
    book_id,
    paragraph_index,
    page_number,
    part_name,
    chapter_name,
    note="",
    sentence_index=0,
):
    with get_connection() as connection:
        connection.execute("PRAGMA foreign_keys = ON")
        connection.execute(
            """
            INSERT INTO bookmarks (
                book_id,
                paragraph_index,
                page_number,
                sentence_index,
                part_name,
                chapter_name,
                note
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (book_id, paragraph_index, page_number, sentence_index, part_name, chapter_name, note),
        )


def list_bookmarks(book_id):
    with get_connection() as connection:
        connection.execute("PRAGMA foreign_keys = ON")
        rows = connection.execute(
            """
            SELECT
                id,
                book_id,
                paragraph_index,
                page_number,
                sentence_index,
                part_name,
                chapter_name,
                note,
                created_at
            FROM bookmarks
            WHERE book_id = ?
            ORDER BY created_at DESC, id DESC
            """,
            (book_id,),
        ).fetchall()

        return [dict(row) for row in rows]
