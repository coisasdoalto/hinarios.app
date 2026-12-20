import { describe, expect, it } from '@jest/globals';

import { isUserSpecificApiRequest, isUserSpecificCachedUrl } from './serviceWorkerCaching';

const ORIGIN = 'https://hinarios.app';

function requestTo(path: string, headers: Record<string, string> = {}) {
  const url = new URL(path, ORIGIN);
  const request = { headers: new Headers(headers) } as Request;

  return { sameOrigin: true, url, request };
}

describe('isUserSpecificApiRequest', () => {
  it('never lets the service worker cache HC API requests', () => {
    expect(isUserSpecificApiRequest(requestTo('/api/hc/access'))).toBe(true);
    expect(isUserSpecificApiRequest(requestTo('/api/hc/book'))).toBe(true);
    expect(isUserSpecificApiRequest(requestTo('/api/hc/hymns/1-x'))).toBe(true);
  });

  it('treats any authenticated API request as user-specific', () => {
    expect(
      isUserSpecificApiRequest(requestTo('/api/other', { Authorization: 'Bearer token' }))
    ).toBe(true);
  });

  it('leaves public API and page requests to the default caching', () => {
    expect(isUserSpecificApiRequest(requestTo('/api/other'))).toBe(false);
    expect(isUserSpecificApiRequest(requestTo('/hinos-e-canticos/'))).toBe(false);
    expect(isUserSpecificApiRequest({ ...requestTo('/api/hc/access'), sameOrigin: false })).toBe(
      false
    );
  });
});

describe('isUserSpecificCachedUrl', () => {
  it('flags HC responses stored by older workers', () => {
    expect(isUserSpecificCachedUrl(`${ORIGIN}/api/hc/access`)).toBe(true);
    expect(isUserSpecificCachedUrl(`${ORIGIN}/api/other`)).toBe(false);
  });
});
