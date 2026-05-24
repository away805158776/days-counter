// 日子 · Days — Service Worker
// 作用：把 App 的核心文件缓存到本地，让它能离线打开、秒开。
// 改动了任何被缓存的文件后，把下面的版本号 +1，旧缓存会被自动清掉。
const CACHE = "days-v2";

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

// 取数据策略：
//  - 自己的文件（同源）→ 网络优先：在线时永远拿最新代码，离线时才回退到缓存。
//    这样每次部署新版本，刷新就能看到，不会被旧缓存卡住。
//  - 字体等跨域资源 → 缓存优先：很少变，能缓存就缓存，省流量。
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const sameOrigin = new URL(request.url).origin === self.location.origin;

  if (sameOrigin) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request)) // 离线时用缓存兜底
    );
  } else {
    event.respondWith(
      caches.match(request).then((cached) =>
        cached || fetch(request).catch(() => cached)
      )
    );
  }
});
