const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

export async function getScenario() {
  let response

  try {
    response = await fetch(`${API_BASE_URL}/api/scenario`)
  } catch {
    throw new Error(
      'Cannot connect to the HeatWindow backend. Check that the backend is running on port 8000.',
    )
  }

  if (!response.ok) {
    throw new Error(
      `Backend request failed: ${response.status} ${response.statusText}`,
    )
  }

  return response.json()
}