import { SITE_CONFIG, toCanonicalUrl } from './config';

describe('toCanonicalUrl', () => {
  it('canonicalizes the root to a trailing slash', () => {
    expect(toCanonicalUrl('/')).toBe(`${SITE_CONFIG.siteUrl}/`);
    expect(toCanonicalUrl('')).toBe(`${SITE_CONFIG.siteUrl}/`);
  });

  it('drops hash, query and trailing slashes', () => {
    expect(toCanonicalUrl('/es/?a=1#b')).toBe(`${SITE_CONFIG.siteUrl}/es`);
  });
});
