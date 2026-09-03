import { SITE_CONFIG, toCanonicalUrl } from './config';

describe('toCanonicalUrl', () => {
  it('canonicalizes the root path to a trailing slash', () => {
    expect(toCanonicalUrl('/')).toBe(`${SITE_CONFIG.siteUrl}/`);
  });

  it('leaves a bare path without a trailing slash', () => {
    expect(toCanonicalUrl('/blog')).toBe(`${SITE_CONFIG.siteUrl}/blog`);
  });

  it('strips a trailing slash from a non-root path', () => {
    expect(toCanonicalUrl('/blog/')).toBe(`${SITE_CONFIG.siteUrl}/blog`);
  });

  it('strips query and hash fragments', () => {
    expect(toCanonicalUrl('/blog/slug?x=1#frag')).toBe(`${SITE_CONFIG.siteUrl}/blog/slug`);
  });
});
