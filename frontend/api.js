export const DEFAULT_API_BASE_URL = "http://localhost:3000";

export function getApiBaseUrl() {
  const saved = window.localStorage.getItem("inventory-api-base-url");
  return saved || DEFAULT_API_BASE_URL;
}

export function setApiBaseUrl(value) {
  window.localStorage.setItem("inventory-api-base-url", value);
}

async function request(path, options = {}) {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof payload === "object" && payload?.error
      ? payload.error
      : `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.payload = payload;
    throw error;
  }

  return payload;
}

export function createResource(body) {
  return request("/resources", {
    method: "POST",
    body: JSON.stringify(body)
  });
}

export function getResource(resourceId) {
  return request(`/resources/${resourceId}`);
}

export function createReservation(resourceId, body) {
  return request(`/resources/${resourceId}/reservations`, {
    method: "POST",
    body: JSON.stringify(body)
  });
}

export function listReservations(resourceId) {
  return request(`/resources/${resourceId}/reservations`);
}

export function updateReservation(resourceId, reservationId, body) {
  return request(`/resources/${resourceId}/reservations/${reservationId}`, {
    method: "PUT",
    body: JSON.stringify(body)
  });
}
