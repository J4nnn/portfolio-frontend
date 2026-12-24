/**
 * Renders public/og-default.png — the default 1200x630 Open Graph / Twitter
 * share image referenced by SITE_CONFIG.defaultOgImage and src/index.html.
 *
 * Run manually whenever branding, copy or theme tokens change:
 *
 *   bun run generate:og
 *
 * Colors are the light theme's Gruvbox Material values, read from the --gruvbox-*
 * custom properties in src/styles.scss. Fonts are the site's: Jaini Purva for the
 * name, IBM Plex Sans for the rest.
 *
 * Font format note:
 * The @fontsource packages only ship WOFF/WOFF2 (and the variable ones only
 * variable WOFF2), and @resvg/resvg-js 2.6.2 only accepts uncompressed static
 * TrueType/OpenType via `font.fontFiles`. So this script fetches the matching
 * static TTFs from Fontsource's CDN (pinned to the exact versions of the packages
 * in package.json) on first run and caches them under
 * node_modules/.cache/og-fonts.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { SITE_CONFIG } from '../src/app/core/config';
import { HERO_I18N } from '../src/app/features/hero/hero.i18n';

const ROOT = join(import.meta.dir, '..');
const OUT_PATH = join(ROOT, 'public', SITE_CONFIG.defaultOgImage.replace(/^\//, ''));
const STYLES_PATH = join(ROOT, 'src/styles.scss');
const PKG_JSON_PATH = join(ROOT, 'package.json');
const FONT_CACHE_DIR = join(ROOT, 'node_modules/.cache/og-fonts');

const WIDTH = SITE_CONFIG.defaultOgImageWidth;
const HEIGHT = SITE_CONFIG.defaultOgImageHeight;

const HEADING_FONT = 'Jaini Purva';
const BODY_FONT = 'IBM Plex Sans';
const FONTS = [
  { name: 'jaini-purva', pkg: '@fontsource/jaini-purva', weight: 400 },
  { name: 'ibm-plex-sans', pkg: '@fontsource-variable/ibm-plex-sans', weight: 400 },
  { name: 'ibm-plex-sans', pkg: '@fontsource-variable/ibm-plex-sans', weight: 700 },
] as const;

interface OgTokens {
  bgBase: string;
  bgBaseAlt: string;
  textPrimary: string;
  textSecondary: string;
  accent1: string;
  borderNormal: string;
}

/**
 * Same mapping as src/styles.scss. The light palette is declared first there, so the
 * first match of each name is the light value.
 */
function readLightTokens(): OgTokens {
  const css = readFileSync(STYLES_PATH, 'utf8');
  const gruvbox = (name: string): string => {
    const match = css.match(new RegExp(`--gruvbox-${name}:\\s*(#[0-9a-fA-F]{6});`));
    if (!match) {
      throw new Error(`Missing --gruvbox-${name} in ${STYLES_PATH}`);
    }
    return match[1];
  };

  return {
    bgBase: gruvbox('bg0'),
    bgBaseAlt: gruvbox('bg1'),
    textPrimary: gruvbox('fg1'),
    textSecondary: gruvbox('fg0'),
    accent1: gruvbox('accent'),
    borderNormal: gruvbox('bg4'),
  };
}

async function ensureFontFiles(): Promise<string[]> {
  const pkg = JSON.parse(readFileSync(PKG_JSON_PATH, 'utf8')) as {
    dependencies?: Record<string, string>;
  };
  mkdirSync(FONT_CACHE_DIR, { recursive: true });

  const paths: string[] = [];
  for (const { name, pkg: pkgName, weight } of FONTS) {
    const version = pkg.dependencies?.[pkgName];
    if (!version) {
      throw new Error(`${pkgName} is not a dependency in package.json`);
    }
    const filePath = join(FONT_CACHE_DIR, `${name}-${version}-latin-${weight}-normal.ttf`);
    if (!existsSync(filePath)) {
      const url = `https://cdn.jsdelivr.net/fontsource/fonts/${name}@${version}/latin-${weight}-normal.ttf`;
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

const tokens = readLightTokens();
const fontFiles = await ensureFontFiles();

const domain = new URL(SITE_CONFIG.siteUrl).host.replace(/^www\./, '');
const [rolePrimary, roleSecondary] = HERO_I18N.en.role.split('·').map((part) => part.trim());
const location = HERO_I18N.en.location;

const roleMarkup = roleSecondary
  ? `${escapeXml(rolePrimary)}<tspan dx="12">·</tspan><tspan dx="12">${escapeXml(roleSecondary)}</tspan>`
  : escapeXml(rolePrimary);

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
    font-family="${HEADING_FONT}"
    font-weight="400"
    font-size="92"
    fill="${tokens.textPrimary}"
  >${escapeXml(SITE_CONFIG.authorName)}</text>

  <text
    x="128"
    y="334"
    font-family="${BODY_FONT}"
    font-weight="400"
    font-size="36"
    fill="${tokens.textSecondary}"
  >${roleMarkup}</text>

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
      font-family="${BODY_FONT}"
      font-weight="400"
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
      font-family="${BODY_FONT}"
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
    defaultFontFamily: BODY_FONT,
  },
  background: tokens.bgBaseAlt,
});

const png = resvg.render().asPng();
writeFileSync(OUT_PATH, png);
console.log(`Wrote ${OUT_PATH} (${WIDTH}x${HEIGHT}, ${(png.length / 1024).toFixed(1)} kB)`);
