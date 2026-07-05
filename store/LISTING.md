# PlainRead — Chrome Web Store listing copy

Copy and paste these fields into the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).

---

## Item type

**Extension**

## Category

**Productivity** (or **Accessibility**)

## Language

**English**

---

## Extension name

```
PlainRead
```

## Summary (max 132 characters)

```
Select any word, phrase, or sentence on the web and get a plain-English AI explanation plus pronunciation.
```

## Description

```
PlainRead helps you read English on the web. Highlight any word, phrase, or sentence and get a clear, context-aware explanation in plain English — plus one-click pronunciation.

HOW IT WORKS
1. Select text on any webpage
2. Click Explain in the floating toolbar (or use the right-click menu / keyboard shortcut)
3. Read the plain-English meaning in the panel; click Speak to hear it aloud

FEATURES
• Context-aware explanations — uses the surrounding paragraph so word and phrase meanings match what you're reading
• Works on words, phrases, and sentences
• Floating toolbar appears after you select text
• Right-click menu: Explain selection / Pronounce selection
• Keyboard shortcuts: Alt+Shift+E (explain), Alt+Shift+S (speak)
• Draggable explanation panel with copy and speak buttons
• Bring your own API key — works with OpenAI and other OpenAI-compatible endpoints
• Text-to-speech uses your browser's built-in voices (no extra API cost for speech)

SETUP
After installing, click the PlainRead icon → Open settings → add your API key and save. Your key stays in Chrome storage on your device.

PRIVACY
PlainRead does not run a developer-operated backend. Selected text is sent to your configured AI provider only when you request an explanation. See our privacy policy for details.

Note: AI explanations require your own API key and may incur charges from your API provider.
```

---

## Privacy policy URL

```
https://binli2016.github.io/plain-read/privacy-policy.html
```

*(Enable GitHub Pages on the repo after pushing — see SUBMISSION.md.)*

---

## Single purpose description

```
PlainRead helps users read English web content by explaining selected text in plain English and pronouncing it aloud.
```

---

## Permission justifications (Privacy practices tab)

### storage
```
Stores the user's extension settings and API key locally in Chrome storage on their device.
```

### activeTab
```
Allows the extension to read the text the user has selected when they click Explain, Speak, or use a keyboard shortcut.
```

### contextMenus
```
Adds right-click menu items so the user can explain or pronounce their current text selection.
```

### Host permission (<all_urls>)
```
PlainRead works on webpages where the user reads and selects text. Host access is required to show the selection toolbar and explanation panel on those pages. The extension only accesses page text when the user explicitly triggers an action.
```

---

## Data use disclosure (Privacy practices)

| Data type | Collected? | Notes |
|-----------|------------|-------|
| Personally identifiable information | No | |
| Health information | No | |
| Financial and payment information | No | |
| Authentication information | Yes | User's API key stored locally in Chrome storage |
| Personal communications | No | |
| Location | No | |
| Web history | No | Only selected text when user triggers explain |
| User activity | Yes | Selected text + nearby context sent to user's AI provider when user requests explanation |

**Certification:** Check the box confirming your data use complies with the Developer Program Policy.

**Privacy policy URL:** Same as above.

---

## Trader / non-trader (EEA)

**Non-trader account** — personal free project.

---

## Screenshots

Upload the PNG files from `store/screenshots/`:

1. `screenshot-1-toolbar.png` — selecting text with Explain/Speak toolbar
2. `screenshot-2-panel.png` — explanation panel with plain-English meaning

Recommended size: 1280×800 (provided).

---

## Support / contact (optional but recommended)

Use your GitHub issues URL:

```
https://github.com/BinLi2016/plain-read/issues
```

Or your email if you prefer.

---

## Homepage URL (optional)

```
https://github.com/BinLi2016/plain-read
```
