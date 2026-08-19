import re


def normalize(text):
    return text.lower().strip()


def find_part(queue, part_number):
    pattern = rf"part\s+{part_number}\b"
    for index, item in enumerate(queue):
        if re.search(pattern, normalize(item["part"])):
            return index
    return None


def find_chapter(queue, chapter_number):
    pattern = rf"chapter\s+{chapter_number}\b"
    for index, item in enumerate(queue):
        if re.search(pattern, normalize(item["chapter"])):
            return index
    return None


def skip_introduction(queue):
    introduction_words = [
        "introduction",
        "preface",
        "foreword",
        "prologue",
        "acknowledgement",
        "acknowledgments",
    ]

    for index, item in enumerate(queue):
        text = normalize(item["text"])
        if any(word in text[:150] for word in introduction_words):
            continue

        if item["part"] != "Unknown Part":
            return index

    return 0


def next_chapter(queue, current_index):
    if not queue or current_index >= len(queue):
        return None

    current_chapter = queue[current_index]["chapter"]

    for index in range(current_index + 1, len(queue)):
        if queue[index]["chapter"] != current_chapter:
            return index

    return None
