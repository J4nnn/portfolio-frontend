/**
 * Renders the Open Graph / Twitter share images (public/og-default.png, public/og-es.png)
 * and the 180x180 Apple touch icon (public/apple-touch-icon.png) from public/favicon.svg.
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
import { SITE_CONFIG, ogImageFor } from '../src/app/core/config';
import { LANGS, LANG_PATH, type AppLang } from '../src/app/core/translations';
import { HERO_I18N } from '../src/app/features/hero/hero.i18n';

const ROOT = join(import.meta.dir, '..');
const STYLES_PATH = join(ROOT, 'src/styles.scss');
const PKG_JSON_PATH = join(ROOT, 'package.json');
const FAVICON_PATH = join(ROOT, 'public/favicon.svg');
const APPLE_TOUCH_ICON_PATH = join(ROOT, 'public/apple-touch-icon.png');
const FONT_CACHE_DIR = join(ROOT, 'node_modules/.cache/og-fonts');

const WIDTH = SITE_CONFIG.defaultOgImageWidth;
const HEIGHT = SITE_CONFIG.defaultOgImageHeight;
const CARD_CONTENT_LEFT = 128;
const CARD_CONTENT_RIGHT = 1072;
const CARD_CONTENT_WIDTH = CARD_CONTENT_RIGHT - CARD_CONTENT_LEFT;
const APPLE_TOUCH_SIZE = 180;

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

function buildRoleMarkup(role: string): string {
  const [rolePrimary, roleSecondary] = role.split('·').map((part) => part.trim());

  // Long roles (like Spanish, 64 chars) overflow the 944px card width at 36px, so
  // break cleanly at the separator onto two balanced lines between name and rule.
  if (roleSecondary && role.length > 52) {
    return `<text
    x="${CARD_CONTENT_LEFT}"
    y="324"
    font-family="${BODY_FONT}"
    font-weight="400"
    font-size="34"
    fill="${tokens.textSecondary}"
  >
    <tspan x="${CARD_CONTENT_LEFT}" dy="0">${escapeXml(rolePrimary)}</tspan>
    <tspan x="${CARD_CONTENT_LEFT}" dy="48">${escapeXml(roleSecondary)}</tspan>
  </text>`;
  }

  const singleLine = roleSecondary
    ? `${escapeXml(rolePrimary)}<tspan dx="12">·</tspan><tspan dx="12">${escapeXml(roleSecondary)}</tspan>`
    : escapeXml(rolePrimary);

  return `<text
    x="${CARD_CONTENT_LEFT}"
    y="334"
    font-family="${BODY_FONT}"
    font-weight="400"
    font-size="36"
    fill="${tokens.textSecondary}"
  >${singleLine}</text>`;
}

function buildOgSvg(lang: AppLang, domain: string): string {
  const { role, location } = HERO_I18N[lang];
  const pillLabel = lang === 'en' ? domain : `${domain}${LANG_PATH[lang]}`;
  // Size the pill generously around the bold 28px label while keeping its right edge at x=1072.
  const pillWidth = Math.max(188, Math.ceil(pillLabel.length * 16 + 52));
  const pillX = CARD_CONTENT_RIGHT - pillWidth;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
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

  <rect x="${CARD_CONTENT_LEFT}" y="132" width="72" height="8" rx="4" fill="${tokens.accent1}" />

  <text
    x="${CARD_CONTENT_LEFT}"
    y="260"
    font-family="${HEADING_FONT}"
    font-weight="400"
    font-size="92"
    fill="${tokens.textPrimary}"
  >${escapeXml(SITE_CONFIG.authorName)}</text>

  ${buildRoleMarkup(role)}

  <line
    x1="${CARD_CONTENT_LEFT}"
    y1="446"
    x2="${CARD_CONTENT_RIGHT}"
    y2="446"
    stroke="${tokens.borderNormal}"
    stroke-width="1.5"
  />

  <g transform="translate(${CARD_CONTENT_LEFT}, 524)">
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

  <g transform="translate(${pillX}, 488)">
    <rect x="0" y="0" width="${pillWidth}" height="52" rx="12" fill="${tokens.accent1}" fill-opacity="0.1" />
    <text
      x="${pillWidth / 2}"
      y="35"
      text-anchor="middle"
      font-family="${BODY_FONT}"
      font-weight="700"
      font-size="28"
      fill="${tokens.accent1}"
    >${escapeXml(pillLabel)}</text>
  </g>
</svg>`;
}

const tokens = readLightTokens();
const fontFiles = await ensureFontFiles();
const domain = new URL(SITE_CONFIG.siteUrl).host.replace(/^www\./, '');

if (CARD_CONTENT_WIDTH <= 0) {
  throw new Error('Invalid OG card content width');
}

for (const lang of LANGS) {
  const outPath = join(ROOT, 'public', ogImageFor(lang).replace(/^\//, ''));
  const resvg = new Resvg(buildOgSvg(lang, domain), {
    font: {
      fontFiles,
      loadSystemFonts: false,
      defaultFontFamily: BODY_FONT,
    },
    background: tokens.bgBaseAlt,
  });

  const png = resvg.render().asPng();
  writeFileSync(outPath, png);
  console.log(`Wrote ${outPath} (${WIDTH}x${HEIGHT}, ${(png.length / 1024).toFixed(1)} kB)`);
}

// Render the 180x180 Apple touch icon from favicon.svg. Fill the square with the
// icon's own dark background so iOS doesn't render rounded-corner transparency as black.
const faviconSvg = readFileSync(FAVICON_PATH, 'utf8');
const faviconBgMatch = faviconSvg.match(/<rect[^>]*fill="(#[0-9a-fA-F]{6})"/);
const appleTouchResvg = new Resvg(faviconSvg, {
  fitTo: { mode: 'width', value: APPLE_TOUCH_SIZE },
  ...(faviconBgMatch ? { background: faviconBgMatch[1] } : {}),
});
const appleTouchPng = appleTouchResvg.render().asPng();
writeFileSync(APPLE_TOUCH_ICON_PATH, appleTouchPng);
console.log(
  `Wrote ${APPLE_TOUCH_ICON_PATH} (${APPLE_TOUCH_SIZE}x${APPLE_TOUCH_SIZE}, ${(appleTouchPng.length / 1024).toFixed(1)} kB)`,
);
