(() => {
  const TOOLBAR_ID = "plainread-toolbar";
  const PANEL_ID = "plainread-panel";

  let toolbarEl = null;
  let panelEl = null;
  let hideToolbarTimer = null;

  document.addEventListener("mouseup", onMouseUp);
  document.addEventListener("keyup", onKeyUp);
  document.addEventListener("mousedown", onMouseDown);
  document.addEventListener("scroll", hideToolbar, true);

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type !== "plainread-action") return;

    const selection = window.getSelection();
    const text = (message.text || selection?.toString() || "").trim();

    if (!text) return;

    if (message.action === "speak-selection") {
      speakText(text);
      return;
    }

    explainText(text, selection);
  });

  function onMouseDown(event) {
    if (event.target.closest(`#${TOOLBAR_ID}, #${PANEL_ID}`)) return;
    hideToolbar();
  }

  function onMouseUp() {
    clearTimeout(hideToolbarTimer);
    hideToolbarTimer = setTimeout(maybeShowToolbar, 120);
  }

  function onKeyUp(event) {
    if (event.key === "Shift" || event.key.startsWith("Arrow")) {
      clearTimeout(hideToolbarTimer);
      hideToolbarTimer = setTimeout(maybeShowToolbar, 120);
    }
  }

  async function maybeShowToolbar() {
    const settings = await getSettings();
    if (!settings.autoShowToolbar) return;

    const selection = window.getSelection();
    const text = selection?.toString().trim();

    if (!text || text.length > 5000) {
      hideToolbar();
      return;
    }

    const range = selection.rangeCount ? selection.getRangeAt(0) : null;
    if (!range) return;

    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) return;

    showToolbar(rect, text);
  }

  function showToolbar(rect, text) {
    hideToolbar();

    toolbarEl = document.createElement("div");
    toolbarEl.id = TOOLBAR_ID;
    toolbarEl.innerHTML = `
      <button type="button" data-action="explain" title="Explain in plain English">Explain</button>
      <button type="button" data-action="speak" title="Pronounce selection">Speak</button>
      <button type="button" data-action="close" title="Close">×</button>
    `;

    const top = Math.max(8, rect.top + window.scrollY - 44);
    const left = Math.max(8, rect.left + window.scrollX + rect.width / 2 - 80);

    toolbarEl.style.top = `${top}px`;
    toolbarEl.style.left = `${left}px`;

    toolbarEl.addEventListener("click", (event) => {
      const action = event.target.closest("button")?.dataset.action;
      if (!action) return;
      event.preventDefault();
      event.stopPropagation();

      if (action === "close") {
        hideToolbar();
        hidePanel();
        return;
      }

      if (action === "speak") {
        speakText(text);
        return;
      }

      explainText(text, window.getSelection());
    });

    document.documentElement.appendChild(toolbarEl);
  }

  function hideToolbar() {
    toolbarEl?.remove();
    toolbarEl = null;
  }

  function hidePanel() {
    panelEl?.remove();
    panelEl = null;
  }

  async function explainText(text, selection) {
    const context = extractContext(selection);
    const selectionType = classifySelection(text);

    showPanel({
      title: labelForType(selectionType),
      body: "Thinking…",
      loading: true,
      selectionText: text,
    });

    const response = await chrome.runtime.sendMessage({
      type: "plainread-explain",
      payload: { text, context, selectionType },
    });

    if (!response?.ok) {
      showPanel({
        title: "PlainRead",
        body: response?.error || "Something went wrong.",
        loading: false,
        selectionText: text,
        isError: true,
      });
      return;
    }

    showPanel({
      title: labelForType(selectionType),
      body: response.result,
      loading: false,
      selectionText: text,
    });
  }

  function showPanel({ title, body, loading, selectionText, isError = false }) {
    hidePanel();

    panelEl = document.createElement("div");
    panelEl.id = PANEL_ID;
    panelEl.innerHTML = `
      <div class="plainread-panel-header">
        <strong>${escapeHtml(title)}</strong>
        <div class="plainread-panel-actions">
          <button type="button" data-action="speak" title="Pronounce">Speak</button>
          <button type="button" data-action="copy" title="Copy explanation">Copy</button>
          <button type="button" data-action="close" title="Close">×</button>
        </div>
      </div>
      <div class="plainread-selection">${escapeHtml(selectionText)}</div>
      <div class="plainread-body ${loading ? "is-loading" : ""} ${isError ? "is-error" : ""}">${escapeHtml(body)}</div>
    `;

    panelEl.style.right = "16px";
    panelEl.style.bottom = "16px";

    panelEl.addEventListener("click", async (event) => {
      const action = event.target.closest("button")?.dataset.action;
      if (!action) return;

      if (action === "close") {
        hidePanel();
        return;
      }

      if (action === "speak") {
        speakText(selectionText);
        return;
      }

      if (action === "copy") {
        const text = panelEl.querySelector(".plainread-body")?.textContent || "";
        await navigator.clipboard.writeText(text);
      }
    });

    makeDraggable(panelEl.querySelector(".plainread-panel-header"), panelEl);
    document.documentElement.appendChild(panelEl);
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) {
      alert("Speech synthesis is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.95;

    getSettings().then((settings) => {
      if (settings.speechRate) utterance.rate = Number(settings.speechRate);
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find((v) => v.name === settings.voiceName);
      const english = voices.find((v) => v.lang?.startsWith("en"));
      utterance.voice = preferred || english || voices[0] || null;
      window.speechSynthesis.speak(utterance);
    });
  }

  function extractContext(selection) {
    if (!selection?.rangeCount) return "";

    let node = selection.anchorNode;
    if (node?.nodeType === Node.TEXT_NODE) node = node.parentElement;

    const block =
      node?.closest?.("p, li, td, th, blockquote, article, section, div, h1, h2, h3, h4, h5, h6") ||
      node;

    const text = block?.innerText?.replace(/\s+/g, " ").trim() || "";
    return text.slice(0, 1200);
  }

  function classifySelection(text) {
    const trimmed = text.trim();
    const words = trimmed.split(/\s+/).filter(Boolean);

    if (words.length <= 1) return "word";
    if (/[.!?]/.test(trimmed) || words.length > 8) return "sentence";
    return "phrase";
  }

  function labelForType(type) {
    if (type === "word") return "Word meaning";
    if (type === "phrase") return "Phrase meaning";
    return "Sentence meaning";
  }

  function getSettings() {
    return chrome.runtime
      .sendMessage({ type: "plainread-get-settings" })
      .then((res) => res?.settings || {})
      .catch(() => ({}));
  }

  function makeDraggable(handle, element) {
    let startX = 0;
    let startY = 0;
    let startRight = 0;
    let startBottom = 0;

    handle.style.cursor = "move";

    handle.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button")) return;

      startX = event.clientX;
      startY = event.clientY;
      startRight = parseInt(element.style.right || "16", 10);
      startBottom = parseInt(element.style.bottom || "16", 10);

      handle.setPointerCapture(event.pointerId);

      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onUp, { once: true });
    });

    function onMove(event) {
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      element.style.right = `${Math.max(8, startRight - dx)}px`;
      element.style.bottom = `${Math.max(8, startBottom - dy)}px`;
    }

    function onUp(event) {
      handle.releasePointerCapture(event.pointerId);
      handle.removeEventListener("pointermove", onMove);
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }
})();
