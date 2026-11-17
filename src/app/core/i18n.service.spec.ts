import { langFromUrl } from './i18n.service';

describe('langFromUrl', () => {
  it('maps /es and anything under it to Spanish', () => {
    expect(langFromUrl('/es')).toBe('es');
    expect(langFromUrl('/es/')).toBe('es');
    expect(langFromUrl('/es/whatever')).toBe('es');
    expect(langFromUrl('/es?x=1#top')).toBe('es');
  });

  it('maps everything else to English', () => {
    expect(langFromUrl('/')).toBe('en');
    expect(langFromUrl('/espresso')).toBe('en');
    expect(langFromUrl('/en')).toBe('en');
  });
});
