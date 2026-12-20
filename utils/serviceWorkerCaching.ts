/**
 * The HC API answers differently per signed-in user (it reads the `Authorization` header), so
 * its responses must never be stored by the service worker: the runtime cache is keyed by URL
 * only, and a cached answer from before login would hide HC until a hard reload.
 */
export const HC_API_PATH_PREFIX = '/api/hc/';

/**
 * Whether a request depends on who is signed in and so must always go to the network.
 * @example isUserSpecificApiRequest({ sameOrigin: true, url: new URL('https://x/api/hc/access'), request }); // true
 */
export function isUserSpecificApiRequest({
  sameOrigin,
  url,
  request,
}: {
  sameOrigin: boolean;
  url: URL;
  request: Request;
}): boolean {
  if (!sameOrigin || !url.pathname.startsWith('/api/')) return false;

  return url.pathname.startsWith(HC_API_PATH_PREFIX) || request.headers.has('Authorization');
}

/**
 * Whether a cached request should be dropped because a previous worker stored a user-specific answer.
 * @example isUserSpecificCachedUrl('https://hinarios.app/api/hc/access'); // true
 */
export function isUserSpecificCachedUrl(cachedUrl: string): boolean {
  return new URL(cachedUrl).pathname.startsWith(HC_API_PATH_PREFIX);
}
