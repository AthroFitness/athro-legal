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

// New Year offer: shown through the end of Jan 31 (US Pacific), then removed with the snow.
const OFFER_ENDS = Date.parse("2027-02-01T08:00:00Z");

function setupOffer() {
  const live = Date.now() < OFFER_ENDS;
  if (!live) {
    ["offer-bar", "offer"].forEach(id => { const n = el(id); if (n) n.remove(); });
    document.body.classList.remove("has-offer");
    return false;
  }
  const count = el("offer-count");
  if (count) {
    const days = Math.ceil((OFFER_ENDS - Date.now()) / 86400000);
    count.textContent = days <= 1 ? "Last day" : days + " days left";
    count.hidden = false;
  }
  return true;
}

// Light snowfall on a canvas behind nothing interactive. Off with Reduce Motion,
// paused when the tab is hidden, and fewer flakes on small screens.
function startSnow() {
  const c = el("snow");
  if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) { if (c) c.remove(); return; }
  const ctx = c.getContext("2d");
  let w, h, dpr, flakes = [], running = true, last = performance.now();
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = c.clientWidth; h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, w * h / 14000));
    while (flakes.length < n) flakes.push(flake(true));
    flakes.length = n;
  }
  function flake(anywhere) {
    const r = Math.random() * 2.2 + 0.6;
    return { x: Math.random() * w, y: anywhere ? Math.random() * h : -6, r,
      v: 18 + r * 14 + Math.random() * 10, drift: Math.random() * Math.PI * 2, a: 0.35 + Math.random() * 0.5 };
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.drift += dt * 0.8;
      f.y += f.v * dt;
      f.x += Math.sin(f.drift) * 12 * dt;
      if (f.y > h + 6) Object.assign(f, flake(false));
      ctx.globalAlpha = f.a;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  resize();
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) { last = performance.now(); requestAnimationFrame(frame); }
  });
  requestAnimationFrame(frame);
}

document.addEventListener("DOMContentLoaded", () => {
  if (setupOffer()) startSnow(); else { const s = el("snow"); if (s) s.remove(); }
  setupGetButton();
  const year = el("year");
  if (year) year.textContent = new Date().getFullYear();
});
