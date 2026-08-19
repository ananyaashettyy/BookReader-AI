def search_book(queue, query, limit=5):
    query_words = [word.lower() for word in query.split() if len(word) > 2]
    results = []

    for index, item in enumerate(queue):
        text = item["text"].lower()
        score = sum(1 for word in query_words if word in text)

        if score > 0:
            results.append(
                {
                    "index": index,
                    "score": score,
                    "page": item["page"],
                    "part": item["part"],
                    "chapter": item["chapter"],
                    "text": item["text"],
                }
            )

    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:limit]

