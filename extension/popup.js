const apiUrlInput = document.getElementById("apiUrl");
const tokenInput = document.getElementById("token");
const projectIdInput = document.getElementById("projectId");
const titleInput = document.getElementById("title");
const bodyInput = document.getElementById("body");
const sendBtn = document.getElementById("sendBtn");
const statusEl = document.getElementById("status");
const currentUrlEl = document.getElementById("currentUrl");

// Load saved settings
chrome.storage.sync.get(["apiUrl", "token", "projectId"], (data) => {
  if (data.apiUrl) apiUrlInput.value = data.apiUrl;
  if (data.token) tokenInput.value = data.token;
  if (data.projectId) projectIdInput.value = data.projectId;
});

// Show current tab URL for context
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const tab = tabs[0];
  if (tab && tab.url) {
    currentUrlEl.textContent = new URL(tab.url).hostname;
  }
});

sendBtn.addEventListener("click", async () => {
  statusEl.textContent = "";
  statusEl.className = "";

  const apiUrl = apiUrlInput.value || "http://localhost:4000/api";
  const token = tokenInput.value.trim();
  const projectId = projectIdInput.value.trim();
  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();

  if (!token || !projectId || !title || !body) {
    statusEl.textContent = "Please fill token, project id, title and details.";
    statusEl.className = "error";
    return;
  }

  chrome.storage.sync.set({ apiUrl, token, projectId });

  let pageUrl = "";
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]?.url) {
      pageUrl = tabs[0].url;
    }
  } catch {
    // ignore
  }

  const fullBody = pageUrl ? `${body}\n\nPage: ${pageUrl}` : body;

  try {
    const res = await fetch(`${apiUrl}/projects/${projectId}/feedback`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title,
        body: fullBody,
        source: "extension",
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `Request failed with status ${res.status}`);
    }

    statusEl.textContent = "Feedback sent!";
    statusEl.className = "success";
    titleInput.value = "";
    bodyInput.value = "";
  } catch (err) {
    statusEl.textContent =
      err instanceof Error ? err.message : "Failed to send feedback.";
    statusEl.className = "error";
  }
});


