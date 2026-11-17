/**
 * Renders public/og-default.png — the default 1200x630 Open Graph / Twitter
 * share image referenced by SITE_CONFIG.defaultOgImage and src/index.html.
 *
 * Run manually whenever branding, copy or theme tokens change:
 *
 *   bun run generate:og
 *
 * Font format note:
 * The app self-hosts @fontsource-variable/manrope, whose npm package only ships
 * WOFF2 files (node_modules/@fontsource-variable/manrope/files/*.woff2).
 * @resvg/resvg-js 2.6.2 (backed by Rust's fontdb/ttf-parser) only accepts
 * uncompressed TrueType/OpenType (.ttf/.otf) files via `font.fontFiles` and
 * rejects WOFF2 with `Failed to load a font face ... cause malformed font`
 * (and silently ignores the undocumented `fontBuffers` key). To render genuine
 * Manrope across weights (500, 700, 800), this script fetches the matching
 * static TTF weights from Fontsource's CDN (pinned to the exact version in
 * package.json) on first run and caches them under node_modules/.cache/manrope.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { Resvg } from '@resvg/resvg-js';
import { SITE_CONFIG } from '../src/app/core/config';
import { HERO_I18N } from '../src/app/features/hero/hero.i18n';

const ROOT = join(import.meta.dir, '..');
const OUT_PATH = join(ROOT, 'public', SITE_CONFIG.defaultOgImage.replace(/^\//, ''));
const THEME_CSS_PATH = join(ROOT, 'node_modules/@taiga-ui/styles/taiga-ui-theme.css');
const PKG_JSON_PATH = join(ROOT, 'package.json');
const FONT_CACHE_DIR = join(ROOT, 'node_modules/.cache/manrope');

const WIDTH = SITE_CONFIG.defaultOgImageWidth;
const HEIGHT = SITE_CONFIG.defaultOgImageHeight;
const WEIGHTS = [500, 700, 800] as const;

interface TaigaLightTokens {
  bgBase: string;
  bgBaseAlt: string;
  textPrimary: string;
  textSecondary: string;
  accent1: string;
  borderNormal: string;
}

/**
 * Reads the actual light-theme token values from
 * node_modules/@taiga-ui/styles/taiga-ui-theme.css:
 *   --tui-background-base: #fff
 *   --tui-background-base-alt: #f6f6f6
 *   --tui-text-primary: #1b1f3b
 *   --tui-text-secondary: rgba(27, 31, 59, 0.65)
 *   --tui-background-accent-1: #526ed3
 *   --tui-border-normal: rgba(0, 0, 0, 0.1)
 */
function readTaigaLightTokens(): TaigaLightTokens {
  const css = readFileSync(THEME_CSS_PATH, 'utf8');
  const lightBlockMatch = css.match(
    /:root,\s*:host,\s*\[tuiTheme='light'\]\s*\{\s*--tui-background-base:[\s\S]*?\}/,
  );
  if (!lightBlockMatch) {
    throw new Error(`Could not locate light theme block in ${THEME_CSS_PATH}`);
  }
  const block = lightBlockMatch[0];
  const getToken = (name: string): string => {
    const match = block.match(new RegExp(`${name}:\\s*([^;]+);`));
    if (!match) {
      throw new Error(`Missing token ${name} in ${THEME_CSS_PATH}`);
    }
    return match[1].trim();
  };

  return {
    bgBase: getToken('--tui-background-base'),
    bgBaseAlt: getToken('--tui-background-base-alt'),
    textPrimary: getToken('--tui-text-primary'),
    textSecondary: getToken('--tui-text-secondary'),
    accent1: getToken('--tui-background-accent-1'),
    borderNormal: getToken('--tui-border-normal'),
  };
}

async function ensureManropeTtfFiles(): Promise<string[]> {
  const pkg = JSON.parse(readFileSync(PKG_JSON_PATH, 'utf8')) as {
    dependencies?: Record<string, string>;
  };
  const version = pkg.dependencies?.['@fontsource-variable/manrope'] ?? '5.3.0';
  mkdirSync(FONT_CACHE_DIR, { recursive: true });

  const paths: string[] = [];
  for (const weight of WEIGHTS) {
    const filePath = join(FONT_CACHE_DIR, `manrope-${version}-latin-${weight}-normal.ttf`);
    if (!existsSync(filePath)) {
      const url = `https://cdn.jsdelivr.net/fontsource/fonts/manrope@${version}/latin-${weight}-normal.ttf`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
      }
      writeFileSync(filePath, Buffer.from(await response.arrayBuffer()));
    }
    paths.push(filePath);
  }
  return paths;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const tokens = readTaigaLightTokens();
const fontFiles = await ensureManropeTtfFiles();

const domain = new URL(SITE_CONFIG.siteUrl).host.replace(/^www\./, '');
const [rolePrimary, roleSecondary] = HERO_I18N.en.role.split('·').map((part) => part.trim());
const location = HERO_I18N.en.location;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${tokens.bgBaseAlt}" />

  <rect
    x="56"
    y="48"
    width="1088"
    height="534"
    rx="24"
    fill="${tokens.bgBase}"
    stroke="${tokens.borderNormal}"
    stroke-width="1.5"
  />

  <rect x="128" y="132" width="72" height="8" rx="4" fill="${tokens.accent1}" />

  <text
    x="128"
    y="260"
    font-family="Manrope"
    font-weight="800"
    font-size="92"
    fill="${tokens.textPrimary}"
  >${escapeXml(SITE_CONFIG.authorName)}</text>

  <text
    x="128"
    y="334"
    font-family="Manrope"
    font-weight="500"
    font-size="36"
    fill="${tokens.textSecondary}"
  >${escapeXml(rolePrimary)}<tspan dx="12">·</tspan><tspan dx="12">${escapeXml(roleSecondary ?? '')}</tspan></text>

  <line
    x1="128"
    y1="446"
    x2="1072"
    y2="446"
    stroke="${tokens.borderNormal}"
    stroke-width="1.5"
  />

  <g transform="translate(128, 524)">
    <g
      transform="translate(0, -25) scale(1.25)"
      fill="none"
      stroke="${tokens.accent1}"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </g>
    <text
      x="42"
      y="0"
      font-family="Manrope"
      font-weight="500"
      font-size="28"
      fill="${tokens.textSecondary}"
    >${escapeXml(location)}</text>
  </g>

  <g transform="translate(884, 488)">
    <rect x="0" y="0" width="188" height="52" rx="12" fill="${tokens.accent1}" fill-opacity="0.1" />
    <text
      x="94"
      y="35"
      text-anchor="middle"
      font-family="Manrope"
      font-weight="700"
      font-size="28"
      fill="${tokens.accent1}"
    >${escapeXml(domain)}</text>
  </g>
</svg>`;

const resvg = new Resvg(svg, {
  font: {
    fontFiles,
    loadSystemFonts: false,
    defaultFontFamily: 'Manrope',
  },
  background: tokens.bgBaseAlt,
});

const png = resvg.render().asPng();
writeFileSync(OUT_PATH, png);
console.log(`Wrote ${OUT_PATH} (${WIDTH}x${HEIGHT}, ${(png.length / 1024).toFixed(1)} kB)`);
