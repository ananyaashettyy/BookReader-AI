import json
from pathlib import Path

from app.services.embeddings import create_embedding, cosine_similarity


BACKEND_ROOT = Path(__file__).resolve().parents[2]
VECTOR_DIR = BACKEND_ROOT / "data" / "vectors"


def _vector_path(book_id: str) -> Path:
    return VECTOR_DIR / f"{book_id}.json"


def create_vector_store(book_id, chunks):
    VECTOR_DIR.mkdir(parents=True, exist_ok=True)

    indexed_chunks = []
    for chunk in chunks:
        indexed_chunk = dict(chunk)
        indexed_chunk["embedding"] = create_embedding(chunk["text"])
        indexed_chunks.append(indexed_chunk)

    with _vector_path(book_id).open("w", encoding="utf-8") as file:
        json.dump(indexed_chunks, file, ensure_ascii=False)

    return len(indexed_chunks)


def load_vector_store(book_id):
    path = _vector_path(book_id)
    if not path.exists():
        return []

    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


def search_vectors(book_id, query, top_k=5, readable_index=None):
    chunks = load_vector_store(book_id)
    if not chunks:
        return []

    query_embedding = create_embedding(query)
    results = []

    for chunk in chunks:
        if readable_index is not None and chunk.get("end_index", -1) > readable_index:
            continue

        score = cosine_similarity(chunk.get("embedding", {}), query_embedding)
        if score <= 0:
            continue

        result = dict(chunk)
        result["score"] = float(score)
        results.append(result)

    results.sort(key=lambda item: item["score"], reverse=True)
    return results[:top_k]
