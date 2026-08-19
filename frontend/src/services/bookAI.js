export async function indexBook(bookId, queue) {
  const response = await fetch("http://127.0.0.1:8000/api/books/index", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      book_id: bookId,
      queue,
    }),
  });

  if (!response.ok) {
    throw new Error("Book indexing failed");
  }

  return response.json();
}

export async function semanticSearch(bookId, question, currentIndex = 0, spoilerProtection = true) {
  const response = await fetch("http://127.0.0.1:8000/api/books/semantic-search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      book_id: bookId,
      question,
      current_index: currentIndex,
      spoiler_protection: spoilerProtection,
    }),
  });

  if (!response.ok) {
    throw new Error("Semantic search failed");
  }

  return response.json();
}

export async function askBookQuestion(
  queue,
  question,
  currentContext = {},
  conversation = [],
  spoilerProtection = true,
  bookId = ""
) {
  const response = await fetch("http://127.0.0.1:8000/api/books/ask", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      queue,
      question,
      currentContext,
      conversation,
      spoilerProtection,
      book_id: bookId,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to process book question");
  }

  return response.json();
}

export async function askBookAI({
  bookId,
  question,
  currentIndex = 0,
  conversation = [],
  spoilerProtection = true,
  simpleLanguage = false,
  language = "en",
}) {
  const response = await fetch("http://127.0.0.1:8000/api/books/ask-ai", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      book_id: bookId,
      question,
      current_index: currentIndex,
      conversation,
      spoiler_protection: spoilerProtection,
      simple_language: simpleLanguage,
      language,
    }),
  });

  if (!response.ok) {
    throw new Error("AI request failed");
  }

  return response.json();
}
