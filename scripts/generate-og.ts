/**
 * Renders public/og-default.png — the branded fallback social-share banner
 * used whenever a page has no more specific og:image: SITE_CONFIG.defaultOgImage,
 * read by app.ts (site default) and BlogPost.applySeo (a post with no
 * `coverImage`); src/index.html hardcodes the same path for the prerendered
 * shell (see the SEO invariant in CLAUDE.md — keep both in sync by hand).
 *
 * X/LinkedIn/Discord do not reliably render SVG og:image, so the artwork is
 * authored as SVG below and rasterised to a PNG with @resvg/resvg-js.
 *
 * This is a committed static asset, not part of `prebuild` — it only needs
 * regenerating when the branding (colors, copy, fonts) changes:
 *
 *   bun run generate:og
 */

import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { Resvg } from '@resvg/resvg-js';
import { SITE_CONFIG } from '../src/app/core/config';

const ROOT = join(import.meta.dir, '..');
const OUT_PATH = join(ROOT, 'public', SITE_CONFIG.defaultOgImage);

const WIDTH = SITE_CONFIG.defaultOgImageWidth;
const HEIGHT = SITE_CONFIG.defaultOgImageHeight;
const MARGIN = 84;

// Colors pulled from the [data-theme='dark'] M3 tokens in src/styles.scss —
// a dark card reads better as a link preview thumbnail than the light theme,
// and it's the same palette the site itself uses at night.
const COLOR = {
  surface: 'rgb(18, 18, 18)',
  surfaceContainerHigh: 'rgb(40, 40, 40)',
  onSurface: 'rgb(228, 228, 228)',
  onSurfaceVariant: 'rgb(196, 196, 196)',
  primary: 'rgb(255, 140, 130)',
  primaryContainer: 'rgb(115, 15, 15)',
} as const;

// Self-hosted fonts, same @fontsource files src/styles.scss imports for the
// live site (see FONT NOTE below re: Crimson Pro).
const FONT_DIR = join(ROOT, 'node_modules/@fontsource');
const fontBuffers = [
  join(FONT_DIR, 'space-grotesk/files/space-grotesk-latin-600-normal.woff2'),
  join(FONT_DIR, 'space-grotesk/files/space-grotesk-latin-500-normal.woff2'),
  join(FONT_DIR, 'space-grotesk/files/space-grotesk-latin-400-normal.woff2'),
  join(FONT_DIR, 'jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2'),
].map((p) => readFileSync(p));

// FONT NOTE: the site's brand serif (Crimson Pro, used for the navbar/hero
// wordmark) is a CFF-outline font, and @resvg/resvg-js 2.6.2's bundled font
// parser cannot render it on this platform — every glyph silently comes out
// as a generic rounded sans instead of the real serif letterforms (confirmed
// with an isolated single-glyph render, not just visual guesswork). Rather
// than ship that wrong output, the wordmark below uses Space Grotesk — the
// site's *other* self-hosted font (its `plain-family` token), not a generic
// system default — at a bold weight for hierarchy. See the worker report for
// the full investigation; this is a deliberate, disclosed substitution.

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Crude greedy word-wrap using an average glyph-width estimate — good enough for a one-shot static render, not a general text layout engine. */
function wrapText(text: string, fontSize: number, maxWidth: number): string[] {
  const avgCharWidth = fontSize * 0.56;
  const maxChars = Math.max(1, Math.floor(maxWidth / avgCharWidth));
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** A small 6-spoke sparkle/asterisk mark, echoing the `asterisk` mat-icon next to the wordmark in the navbar/footer brand lockup. */
function asterisk(cx: number, cy: number, radius: number, color: string): string {
  const spokes = [0, 60, 120].map((deg) => {
    const rad = (deg * Math.PI) / 180;
    const dx = Math.cos(rad) * radius;
    const dy = Math.sin(rad) * radius;
    return `<line x1="${cx - dx}" y1="${cy - dy}" x2="${cx + dx}" y2="${cy + dy}" />`;
  });
  return `<g stroke="${color}" stroke-width="${radius * 0.22}" stroke-linecap="round">${spokes.join('')}</g>`;
}

const domain = new URL(SITE_CONFIG.siteUrl).host.replace(/^www\./, '');
// The site's wordmark is just its own domain's first label, capitalized
// ("j4nn.dev" -> "J4nn") — derived, not hardcoded, and matches the navbar
// brand lockup (<mat-icon>asterisk</mat-icon> J4nn).
const handle = domain.split('.')[0];
const wordmark = handle.charAt(0).toUpperCase() + handle.slice(1);
const descriptorLines = wrapText(SITE_CONFIG.feedDescription, 32, WIDTH - MARGIN * 2 - 20);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${COLOR.surface}" />
      <stop offset="100%" stop-color="${COLOR.surfaceContainerHigh}" />
    </linearGradient>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)" />

  <!-- decorative oversized mark, low-opacity, bottom-right -->
  <g opacity="0.16">
    ${asterisk(WIDTH - 150, HEIGHT - 120, 190, COLOR.primaryContainer)}
  </g>

  <!-- brand mark + wordmark -->
  ${asterisk(MARGIN + 34, 156, 34, COLOR.primary)}
  <text
    x="${MARGIN + 92}"
    y="176"
    font-family="Space Grotesk"
    font-weight="600"
    font-size="112"
    fill="${COLOR.onSurface}"
  >${escapeXml(wordmark)}</text>

  <text
    x="${MARGIN}"
    y="248"
    font-family="Space Grotesk"
    font-weight="500"
    font-size="36"
    fill="${COLOR.onSurfaceVariant}"
  >${escapeXml(SITE_CONFIG.authorName)}</text>

  <text font-family="Space Grotesk" font-weight="400" font-size="32" fill="${COLOR.onSurfaceVariant}">
    ${descriptorLines
      .map((line, i) => `<tspan x="${MARGIN}" y="${330 + i * 44}">${escapeXml(line)}</tspan>`)
      .join('')}
  </text>

  <text
    x="${MARGIN}"
    y="${HEIGHT - MARGIN}"
    font-family="JetBrains Mono"
    font-weight="500"
    font-size="30"
    fill="${COLOR.primary}"
  >${escapeXml(`> ${domain}`)}</text>
</svg>`;

const resvg = new Resvg(svg, {
  font: {
    fontBuffers,
    loadSystemFonts: false,
    defaultFontFamily: 'Space Grotesk',
  },
  background: COLOR.surface,
});

const png = resvg.render().asPng();
writeFileSync(OUT_PATH, png);
console.log(`Wrote ${OUT_PATH} (${WIDTH}x${HEIGHT}, ${(png.length / 1024).toFixed(1)} kB)`);
