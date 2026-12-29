"use strict";
(() => {
  const code = new URLSearchParams(location.search).get("c") || new URLSearchParams(location.hash.slice(1)).get("c") || "";
  const endpoint = "https://gcmhtbbmjhkvqdvguhkh.supabase.co/functions/v1/riskguard-review/claim/" + encodeURIComponent(code) + "?format=json";
  const message = document.getElementById("message");
  const reveal = document.getElementById("reveal");
  const result = document.getElementById("result");
  const key = document.getElementById("key");
  const copy = document.getElementById("copy");
  const copyStatus = document.getElementById("copy-status");
  const unavailable = "הקישור כבר נוצל. בקש מיבגני קישור חדש.";
  let busy = false;
  function show(d) {
    reveal.hidden = d.status !== "available";
    message.textContent = d.message || unavailable;
    if (d.status === "claimed" && typeof d.key === "string") {
      key.value = d.key;
      result.hidden = false;
      history.replaceState(null, "", location.pathname);
    }
  }
  async function request(method) {
    const r = await fetch(endpoint, { method, headers: { Accept: "application/json" }, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
    return await r.json();
  }
  reveal.addEventListener("click", async () => {
    if (busy) return;
    busy = true; reveal.disabled = true;
    try { show(await request("POST")); }
    catch { message.textContent = "אין חיבור לשרת. נסה שוב."; }
    finally { busy = false; reveal.disabled = false; }
  });
  copy.addEventListener("click", async () => {
    const value = key.value;
    let copied = false;
    key.focus(); key.select(); key.setSelectionRange(0, value.length);
    try { copied = document.execCommand("copy"); } catch {}
    if (!copied) {
      try { await navigator.clipboard.writeText(value); copied = true; } catch {}
    }
    copyStatus.textContent = copied ? "המפתח הועתק." : "המפתח מסומן. אפשר להעתיק אותו ידנית.";
  });
  window.addEventListener("pagehide", () => { key.value = ""; });
  if (!/^[A-Za-z0-9_-]{43,128}$/.test(code)) { message.textContent = unavailable; return; }
  request("GET").then(show).catch(() => { message.textContent = "אין חיבור לשרת. רענן את הדף ונסה שוב."; });
})();
