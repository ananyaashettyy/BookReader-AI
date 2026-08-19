from collections import Counter
import math
import re

try:
    from sentence_transformers import SentenceTransformer  # type: ignore
except Exception:  # pragma: no cover
    SentenceTransformer = None


_MODEL = None
_TOKEN_PATTERN = re.compile(r"[a-z0-9']+")
_SYNONYMS = {
    "departed": "leave",
    "depart": "leave",
    "departing": "leave",
    "left": "leave",
    "leaving": "leave",
    "home": "house",
    "house": "home",
    "frightened": "scared",
    "frighten": "scared",
    "scary": "scared",
    "protagonist": "character",
    "hero": "character",
    "villain": "enemy",
    "message": "letter",
    "urgent": "important",
    "simple": "easy",
    "simply": "easy",
    "explain": "explain",
}


def _load_model():
    global _MODEL
    if _MODEL is not None:
        return _MODEL

    if SentenceTransformer is None:
        _MODEL = False
        return _MODEL

    try:
        _MODEL = SentenceTransformer("all-MiniLM-L6-v2")
    except Exception:
        _MODEL = False

    return _MODEL


def _tokenize(text: str):
    tokens = _TOKEN_PATTERN.findall((text or "").lower())
    normalized = []

    for token in tokens:
        normalized.append(token)
        synonym = _SYNONYMS.get(token)
        if synonym and synonym != token:
            normalized.append(synonym)

    return normalized


def create_embedding(text: str):
    model = _load_model()
    if model:
        return model.encode(text, normalize_embeddings=True).tolist()

    tokens = _tokenize(text)
    counts = Counter(tokens)
    total = sum(counts.values()) or 1
    return {token: count / total for token, count in counts.items()}


def cosine_similarity(left, right) -> float:
    if isinstance(left, list) and isinstance(right, list):
        length = min(len(left), len(right))
        if length == 0:
            return 0.0

        dot_product = sum(left[i] * right[i] for i in range(length))
        left_norm = math.sqrt(sum(value * value for value in left))
        right_norm = math.sqrt(sum(value * value for value in right))
        if not left_norm or not right_norm:
            return 0.0
        return dot_product / (left_norm * right_norm)

    if isinstance(left, dict) and isinstance(right, dict):
        if not left or not right:
            return 0.0

        dot_product = 0.0
        for token, weight in left.items():
            dot_product += weight * right.get(token, 0.0)

        left_norm = math.sqrt(sum(value * value for value in left.values()))
        right_norm = math.sqrt(sum(value * value for value in right.values()))
        if not left_norm or not right_norm:
            return 0.0
        return dot_product / (left_norm * right_norm)

    return 0.0
