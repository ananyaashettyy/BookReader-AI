export async function getSummary(queue, currentIndex, type = "part", language = "en") {
  const response = await fetch("http://127.0.0.1:8000/api/books/summary", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      queue,
      current_index: currentIndex,
      type,
      language,
    }),
  });

  if (!response.ok) {
    throw new Error("Summary generation failed");
  }

  return response.json();
}
