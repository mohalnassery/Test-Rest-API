import {
  DEFAULT_API_BASE_URL,
  createReservation,
  getApiBaseUrl,
  getResource,
  listReservations,
  setApiBaseUrl,
  updateReservation
} from "./api.js";

const apiConfigForm = document.querySelector("#api-config-form");
const apiBaseUrlInput = document.querySelector("#apiBaseUrl");
const apiConfigMessage = document.querySelector("#api-config-message");
const resetApiConfigButton = document.querySelector("#reset-api-config");

const resourceForm = document.querySelector("#resource-form");
const resourceInput = document.querySelector("#resourceId");
const refreshResourceButton = document.querySelector("#refresh-resource");
const resourceMessage = document.querySelector("#resource-message");
const resourcePanel = document.querySelector("#resource-panel");

const reservationForm = document.querySelector("#reservation-form");
const reservationMessage = document.querySelector("#reservation-message");

const listForm = document.querySelector("#list-form");
const listMessage = document.querySelector("#list-message");
const reservationsTableBody = document.querySelector("#reservations-table-body");

const updateForm = document.querySelector("#update-form");
const updateMessage = document.querySelector("#update-message");

let currentResourceId = "";

function setMessage(element, type, text) {
  element.textContent = text;
  element.className = text ? `message ${type}` : "message";
}

function formatDate(value) {
  if (!value) return "N/A";
  return new Date(value).toLocaleString();
}

function renderResource(resource) {
  if (!resource) {
    resourcePanel.innerHTML = '<div class="empty-state">No resource loaded yet.</div>';
    return;
  }

  resourcePanel.innerHTML = `
    <div class="result-row">
      <span class="result-label">Name</span>
      <strong class="result-title">${resource.name}</strong>
    </div>
    <div class="stat-grid">
      <article class="stat-card">
        <strong class="stat-value">${resource.id}</strong>
        <span class="stat-label">Resource ID</span>
      </article>
      <article class="stat-card">
        <strong class="stat-value">${resource.total_capacity}</strong>
        <span class="stat-label">Total capacity</span>
      </article>
      <article class="stat-card">
        <strong class="stat-value">${resource.available_capacity}</strong>
        <span class="stat-label">Available capacity</span>
      </article>
    </div>
    <div class="result-row">
      <span class="result-label">Created at</span>
      <span>${formatDate(resource.created_at)}</span>
    </div>
  `;
}

function renderReservations(reservations) {
  if (!reservations.length) {
    reservationsTableBody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-state">No active reservations found for this resource.</td>
      </tr>
    `;
    return;
  }

  reservationsTableBody.innerHTML = reservations
    .map((reservation) => `
      <tr>
        <td>${reservation.id}</td>
        <td>${reservation.reserver_name}</td>
        <td>${reservation.quantity}</td>
        <td>${reservation.status}</td>
      </tr>
    `)
    .join("");
}

async function loadResource(resourceId, { silent = false } = {}) {
  if (!resourceId) {
    if (!silent) setMessage(resourceMessage, "error", "Enter a resource ID first.");
    return;
  }

  try {
    const resource = await getResource(Number(resourceId));
    currentResourceId = String(resource.id);
    resourceInput.value = currentResourceId;
    document.querySelector("#reservationResourceId").value = currentResourceId;
    document.querySelector("#listResourceId").value = currentResourceId;
    document.querySelector("#updateResourceId").value = currentResourceId;
    renderResource(resource);
    if (!silent) setMessage(resourceMessage, "success", "Resource loaded successfully.");
  } catch (error) {
    renderResource(null);
    setMessage(resourceMessage, "error", error.message);
  }
}

async function loadReservations(resourceId, { silent = false } = {}) {
  if (!resourceId) {
    if (!silent) setMessage(listMessage, "error", "Enter a resource ID to list reservations.");
    return;
  }

  try {
    const reservations = await listReservations(Number(resourceId));
    renderReservations(reservations);
    if (!silent) setMessage(listMessage, "success", `Loaded ${reservations.length} reservation(s).`);
  } catch (error) {
    renderReservations([]);
    setMessage(listMessage, "error", error.message);
  }
}

apiBaseUrlInput.value = getApiBaseUrl();

apiConfigForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = apiBaseUrlInput.value.trim() || DEFAULT_API_BASE_URL;
  setApiBaseUrl(value);
  setMessage(apiConfigMessage, "success", `API base URL saved as ${value}`);
});

resetApiConfigButton.addEventListener("click", () => {
  apiBaseUrlInput.value = DEFAULT_API_BASE_URL;
  setApiBaseUrl(DEFAULT_API_BASE_URL);
  setMessage(apiConfigMessage, "success", "API base URL reset to the default.");
});

resourceForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  await loadResource(resourceInput.value.trim());
});

refreshResourceButton.addEventListener("click", async () => {
  await loadResource(currentResourceId || resourceInput.value.trim());
});

reservationForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(reservationForm);
  const resourceId = Number(formData.get("resourceId"));
  const reserverName = String(formData.get("reserverName") || "").trim();
  const quantity = Number(formData.get("quantity"));

  try {
    const result = await createReservation(resourceId, {
      reserver_name: reserverName,
      quantity
    });
    setMessage(
      reservationMessage,
      "success",
      `Reservation #${result.reservation.id} created for ${result.reservation.reserver_name}.`
    );
    currentResourceId = String(resourceId);
    renderResource(result.resource);
    await loadReservations(resourceId, { silent: true });
    reservationForm.reset();
    document.querySelector("#reservationResourceId").value = currentResourceId;
    document.querySelector("#listResourceId").value = currentResourceId;
    document.querySelector("#updateResourceId").value = currentResourceId;
  } catch (error) {
    setMessage(reservationMessage, "error", error.message);
  }
});

listForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const resourceId = String(new FormData(listForm).get("resourceId") || "").trim();
  currentResourceId = resourceId || currentResourceId;
  await loadReservations(resourceId);
});

updateForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(updateForm);
  const resourceId = Number(formData.get("resourceId"));
  const reservationId = Number(formData.get("reservationId"));
  const quantity = Number(formData.get("quantity"));

  try {
    const reservation = await updateReservation(resourceId, reservationId, { quantity });
    setMessage(
      updateMessage,
      "success",
      `Reservation #${reservation.id} updated to quantity ${reservation.quantity}.`
    );
    currentResourceId = String(resourceId);
    await loadResource(resourceId, { silent: true });
    await loadReservations(resourceId, { silent: true });
    updateForm.reset();
    document.querySelector("#updateResourceId").value = currentResourceId;
  } catch (error) {
    setMessage(updateMessage, "error", error.message);
  }
});
