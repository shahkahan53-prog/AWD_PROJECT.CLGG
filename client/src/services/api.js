// Set REACT_APP_BACKEND_URL to the deployed API origin for production builds.
export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5002';
const API_BASE_URL = `${BACKEND_URL}/api/explain`;

// Fetch all saved explanations from the backend
export async function fetchExplanations() {
  const response = await fetch(API_BASE_URL);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to fetch explanations from server.');
  }
  return await response.json();
}

// Send a code snippet to be explained by Gemini AI
export async function generateExplanation(codeData) {
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(codeData)
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Failed to generate code explanation.');
  }

  return data;
}

// Delete an explanation by its MongoDB ID
export async function removeExplanation(id) {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'DELETE'
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete explanation.');
  }

  return data;
}
