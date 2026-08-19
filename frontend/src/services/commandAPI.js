export async function interpretCommand(command) {
  const response = await fetch("http://127.0.0.1:8000/api/books/interpret-command", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ command }),
  });

  if (!response.ok) {
    throw new Error("Command interpretation failed");
  }

  return response.json();
}
