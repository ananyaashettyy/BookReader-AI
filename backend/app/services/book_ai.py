from typing import Dict, List


def get_readable_queue(queue: List[Dict], current_index: int):
    if current_index < 0:
        return queue

    return queue[: current_index + 1]


def build_context(queue: List[Dict], query: str, max_paragraphs: int = 8):
    query_words = {word.lower() for word in query.split() if len(word) > 2}
    matches = []

    for index, item in enumerate(queue):
        text = item.get("text", "")
        text_words = set(text.lower().split())
        score = len(query_words.intersection(text_words))

        if score > 0:
            matches.append(
                {
                    "index": index,
                    "score": score,
                    "text": text,
                    "page": item.get("page"),
                    "chapter": item.get("chapter"),
                    "part": item.get("part"),
                }
            )

    matches.sort(key=lambda item: item["score"], reverse=True)
    return matches[:max_paragraphs]


def build_ai_context(matches):
    context = []

    for item in matches:
        context.append(
            f"""
Page: {item['page']}
Part: {item['part']}
Chapter: {item['chapter']}

{item['text']}
"""
        )

    return "\n".join(context)
