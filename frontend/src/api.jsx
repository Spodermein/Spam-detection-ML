const API_URL = "http://127.0.0.1:8000";

export async function predictSpam(text) {
  const response = await fetch(`${API_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    throw new Error("Prediction failed");
  }

  return response.json();
}
