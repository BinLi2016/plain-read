# Publish PlainRead to the Chrome Web Store

## Files prepared for you

| File | Purpose |
|------|---------|
| `dist/plainread.zip` | Upload this ZIP in the developer dashboard |
| `privacy-policy.html` | Hosted via GitHub Pages as your privacy policy URL |
| `store/LISTING.md` | Copy-paste text for every store field |
| `store/screenshots/*.png` | Two 1280×800 listing screenshots |

---

## Step 1 — Push to GitHub (privacy policy URL)

Run from the project folder:

```powershell
cd F:\projects\plain-read
git add -A
git commit -m "Prepare PlainRead v0.1.1 for Chrome Web Store"
gh repo create plain-read --public --source=. --remote=origin --push
```

Then enable GitHub Pages:

1. Open https://github.com/BinLi2016/plain-read/settings/pages
2. **Build and deployment → Source:** Deploy from a branch
3. **Branch:** `master` (or `main`) → folder **/ (root)** → Save
4. Wait 1–2 minutes, then verify: https://binli2016.github.io/plain-read/privacy-policy.html

---

## Step 2 — Upload the extension

1. Open https://chrome.google.com/webstore/devconsole
2. Click **New item**
3. Upload `F:\projects\plain-read\dist\plainread.zip`
4. Accept the upload terms

---

## Step 3 — Store listing tab

Use the text in `store/LISTING.md`. Key fields:

- **Description:** full text from LISTING.md
- **Category:** Productivity
- **Language:** English
- **Icon:** auto-filled from ZIP (128px)
- **Screenshots:** upload both PNGs from `store/screenshots/`
- **Privacy policy URL:** `https://binli2016.github.io/plain-read/privacy-policy.html`

---

## Step 4 — Privacy practices tab

Fill in using the table and justifications in `store/LISTING.md`:

- **storage** — settings and API key
- **activeTab** — read user selection on action
- **contextMenus** — right-click menu
- **Host permission** — toolbar/panel on webpages where user reads

Certify data use and paste the same privacy policy URL.

---

## Step 5 — Distribution

- **Visibility:** Public
- **Regions:** All regions (or choose specific countries)
- **Pricing:** Free

---

## Step 6 — Account declaration

- **Non-trader account** (personal free project)

---

## Step 7 — Submit for review

1. Click **Submit for review**
2. Review usually takes a few days to 2 weeks
3. You may get email questions about `<all_urls>` — reply that the extension only reads selected text when the user explicitly triggers Explain/Speak

---

## After approval

- Share your store link
- For updates: bump `version` in `manifest.json`, rebuild ZIP, upload new package in the dashboard

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Privacy policy URL not reachable | Enable GitHub Pages and wait a few minutes |
| Duplicate context menu items | Fixed in code (`removeAll` on install) — reload extension |
| Review asks about broad permissions | Explain single purpose: read/explain user-selected text on any page |
