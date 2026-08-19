from dataclasses import dataclass


@dataclass
class Book:
    id: str
    title: str
    file_name: str | None = None
    total_pages: int = 0
    total_paragraphs: int = 0

