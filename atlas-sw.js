/* The atlas is a network application. Never retain an HTML shell that points at a retired release. */
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

const offlinePage = `<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Timewoven</title>
<style>body{margin:0;padding:2rem;color:#17283b;background:#edf5fa;font:1rem/1.6 system-ui}main{max-width:35rem;margin:10vh auto}a{color:inherit}</style>
<main><h1>Timewoven</h1>
<p>You're offline. Reconnect to load the atlas.</p>
<p lang="ar" dir="rtl">أنت غير متصل بالإنترنت. أعد الاتصال لتحميل الأطلس.</p>
<a href="./">Retry · إعادة المحاولة</a></main></html>`;

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request, { cache: "no-cache" }).catch(
      () =>
        new Response(offlinePage, {
          status: 503,
          headers: { "Content-Type": "text/html;charset=utf-8", "Cache-Control": "no-store" },
        }),
    ),
  );
});
