from dataclasses import dataclass


@dataclass
class ReadingProgress:
    book_id: str
    current_index: int = 0
    current_page: int = 1
    current_part: str | None = None
    current_chapter: str | None = None
    progress_percentage: float = 0.0
    reading_speed: float = 1.0
    voice_name: str | None = None

