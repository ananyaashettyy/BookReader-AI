import os
import re
from typing import List


SYSTEM_PROMPT = """
You are BookReader, an AI assistant for an uploaded book.

Answer questions using the supplied book context.

Rules:
1. Do not invent information.
2. If the answer is not present in the supplied context, clearly say that you could not find it.
3. Respect spoiler protection.
4. Answer naturally and concisely.
5. If the user asks for a simple explanation, use simple English.
6. Do not reveal future events when spoiler protection is enabled.
"""

LANGUAGE_INSTRUCTIONS = {
    "en": "Answer in English.",
    "kn": "Answer in Kannada.",
    "hi": "Answer in Hindi.",
    "te": "Answer in Telugu.",
    "ta": "Answer in Tamil.",
    "ml": "Answer in Malayalam.",
    "ja": "Answer in Japanese.",
    "fr": "Answer in French.",
    "es": "Answer in Spanish.",
}


def _split_sentences(text: str) -> List[str]:
    sentences = re.split(r"(?<=[.!?])\s+", text or "")
    return [sentence.strip() for sentence in sentences if sentence.strip()]


def _extract_context_answer(context: str) -> str:
    sentences = _split_sentences(context)
    if not sentences:
        return ""

    selected = sentences[:3]
    return " ".join(selected)


async def generate_answer(
    question: str,
    context: str,
    conversation: list,
    language: str = "en",
    spoiler_protection: bool = True,
    simple_language: bool = False,
):
    _ = os.getenv("LLM_API_KEY")
    _ = os.getenv("LLM_MODEL", "placeholder")

    base_answer = _extract_context_answer(context)
    language_instruction = LANGUAGE_INSTRUCTIONS.get(language, LANGUAGE_INSTRUCTIONS["en"])

    if not base_answer:
        return {
            "answer": "I couldn't find that information in the part of the book you've read.",
        }

    answer = base_answer

    if simple_language:
        answer = f"In simple English: {base_answer}"

    if language != "en":
        answer = f"{language_instruction} {answer}"

    if conversation:
        answer = f"Based on our conversation and the book, {answer[0].lower() + answer[1:] if len(answer) > 1 else answer}"

    return {"answer": answer}
