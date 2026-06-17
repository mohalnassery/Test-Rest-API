import {
  DEFAULT_API_BASE_URL,
  createResource,
  getApiBaseUrl,
  setApiBaseUrl
} from "./api.js";

const apiConfigForm = document.querySelector("#api-config-form");
const apiBaseUrlInput = document.querySelector("#apiBaseUrl");
const apiConfigMessage = document.querySelector("#api-config-message");
const resetApiConfigButton = document.querySelector("#reset-api-config");

const managerForm = document.querySelector("#manager-form");
const managerMessage = document.querySelector("#manager-message");
const managerResult = document.querySelector("#manager-result");

function setMessage(element, type, text) {
  element.textContent = text;
  element.className = text ? `message ${type}` : "message";
}

function formatDate(value) {
  if (!value) return "N/A";
  return new Date(value).toLocaleString();
}

function renderResource(resource) {
  managerResult.innerHTML = `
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

managerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(managerForm);
  const name = String(formData.get("name") || "").trim();
  const totalCapacity = Number(formData.get("totalCapacity"));

  try {
    const resource = await createResource({
      name,
      total_capacity: totalCapacity
    });
    renderResource(resource);
    setMessage(managerMessage, "success", `Resource #${resource.id} created successfully.`);
    managerForm.reset();
  } catch (error) {
    setMessage(managerMessage, "error", error.message);
  }
});
