export async function loadBookmarks(bookId) {
  const response = await fetch(`http://127.0.0.1:8000/api/books/${bookId}/bookmarks`);

  if (!response.ok) {
    throw new Error("Failed to load bookmarks");
  }

  return response.json();
}

export async function addBookmark(bookId, payload) {
  const response = await fetch(`http://127.0.0.1:8000/api/books/${bookId}/bookmarks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Failed to save bookmark");
  }

  return response.json();
}
