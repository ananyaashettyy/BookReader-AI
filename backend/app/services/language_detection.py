def detect_language(text):
    sample = (text or "").strip()

    if not sample:
        return {"language": "en", "confidence": 0.0}

    for char in sample:
        code_point = ord(char)
        if 0x0C80 <= code_point <= 0x0CFF:
            return {"language": "kn", "confidence": 0.95}
        if 0x0900 <= code_point <= 0x097F:
            return {"language": "hi", "confidence": 0.95}
        if 0x0C00 <= code_point <= 0x0C7F:
            return {"language": "te", "confidence": 0.95}
        if 0x0B80 <= code_point <= 0x0BFF:
            return {"language": "ta", "confidence": 0.95}
        if 0x0D00 <= code_point <= 0x0D7F:
            return {"language": "ml", "confidence": 0.95}
        if 0x3040 <= code_point <= 0x30FF:
            return {"language": "ja", "confidence": 0.95}
        if 0x4E00 <= code_point <= 0x9FFF:
            return {"language": "ja", "confidence": 0.85}

    return {"language": "en", "confidence": 0.8}
