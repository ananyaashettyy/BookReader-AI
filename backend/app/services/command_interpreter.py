import re


def normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower().strip())


def extract_number(text: str):
    match = re.search(r"\b(\d+)\b", text)
    if match:
        return int(match.group(1))

    numbers = {
        "one": 1,
        "two": 2,
        "three": 3,
        "four": 4,
        "five": 5,
        "six": 6,
        "seven": 7,
        "eight": 8,
        "nine": 9,
        "ten": 10,
    }

    for word, number in numbers.items():
        if re.search(rf"\b{word}\b", text):
            return number

    return None


def interpret_command(text: str):
    command = normalize(text)
    command = re.sub(r"^(hey|okay|ok|please)?\s*book\s*reader[\s,:-]*", "", command)
    command = re.sub(r"^(hey|okay|ok)[\s,:-]+", "", command)

    language_switches = [
        (r"switch to hindi|hindi mein|हिंदी", "hi"),
        (r"switch to kannada|kannada mein|ಕನ್ನಡ", "kn"),
        (r"switch to tamil|tamil mein|தமிழ்", "ta"),
        (r"switch to telugu|telugu mein|తెలుగు", "te"),
        (r"switch to malayalam|malayalam mein|മലയാളം", "ml"),
        (r"switch to spanish|español|spanish", "es"),
        (r"switch to french|français|french", "fr"),
        (r"switch to japanese|japanese|日本語", "ja"),
        (r"switch to english|english", "en"),
    ]

    if (
        "continue where i stopped" in command
        or "continue from where i stopped" in command
        or "continue reading" in command
        or "resume reading" in command
        or "resume where i was" in command
        or "padhna jari rakho" in command
        or "ಓದುವುದನ್ನು ಮುಂದುವರಿಸಿ" in command
        or command == "resume"
    ):
        return {"intent": "RESUME_FROM_SAVED_POSITION", "confidence": 0.98}

    if (
        "skip the introduction" in command
        or "skip introduction" in command
        or "skip the preface" in command
        or "skip preface" in command
        or "skip the beginning" in command
        or "start the actual story" in command
        or "start the story" in command
        or "don't read the introduction" in command
        or "don't read the preface" in command
        or "skip the beginning" in command
    ):
        return {"intent": "SKIP_INTRODUCTION", "confidence": 0.98}

    if "part" in command:
        number = extract_number(command)
        if number:
            return {
                "intent": "NAVIGATE_PART",
                "part_number": number,
                "confidence": 0.95,
            }

    if "chapter" in command:
        number = extract_number(command)
        if number:
            return {
                "intent": "NAVIGATE_CHAPTER",
                "chapter_number": number,
                "confidence": 0.95,
            }

    if (
        "next part" in command
        or "move to the next part" in command
        or "continue to the next part" in command
        or "take me to the next part" in command
        or "go to the next part" in command
    ):
        return {"intent": "NEXT_PART", "confidence": 0.95}

    if "next page" in command or "turn the page" in command or "page forward" in command:
        return {"intent": "NEXT_PAGE", "confidence": 0.95}

    if (
        "next chapter" in command
        or "move to the next chapter" in command
        or "continue to the next chapter" in command
        or "take me to the next chapter" in command
        or "go to the next chapter" in command
    ):
        return {"intent": "NEXT_CHAPTER", "confidence": 0.95}

    if (
        ("what happened" in command and "previous chapter" in command)
        or ("what happened" in command and "last chapter" in command)
        or ("what happened" in command and "before that" in command)
    ):
        return {"intent": "PREVIOUS_CHAPTER_SUMMARY", "confidence": 0.96}

    if "previous chapter" in command or "go back a chapter" in command:
        return {"intent": "PREVIOUS_CHAPTER", "confidence": 0.95}

    if "previous page" in command or "page back" in command:
        return {"intent": "PREVIOUS_PAGE", "confidence": 0.95}

    if "pause" in command or "stop reading" in command or "rok do" in command or "ನಿಲ್ಲಿಸಿ" in command:
        return {"intent": "PAUSE", "confidence": 0.99}

    if (
        "give me a summary" in command
        or "summarize this" in command
        or "summarize this part" in command
        or command == "summary"
        or "saaransh" in command
        or "ಸಾರಾಂಶ" in command
    ):
        return {"intent": "SUMMARIZE_PART", "confidence": 0.97}

    if "summarize this chapter" in command or "summarize the chapter" in command or "chapter summary" in command:
        return {"intent": "SUMMARIZE_CHAPTER", "confidence": 0.97}

    if "slow down" in command or "read slower" in command:
        return {"intent": "SLOW_DOWN", "confidence": 0.99}

    if "speed up" in command or "read faster" in command:
        return {"intent": "SPEED_UP", "confidence": 0.99}

    if (
        "repeat that" in command
        or "repeat" in command
        or "say that again" in command
        or "read that again" in command
    ):
        return {"intent": "REPEAT", "confidence": 0.99}

    if "continue reading" in command or "continue from here" in command:
        return {"intent": "CONTINUE_READING", "confidence": 0.98}

    if "start from here" in command or "start reading from here" in command:
        return {"intent": "START_FROM_HERE", "confidence": 0.98}

    if "read this page" in command:
        return {"intent": "READ_PAGE", "confidence": 0.98}

    if "skip this paragraph" in command:
        return {"intent": "SKIP_PARAGRAPH", "confidence": 0.98}

    if "repeat that" in command or "repeat this sentence" in command:
        return {"intent": "REPEAT_SENTENCE", "confidence": 0.98}

    go_to_page = re.search(r"go to page (\d+)", command)
    if go_to_page:
        return {"intent": "GO_TO_PAGE", "page": int(go_to_page.group(1)), "confidence": 0.99}

    if "what happened" in command and "previous chapter" not in command and "last chapter" not in command:
        return {"intent": "SUMMARIZE_CURRENT", "confidence": 0.97}

    if "explain this in simple english" in command or "explain this simply" in command or "explain simply" in command:
        return {"intent": "EXPLAIN_CURRENT", "style": "simple", "confidence": 0.97}

    if (
        "american accent" in command
        or "us accent" in command
        or "u.s. accent" in command
        or "english accent" in command
    ):
        return {"intent": "CHANGE_VOICE", "voice_preference": "american", "confidence": 0.96}

    if "british accent" in command or "uk accent" in command:
        return {"intent": "CHANGE_VOICE", "voice_preference": "british", "confidence": 0.96}

    for pattern, language in language_switches:
        if re.search(pattern, command):
            return {"intent": "CHANGE_LANGUAGE", "language": language, "confidence": 0.97}

    if "go back a few paragraphs" in command or "go back several paragraphs" in command:
        return {"intent": "PREVIOUS_PARAGRAPHS", "count": 3, "confidence": 0.95}

    paragraph_back = re.search(r"go back (\d+) paragraphs?", command)
    if paragraph_back:
        return {
            "intent": "PREVIOUS_PARAGRAPHS",
            "count": int(paragraph_back.group(1)),
            "confidence": 0.96,
        }

    paragraph_forward = re.search(r"(go|move|take me) forward (\d+) paragraphs?", command)
    if paragraph_forward:
        return {
            "intent": "NEXT_PARAGRAPHS",
            "count": int(paragraph_forward.group(2)),
            "confidence": 0.96,
        }

    question_patterns = [
        "who is",
        "who are",
        "what happened",
        "why did",
        "why does",
        "why is",
        "how did",
        "how does",
        "where did",
        "what is",
        "what are",
        "explain",
        "tell me about",
        "describe",
        "kaun hai",
        "kya hai",
        "kyun",
        "kaise",
        "batao",
        "ಯಾರು",
        "ಏನು",
        "ಯಾಕೆ",
        "ಹೇಗೆ",
        "ಹೇಳಿ",
    ]

    if any(pattern in command for pattern in question_patterns):
        return {"intent": "ASK_BOOK", "question": command, "confidence": 0.9}

    if (
        "bookmark this" in command
        or "save this page" in command
        or "mark this" in command
        or command == "bookmark"
        or "ಇದನ್ನು ಬುಕ್‌ಮಾರ್ಕ್ ಮಾಡಿ" in command
        or "yahan bookmark karo" in command
    ):
        return {"intent": "ADD_BOOKMARK", "confidence": 0.98}

    note_match = re.search(r"(add a note here|add a note|note that|note)\s*[:\-]?\s*(.+)", command)
    if note_match:
        return {
            "intent": "ADD_BOOKMARK",
            "note": note_match.group(2).strip(),
            "confidence": 0.98,
        }

    return {"intent": "UNKNOWN", "original_text": text, "confidence": 0.0}
