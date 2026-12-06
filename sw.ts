import { defaultCache } from '@serwist/next/browser';
import type { PrecacheEntry } from '@serwist/precaching';
import { installSerwist } from '@serwist/sw';

import { isUserSpecificApiRequest, isUserSpecificCachedUrl } from './utils/serviceWorkerCaching';

declare const self: ServiceWorkerGlobalScope & {
  // Change this attribute's name to your `injectionPoint`.
  // `injectionPoint` is an InjectManifest option.
  // See https://serwist.pages.dev/docs/build/inject-manifest/configuring
  __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
};

// const hymnsDataCacheConfig: SerwistOptions['runtimeCaching'] = [
//   {
//     urlPattern: /\/hinos-espirituais\/.*/,
//     handler: 'CacheFirst',
//     options: {
//       cacheName: 'hymns-data',
//     },
//   },
//   {
//     urlPattern: /\/hinos-e-canticos\/.*/,
//     handler: 'CacheFirst',
//     options: {
//       cacheName: 'hymns-data',
//     },
//   },
//   {
//     urlPattern: /\/corinhos-e-canticos-de-salvacao\/.*/,
//     handler: 'CacheFirst',
//     options: {
//       cacheName: 'hymns-data',
//     },
//   },
// ];

installSerwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  // The first matching route wins, so user-specific API calls skip the default
  // URL-keyed `apis` cache, which would serve a pre-login answer to a signed-in user.
  runtimeCaching: [
    { urlPattern: isUserSpecificApiRequest, handler: 'NetworkOnly', method: 'GET', options: {} },
    ...defaultCache,
  ],
});

// Older workers cached HC answers (e.g. "no access" from before login); drop them.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open('apis');
      const requests = await cache.keys();

      await Promise.all(
        requests
          .filter((request) => isUserSpecificCachedUrl(request.url))
          .map((request) => cache.delete(request))
      );
    })()
  );
});

// A new worker may already control a page whose HTML came from the old cache.
// Let that page compare versions even if it missed the controllerchange event.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'GET_APP_BUILD_ID') {
    event.source?.postMessage({
      type: 'APP_BUILD_ID',
      buildId: process.env.NEXT_PUBLIC_APP_BUILD_ID,
    });
  }
});
