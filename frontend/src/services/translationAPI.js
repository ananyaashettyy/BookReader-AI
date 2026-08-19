export async function translateText({ text, targetLanguage = "en", bookId = "", chunkId = "" }) {
  const response = await fetch("http://127.0.0.1:8000/api/books/translate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      target_language: targetLanguage,
      book_id: bookId,
      chunk_id: chunkId,
    }),
  });

  if (!response.ok) {
    throw new Error("Translation failed");
  }

  return response.json();
}

