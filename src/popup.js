const statusEl = document.getElementById("api-status");

document.getElementById("open-options").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

chrome.storage.sync.get({ apiKey: "" }).then(({ apiKey }) => {
  const configured = Boolean(apiKey?.trim());

  statusEl.textContent = configured
    ? "API key configured."
    : "Add your API key in settings to enable explanations.";
  statusEl.classList.add(configured ? "is-ready" : "is-missing");
});
