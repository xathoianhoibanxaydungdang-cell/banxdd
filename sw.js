/* Trang vỏ app Ban XDĐ: nhận tin đẩy (không nội dung), hỏi máy chủ số việc mới và thông báo chưa xem, hiện số đỏ và dòng báo */
importScripts("config.js");
const DB = "bxd-vo", ST = "kv";
function idb() { return new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function get(k) { const d = await idb(); return new Promise(res => { const q = d.transaction(ST).objectStore(ST).get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(undefined); }); }
async function put(k, v) { try { const d = await idb(); await new Promise(r => { const t = d.transaction(ST, "readwrite"); t.objectStore(ST).put(v, k); t.oncomplete = r; t.onerror = r; }); } catch (e) {} }
async function badge(n) { try { if (self.navigator.setAppBadge) { if (n > 0) await self.navigator.setAppBadge(n); else await self.navigator.clearAppBadge(); } } catch (e) {} }
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => e.waitUntil((async () => {
  let n = null, v = 0, b = 0, ten = "", m = "";
  try {
    const tok = await get("tok");
    if (tok) { const r = await fetch(self.BXD_APP_URL + "?api=dem&tok=" + encodeURIComponent(tok), { cache: "no-store" }); const j = await r.json(); if (!j.err) { n = j.n; v = j.v; b = j.b; ten = j.ten || ""; m = j.m || ""; } }
  } catch (x) {}
  if (n === null) { const c = +(await get("n").catch(() => 0)) || 0; n = c + 1; v = 0; b = 0; await badge(n); n = null; await put("n", c + 1); }
  else { await badge(n); await put("n", n); }
  const body = m && n ? m : n === null ? "Có việc mới giao hoặc thông báo mới. Đề nghị đồng chí mở app để xem."
    : n === 0 ? "Đồng chí đã xem hết việc mới và thông báo."
    : "Đ/c " + ten + " có " + [v ? v + " việc mới chưa phản hồi" : "", b ? b + " thông báo chưa xem" : ""].filter(Boolean).join(", ") + ". Đề nghị mở app để thực hiện.";
  await self.registration.showNotification("Ban Xây dựng Đảng", { body, tag: "bxd", renotify: true, icon: "icon-192.png", badge: "icon-192.png", data: { url: self.registration.scope } });
})()));
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil((async () => {
  const L = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  for (const c of L) { if ("focus" in c) return c.focus(); }
  return self.clients.openWindow(self.registration.scope);
})()); });
self.addEventListener("fetch", () => {});
