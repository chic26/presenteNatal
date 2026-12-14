/**
 * Service Worker — Natal WebGL PWA (Família Gambarra)
 * Cache-first para assets estáticos, network-first para navegação e
 * suporte a Range (206) para reprodução offline do áudio MP3.
 */
const CACHE_NAME = 'natal-gambarra-v7-20261214';
const RUNTIME_CACHE = 'natal-gambarra-runtime-v7';
const V = '?v=20261214-pwa-v7';
const AUDIO_URL = './assets/audio/Christmas_Is_You_Make_My_Wish_Come_True.mp3';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/js/vendor/three.min.js',
  './assets/css/variables.css' + V,
  './assets/css/main.css' + V,
  './assets/css/cards.css' + V,
  './assets/js/main.js' + V,
  './assets/js/core/NatalApp.js' + V,
  './assets/js/core/SceneManager.js' + V,
  './assets/js/core/AudioController.js' + V,
  './assets/js/entities/StarOfBethlehem.js' + V,
  './assets/js/entities/NativityScene.js' + V,
  './assets/js/entities/ChristmasTree.js' + V,
  './assets/js/entities/GiftBox.js' + V,
  './assets/js/entities/RoseBouquet.js' + V,
  './assets/js/entities/GardenFlowers.js' + V,
  './assets/js/entities/SnowSystem.js' + V,
  './assets/js/entities/ParticleBurst.js' + V,
  './assets/js/ui/CardData.js' + V,
  './assets/js/ui/UIController.js' + V,
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-192.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/favicon-32.png',
  './assets/icons/favicon-16.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const coreCache = await caches.open(CACHE_NAME);
      for (const url of CORE_ASSETS) {
        try {
          const res = await fetch(new Request(url, { cache: 'reload' }));
          if (res && res.status === 200) {
            await coreCache.put(url, res);
          }
        } catch (_) {
          // Ignora falha pontual para não impedir a instalação
        }
      }

      // Pré-carrega o MP3 completo (status 200) no cache de mídia
      try {
        const runtimeCache = await caches.open(RUNTIME_CACHE);
        const audioRes = await fetch(new Request(AUDIO_URL, { cache: 'reload' }));
        if (audioRes && audioRes.status === 200) {
          await runtimeCache.put(AUDIO_URL, audioRes);
        }
      } catch (_) {
        // Será salvo sob demanda no primeiro acesso online
      }
    })().then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== RUNTIME_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function buildRangeResponse(fullResponse, rangeHeader) {
  const buffer = await fullResponse.arrayBuffer();
  const total = buffer.byteLength;
  const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader || '');
  if (!match) return fullResponse;

  const start = Math.min(parseInt(match[1], 10), Math.max(0, total - 1));
  const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
  if (start > end) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${total}` }
    });
  }

  const chunk = buffer.slice(start, end + 1);
  return new Response(chunk, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': fullResponse.headers.get('Content-Type') || 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Content-Length': String(chunk.byteLength),
      'Content-Range': `bytes ${start}-${end}/${total}`
    }
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navegação: network-first com fallback offline para index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html').then((c) => c || Response.error()))
    );
    return;
  }

  // Requisições parciais (Range) para áudio MP3 em Safari/Chrome
  const rangeHeader = req.headers.get('range');
  if (rangeHeader) {
    event.respondWith(
      caches.match(url.href).then((cached) => {
        if (cached) return buildRangeResponse(cached, rangeHeader);
        return fetch(req).catch(() => Response.error());
      })
    );
    return;
  }

  // Assets estáticos e mídia: cache-first, sem devolver HTML em caso de erro
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            const isMedia = /\/(audio|fotos)\//.test(url.pathname);
            caches.open(isMedia ? RUNTIME_CACHE : CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => Response.error());
    })
  );
});
