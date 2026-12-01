const CACHE_NAME = "memory-garden-v2";
const GAME_FILES = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/audio.js",
  "./js/main.js",
  "./manifest.webmanifest",
  "./narration.json",
  "./assets/audio/music-academy.mp3",
  "./assets/animal-bird.png",
  "./assets/animal-cat.png",
  "./assets/animal-duck.png",
  "./assets/animal-frog.png",
  "./assets/animal-horse.png",
  "./assets/animal-owl.png",
  "./assets/animal-sheep.png",
  "./assets/apple-touch-icon.png",
  "./assets/friend-princess.png",
  "./assets/friend-unicorn.png",
  "./assets/icon-garden.png",
  "./assets/icon.png",
  "./assets/item-shell.png",
  "./assets/letter-apple.png",
  "./assets/letter-butterfly.png",
  "./assets/letter-castle.png",
  "./assets/letter-flower.png",
  "./assets/letter-garden.png",
  "./assets/letter-icecream.png",
  "./assets/letter-jellyfish.png",
  "./assets/letter-kite.png",
  "./assets/letter-moon.png",
  "./assets/letter-nest.png",
  "./assets/letter-rainbow.png",
  "./assets/letter-sun.png",
  "./assets/letter-whale.png",
  "./assets/memory-bg-tall.png",
  "./assets/memory-bg-wide.png",
  "./assets/audio/bird-name.mp3",
  "./assets/audio/cat-name.mp3",
  "./assets/audio/choose-game.mp3",
  "./assets/audio/choose-level.mp3",
  "./assets/audio/correct-1.mp3",
  "./assets/audio/correct-2.mp3",
  "./assets/audio/correct-3.mp3",
  "./assets/audio/correct-4.mp3",
  "./assets/audio/count-answer-1.mp3",
  "./assets/audio/count-answer-10.mp3",
  "./assets/audio/count-answer-2.mp3",
  "./assets/audio/count-answer-3.mp3",
  "./assets/audio/count-answer-4.mp3",
  "./assets/audio/count-answer-5.mp3",
  "./assets/audio/count-answer-6.mp3",
  "./assets/audio/count-answer-7.mp3",
  "./assets/audio/count-answer-8.mp3",
  "./assets/audio/count-answer-9.mp3",
  "./assets/audio/count-look.mp3",
  "./assets/audio/duck-name.mp3",
  "./assets/audio/frog-name.mp3",
  "./assets/audio/great-memory.mp3",
  "./assets/audio/home.mp3",
  "./assets/audio/horse-name.mp3",
  "./assets/audio/how-many.mp3",
  "./assets/audio/item-apple.mp3",
  "./assets/audio/item-butterfly.mp3",
  "./assets/audio/item-flower.mp3",
  "./assets/audio/item-garden.mp3",
  "./assets/audio/item-icecream.mp3",
  "./assets/audio/item-jellyfish.mp3",
  "./assets/audio/item-kite.mp3",
  "./assets/audio/item-moon.mp3",
  "./assets/audio/item-nest.mp3",
  "./assets/audio/item-rainbow.mp3",
  "./assets/audio/item-shell.mp3",
  "./assets/audio/item-sun.mp3",
  "./assets/audio/item-whale.mp3",
  "./assets/audio/lantern-look.mp3",
  "./assets/audio/lantern-order.mp3",
  "./assets/audio/level-complete.mp3",
  "./assets/audio/look-again.mp3",
  "./assets/audio/memory-complete.mp3",
  "./assets/audio/mirror-look.mp3",
  "./assets/audio/next.mp3",
  "./assets/audio/number-1.mp3",
  "./assets/audio/number-10.mp3",
  "./assets/audio/number-2.mp3",
  "./assets/audio/number-3.mp3",
  "./assets/audio/number-4.mp3",
  "./assets/audio/number-5.mp3",
  "./assets/audio/number-6.mp3",
  "./assets/audio/number-7.mp3",
  "./assets/audio/number-8.mp3",
  "./assets/audio/number-9.mp3",
  "./assets/audio/owl-name.mp3",
  "./assets/audio/peek-look.mp3",
  "./assets/audio/princess-name.mp3",
  "./assets/audio/ready.mp3",
  "./assets/audio/sheep-name.mp3",
  "./assets/audio/start.mp3",
  "./assets/audio/sticker-earned.mp3",
  "./assets/audio/try-again.mp3",
  "./assets/audio/unicorn-name.mp3",
  "./assets/audio/watch.mp3",
  "./assets/audio/welcome.mp3",
  "./assets/audio/where-treasure.mp3",
  "./assets/audio/who-hiding.mp3",
  "./assets/audio/windows-watch.mp3",
  "./assets/audio/your-turn.mp3"
];

async function cacheGame() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(GAME_FILES);
}

self.addEventListener("install", (event) => {
  event.waitUntil(cacheGame().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok && new URL(event.request.url).origin === location.origin) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    }).catch(() => caches.match("./index.html"))
  );
});
