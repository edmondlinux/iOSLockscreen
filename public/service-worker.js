
// Comprehensive service worker for full offline functionality
const CACHE_NAME = 'ios-app-v2';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  '/static/css/main.css',
  '/static/js/main.js',
  '/assets/icon.png',
  '/assets/favicon.png',
  '/assets/adaptive-icon.png',
  '/assets/splash.png',
  '/assets/data/notifications.js',
  '/assets/images/bg.jpeg',
  '/assets/images/home.png',
  '/assets/images/home2.jpg',
  '/assets/images/wallpaper.jpeg',
  '/assets/images/wallpaper1.jpeg',
  '/assets/images/Parallax/1.png',
  '/assets/images/Parallax/2.png',
  '/assets/images/Parallax/3.png',
  '/assets/images/Parallax/4.png',
  '/assets/images/Parallax/5.png',
  '/assets/images/apps/calendar.png',
  '/assets/images/apps/fitness.webp',
  '/assets/images/apps/mail.png'
];

// Install event - cache all resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Clone the request
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest).then((response) => {
          // Check if valid response
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Clone the response
          const responseToCache = response.clone();

          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });

          return response;
        }).catch(() => {
          // Return cached index.html for navigation requests when offline
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
          return new Response('Offline', { status: 503 });
        });
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});
