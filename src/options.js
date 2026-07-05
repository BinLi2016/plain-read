const DEFAULT_SETTINGS = {
  apiBaseUrl: "https://api.openai.com/v1",
  apiKey: "",
  model: "gpt-4o-mini",
  explanationLevel: "plain",
  voiceName: "",
  speechRate: 1,
  autoShowToolbar: true,
};

const form = document.getElementById("settings-form");
const statusEl = document.getElementById("status");
const voiceSelect = document.getElementById("voiceName");

document.addEventListener("DOMContentLoaded", async () => {
  await loadSettings();
  loadVoices();
  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const settings = {
    apiBaseUrl: document.getElementById("apiBaseUrl").value.trim(),
    apiKey: document.getElementById("apiKey").value.trim(),
    model: document.getElementById("model").value.trim(),
    explanationLevel: document.getElementById("explanationLevel").value,
    autoShowToolbar: document.getElementById("autoShowToolbar").checked,
    speechRate: Number(document.getElementById("speechRate").value) || 1,
    voiceName: voiceSelect.value,
  };

  await chrome.storage.sync.set(settings);
  statusEl.textContent = "Saved.";
  setTimeout(() => {
    statusEl.textContent = "";
  }, 2000);
});

async function loadSettings() {
  const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);

  document.getElementById("apiBaseUrl").value = settings.apiBaseUrl;
  document.getElementById("apiKey").value = settings.apiKey;
  document.getElementById("model").value = settings.model;
  document.getElementById("explanationLevel").value = settings.explanationLevel;
  document.getElementById("autoShowToolbar").checked = settings.autoShowToolbar;
  document.getElementById("speechRate").value = settings.speechRate;
  voiceSelect.dataset.savedVoice = settings.voiceName || "";
}

function loadVoices() {
  if (!("speechSynthesis" in window)) return;

  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang?.startsWith("en"));
  const saved = voiceSelect.dataset.savedVoice || "";

  voiceSelect.innerHTML = `<option value="">Default English voice</option>`;
  for (const voice of voices) {
    const option = document.createElement("option");
    option.value = voice.name;
    option.textContent = `${voice.name} (${voice.lang})`;
    voiceSelect.appendChild(option);
  }

  voiceSelect.value = saved;
}
