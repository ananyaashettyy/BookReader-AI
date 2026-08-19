def create_chunks(paragraphs, chunk_size=5, overlap=1):
    chunks = []
    start = 0

    while start < len(paragraphs):
        end = min(start + chunk_size, len(paragraphs))
        selected = paragraphs[start:end]

        text = " ".join(item.get("text", "") for item in selected).strip()
        if text:
            chunks.append(
                {
                    "text": text,
                    "start_index": start,
                    "end_index": end - 1,
                    "page": selected[0].get("page"),
                    "chapter": selected[0].get("chapter"),
                    "part": selected[0].get("part"),
                }
            )

        step = chunk_size - overlap
        start += step if step > 0 else 1

    return chunks
