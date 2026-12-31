import { SITE_CONFIG, cvPathFor, ogImageFor, toCanonicalUrl } from './config';

describe('toCanonicalUrl', () => {
  it('canonicalizes the root to a trailing slash', () => {
    expect(toCanonicalUrl('/')).toBe(`${SITE_CONFIG.siteUrl}/`);
    expect(toCanonicalUrl('')).toBe(`${SITE_CONFIG.siteUrl}/`);
  });

  it('drops hash, query and trailing slashes', () => {
    expect(toCanonicalUrl('/es/?a=1#b')).toBe(`${SITE_CONFIG.siteUrl}/es`);
  });
});

describe('language-matched asset paths', () => {
  it('maps each language to its Open Graph image', () => {
    expect(ogImageFor('en')).toBe('/og-default.png');
    expect(ogImageFor('es')).toBe('/og-es.png');
  });

  it('maps each language to its CV PDF', () => {
    expect(cvPathFor('en')).toBe('/cv-en.pdf');
    expect(cvPathFor('es')).toBe('/cv-es.pdf');
  });
});
