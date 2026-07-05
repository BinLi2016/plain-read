const DEFAULT_SETTINGS = {
  apiBaseUrl: "https://api.openai.com/v1",
  apiKey: "",
  model: "gpt-4o-mini",
  explanationLevel: "plain",
  voiceName: "",
  speechRate: 1,
  autoShowToolbar: true,
};

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.sync.get(null);
  const merged = { ...DEFAULT_SETTINGS, ...stored };
  await chrome.storage.sync.set(merged);

  await chrome.contextMenus.removeAll();

  chrome.contextMenus.create({
    id: "plainread-explain",
    title: "PlainRead: Explain selection",
    contexts: ["selection"],
  });

  chrome.contextMenus.create({
    id: "plainread-speak",
    title: "PlainRead: Pronounce selection",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab?.id || !info.selectionText) return;

  const action =
    info.menuItemId === "plainread-speak" ? "speak-selection" : "explain-selection";

  chrome.tabs.sendMessage(tab.id, {
    type: "plainread-action",
    action,
    text: info.selectionText,
  });
});

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (!tab?.id) return;
  chrome.tabs.sendMessage(tab.id, {
    type: "plainread-action",
    action: command,
  });
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "plainread-explain") {
    explainSelection(message.payload)
      .then((result) => sendResponse({ ok: true, result }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message.type === "plainread-get-settings") {
    chrome.storage.sync.get(DEFAULT_SETTINGS).then((settings) => {
      sendResponse({ ok: true, settings });
    });
    return true;
  }
});

async function explainSelection({ text, context, selectionType }) {
  const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);

  if (!settings.apiKey?.trim()) {
    throw new Error(
      "No API key configured. Open PlainRead settings and add your OpenAI-compatible API key."
    );
  }

  const systemPrompt = buildSystemPrompt(settings.explanationLevel, selectionType);
  const userPrompt = buildUserPrompt(text, context, selectionType);

  const response = await fetch(`${trimSlash(settings.apiBaseUrl)}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: settings.model,
      temperature: 0.3,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`API error ${response.status}: ${body.slice(0, 300)}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new Error("Empty response from the AI provider.");
  }

  return content;
}

function buildSystemPrompt(level, selectionType) {
  const levelHint =
    level === "simple"
      ? "Use very simple English suitable for early intermediate learners (CEFR A2–B1)."
      : level === "detailed"
        ? "Use clear English with a bit more detail when helpful, but avoid jargon."
        : "Use plain, natural English that is easy to follow while reading.";

  const typeHint =
    selectionType === "word"
      ? "The user selected a single word. Give the meaning as used in context, not every possible dictionary sense."
      : selectionType === "phrase"
        ? "The user selected a phrase or expression. Explain what it means in this specific context."
        : "The user selected one or more sentences. Explain the meaning in simpler plain English.";

  return [
    "You are a reading assistant for people reading English text.",
    levelHint,
    typeHint,
    "Respond in 2–5 short sentences unless the selection is long, then use a short paragraph.",
    "Do not repeat the original text verbatim unless quoting a key term.",
    "Do not add markdown headings or bullet lists unless the selection is a long paragraph.",
  ].join(" ");
}

function buildUserPrompt(text, context, selectionType) {
  const label =
    selectionType === "word" ? "Word" : selectionType === "phrase" ? "Phrase" : "Passage";

  return [
    `${label} to explain:`,
    text.trim(),
    "",
    "Surrounding context from the page:",
    context?.trim() || "(no extra context available)",
  ].join("\n");
}

function trimSlash(url) {
  return url.replace(/\/+$/, "");
}
