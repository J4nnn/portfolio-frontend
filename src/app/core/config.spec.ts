import { BLOG_HOST, SITE_CONFIG, isBlogHost, toBlogUrl, toCanonicalUrl } from './config';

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

describe('isBlogHost', () => {
  it('returns true for the production blog host', () => {
    expect(isBlogHost(BLOG_HOST)).toBe(true);
    expect(isBlogHost('blog.j4nn.dev')).toBe(true);
  });

  it('returns true for the local dev blog host', () => {
    expect(isBlogHost('blog.localhost')).toBe(true);
  });

  it('matches hostnames case-insensitively', () => {
    expect(isBlogHost('BLOG.J4NN.DEV')).toBe(true);
    expect(isBlogHost('Blog.Localhost')).toBe(true);
  });

  it('returns false for the main site hosts', () => {
    expect(isBlogHost('www.j4nn.dev')).toBe(false);
    expect(isBlogHost('j4nn.dev')).toBe(false);
    expect(isBlogHost('localhost')).toBe(false);
  });

  it('returns false for other subdomains', () => {
    expect(isBlogHost('api.j4nn.dev')).toBe(false);
    expect(isBlogHost('preview.blog.j4nn.dev')).toBe(false);
  });

  it('returns false for empty or undefined input', () => {
    expect(isBlogHost('')).toBe(false);
    expect(isBlogHost(undefined)).toBe(false);
    expect(isBlogHost(null)).toBe(false);
  });
});

describe('toBlogUrl', () => {
  it('returns the blog root URL with trailing slash when slug is omitted', () => {
    expect(toBlogUrl()).toBe(`${SITE_CONFIG.blogUrl}/`);
  });

  it('returns the blog root URL with trailing slash for empty slug or root slash', () => {
    expect(toBlogUrl('')).toBe(`${SITE_CONFIG.blogUrl}/`);
    expect(toBlogUrl('/')).toBe(`${SITE_CONFIG.blogUrl}/`);
    expect(toBlogUrl('///')).toBe(`${SITE_CONFIG.blogUrl}/`);
  });

  it('builds an absolute blog URL for a slug without slashes', () => {
    expect(toBlogUrl('building-this-portfolio')).toBe(
      `${SITE_CONFIG.blogUrl}/building-this-portfolio`,
    );
  });

  it('strips leading and trailing slashes from slug', () => {
    expect(toBlogUrl('/building-this-portfolio')).toBe(
      `${SITE_CONFIG.blogUrl}/building-this-portfolio`,
    );
    expect(toBlogUrl('building-this-portfolio/')).toBe(
      `${SITE_CONFIG.blogUrl}/building-this-portfolio`,
    );
    expect(toBlogUrl('/building-this-portfolio/')).toBe(
      `${SITE_CONFIG.blogUrl}/building-this-portfolio`,
    );
  });

  it('strips query and hash fragments from slug', () => {
    expect(toBlogUrl('building-this-portfolio?x=1#frag')).toBe(
      `${SITE_CONFIG.blogUrl}/building-this-portfolio`,
    );
    expect(toBlogUrl('/building-this-portfolio/?x=1#frag')).toBe(
      `${SITE_CONFIG.blogUrl}/building-this-portfolio`,
    );
  });
});
