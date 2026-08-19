import re


def clean_paragraph(text: str) -> str:
    """Clean extracted text before adding it to the reading queue."""
    text = text.replace("\x00", " ")
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def split_into_paragraphs(text: str):
    """Convert extracted page text into paragraphs."""
    raw_paragraphs = re.split(r"\n\s*\n", text)
    paragraphs = []

    for paragraph in raw_paragraphs:
        cleaned = clean_paragraph(paragraph)
        if len(cleaned) > 20:
            paragraphs.extend(split_long_paragraph(cleaned))

    return paragraphs


def detect_marker(text: str):
    normalized = text.lower().strip()

    if re.match(r"^part\s+", normalized):
        return "part"

    if re.match(r"^chapter\s+", normalized):
        return "chapter"

    return None


def split_long_paragraph(text, max_length=1000):
    if len(text) <= max_length:
        return [text]

    sentences = re.split(r"(?<=[.!?])\s+", text)
    chunks = []
    current = ""

    for sentence in sentences:
        if len(current) + len(sentence) > max_length:
            if current:
                chunks.append(current.strip())
            current = sentence
        else:
            current += " " + sentence

    if current:
        chunks.append(current.strip())

    return chunks


def create_reading_queue(pages):
    """Create a sequential reading queue from PDF pages."""
    queue = []
    paragraph_id = 0
    current_part = "Unknown Part"
    current_chapter = "Unknown Chapter"

    for page in pages:
        page_number = page["page_number"]
        paragraphs = split_into_paragraphs(page["text"])

        for paragraph in paragraphs:
            marker = detect_marker(paragraph)
            if marker == "part":
                current_part = paragraph[:100]
            elif marker == "chapter":
                current_chapter = paragraph[:100]

            queue.append(
                {
                    "paragraph_id": paragraph_id,
                    "page": page_number,
                    "part": current_part,
                    "chapter": current_chapter,
                    "text": paragraph,
                }
            )
            paragraph_id += 1

    return queue
