import re


def clean_text(text):
    return re.sub(r"\s+", " ", text).strip()


def get_part_text(queue, current_index):
    if not queue:
        return ""

    current_part = queue[current_index].get("part", "")
    paragraphs = []

    for item in queue:
        if item.get("part") == current_part:
            paragraphs.append(item.get("text", ""))

    return clean_text(" ".join(paragraphs))


def get_chapter_text(queue, current_index):
    if not queue:
        return ""

    current_chapter = queue[current_index].get("chapter", "")
    paragraphs = []

    for item in queue:
        if item.get("chapter") == current_chapter:
            paragraphs.append(item.get("text", ""))

    return clean_text(" ".join(paragraphs))


def create_basic_summary(text):
    sentences = re.split(r"(?<=[.!?])\s+", text)
    sentences = [sentence.strip() for sentence in sentences if sentence.strip()]

    if not sentences:
        return "There is not enough content to summarize."

    selected = sentences[:5]
    return " ".join(selected)

