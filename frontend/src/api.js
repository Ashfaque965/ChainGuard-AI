const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

export async function scanContract(contractName, contractSource) {
  const response = await fetch(`${BACKEND_URL}/api/scan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contractName, contractSource })
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || "Failed to scan contract");
  }

  return response.json();
}
