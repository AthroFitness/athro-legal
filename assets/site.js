// Athro site helpers. Shared links carry their content in the URL itself, so these pages
// need no server or database. Everything read from a link is shown with textContent only.

// Set this once Athro is live on the App Store (e.g. "https://apps.apple.com/app/id1234567890").
const APP_STORE_URL = "";

function el(id) { return document.getElementById(id); }

function text(id, value) { const n = el(id); if (n) n.textContent = value; }

function param(name) { return new URLSearchParams(location.search).get(name); }

// base64url → UTF-8 JSON object (same encoding the app uses).
function decodeData(b64url) {
  if (!b64url || b64url.length > 60000) return null;
  try {
    let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch (e) { return null; }
}

// "Get Athro" buttons: the App Store when live, otherwise a quiet "coming soon".
function setupGetButton() {
  [["get-app", "soon"], ["get-app-2", "soon-2"]].forEach(([b, s]) => {
    const btn = el(b);
    const soon = el(s);
    if (!btn) return;
    if (APP_STORE_URL) {
      btn.href = APP_STORE_URL;
      if (soon) soon.remove();
    } else {
      btn.remove();
      if (soon) soon.hidden = false;
    }
  });
}

// "Open in Athro": the app's own link scheme (used when the page was opened in a browser
// directly; with Athro installed, tapping the athro.net link opens the app straight away).
function setupOpenButton(appURL) {
  const btn = el("open-app");
  if (btn) btn.href = appURL;
}

document.addEventListener("DOMContentLoaded", () => {
  setupGetButton();
  const year = el("year");
  if (year) year.textContent = new Date().getFullYear();
});
