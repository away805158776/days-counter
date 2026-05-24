// 日子 · Days — Service Worker
// 作用：把 App 的核心文件缓存到本地，让它能离线打开、秒开。
// 改动了任何被缓存的文件后，把下面的版本号 +1，旧缓存会被自动清掉。
const CACHE = "days-v1";

// 用相对路径，兼容 GitHub Pages 的子路径（/days-counter/）。
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./src/main.js",
  "./src/ui/styles.css",
  "./src/ui/datePicker.js",
  "./src/core/registry.js",
  "./src/core/dateMath.js",
  "./src/features/daysFromToday.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

// 安装：预缓存核心文件。
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 激活：清掉旧版本缓存。
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
  );
  self.clients.claim();
});

// 取数据：缓存优先，命中就直接返回；没命中再走网络并顺手缓存起来。
// 字体等跨域资源走网络，失败也不影响主功能。
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          // 只缓存同源的成功响应。
          if (
            response.ok &&
            new URL(request.url).origin === self.location.origin
          ) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached); // 离线且没缓存时，优雅失败。
    })
  );
});
