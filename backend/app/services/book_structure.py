import re


def clean_text(text: str) -> str:
    """Clean extracted PDF text."""
    text = text.replace("\x00", " ")
    text = re.sub(r"\r\n?", "\n", text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def detect_section_type(title: str) -> str:
    title_lower = title.lower().strip()

    introduction_words = [
        "introduction",
        "preface",
        "foreword",
        "prologue",
        "acknowledgments",
        "acknowledgements",
    ]

    for word in introduction_words:
        if title_lower.startswith(word):
            return "introduction"

    part_patterns = [
        r"^part\s+[\divxlcdm]+",
        r"^part\s+(one|two|three|four|five|six|seven|eight|nine|ten)",
        r"^book\s+[\divxlcdm]+",
        r"^book\s+(one|two|three|four|five|six|seven|eight|nine|ten)",
    ]
    for pattern in part_patterns:
        if re.match(pattern, title_lower):
            return "part"

    chapter_patterns = [
        r"^chapter\s+[\divxlcdm]+",
        r"^chapter\s+(one|two|three|four|five|six|seven|eight|nine|ten)",
    ]
    for pattern in chapter_patterns:
        if re.match(pattern, title_lower):
            return "chapter"

    return "section"


def detect_structure(pages):
    sections = []
    current_part = None

    for page in pages:
        page_number = page["page_number"]
        text = clean_text(page["text"])

        lines = [line.strip() for line in text.split("\n") if line.strip()]
        for line in lines:
            section_type = detect_section_type(line)

            if section_type == "introduction":
                sections.append(
                    {
                        "type": "introduction",
                        "title": line,
                        "page": page_number,
                    }
                )
            elif section_type == "part":
                current_part = {
                    "type": "part",
                    "title": line,
                    "page": page_number,
                    "chapters": [],
                }
                sections.append(current_part)
            elif section_type == "chapter":
                chapter = {
                    "type": "chapter",
                    "title": line,
                    "page": page_number,
                }
                if current_part:
                    current_part["chapters"].append(chapter)
                else:
                    sections.append(chapter)

    return sections
