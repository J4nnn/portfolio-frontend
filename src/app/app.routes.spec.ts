import { routes, blogRoutes, routesForCurrentHost } from './app.routes';

describe('app.routes', () => {
  describe('routes table (canonical)', () => {
    it('has expected canonical route paths', () => {
      const paths = routes.map((r) => r.path);
      expect(paths).toEqual(['', 'blog', 'blog/:slug', '**']);
    });
  });

  describe('blogRoutes table', () => {
    it('has expected blog route paths without /blog prefix', () => {
      const paths = blogRoutes.map((r) => r.path);
      expect(paths).toEqual(['', ':slug', '**']);
    });
  });

  describe('routesForCurrentHost', () => {
    it('returns blogRoutes for blog.j4nn.dev', () => {
      expect(routesForCurrentHost('blog.j4nn.dev')).toBe(blogRoutes);
    });

    it('returns blogRoutes for blog.localhost', () => {
      expect(routesForCurrentHost('blog.localhost')).toBe(blogRoutes);
    });

    it('returns canonical routes for main site domains', () => {
      expect(routesForCurrentHost('www.j4nn.dev')).toBe(routes);
      expect(routesForCurrentHost('j4nn.dev')).toBe(routes);
      expect(routesForCurrentHost('localhost')).toBe(routes);
    });

    it('returns canonical routes for empty or unknown hostnames', () => {
      expect(routesForCurrentHost('')).toBe(routes);
      expect(routesForCurrentHost('other.j4nn.dev')).toBe(routes);
    });
  });
});
