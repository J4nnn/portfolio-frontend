/**
 * Generates ATS-friendly, single-page US Letter CV PDFs (public/cv-en.pdf and
 * public/cv-es.pdf) directly from the portfolio's TypeScript dictionaries using
 * pure PDF 1.4 Type1 fonts (Helvetica / Helvetica-Bold / Helvetica-Oblique) with
 * WinAnsiEncoding and zero external dependencies.
 *
 * Run manually whenever CV content or light theme accent colors change:
 *
 *   bun run generate:cv
 *
 * No phone number is ever included.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_CONFIG, cvPathFor } from '../src/app/core/config';
import { LANGS, LANG_PATH, type AppLang } from '../src/app/core/translations';
import { ABOUT_I18N } from '../src/app/features/about/about.i18n';
import { EXPERIENCE_I18N } from '../src/app/features/experience/experience.i18n';
import { HERO_I18N } from '../src/app/features/hero/hero.i18n';
import { PROJECTS_I18N } from '../src/app/features/projects/projects.i18n';
import { SKILL_CATEGORIES, SKILLS_I18N } from '../src/app/features/skills/skills.i18n';

const ROOT = join(import.meta.dir, '..');
const STYLES_PATH = join(ROOT, 'src/styles.scss');

// US Letter in PDF points (72 pt = 1 in).
const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN_X = 44;
const MARGIN_BOTTOM = 28;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
// Standard Type1 Helvetica is often substituted by wider sans-serifs (e.g. DejaVu Sans)
// in PDF viewers without core fonts. Wrapping and right-alignment account for that width
// headroom so lines never clip past the right rule regardless of the viewer's fallback font.
const WIDTH_SAFETY = 1.14;
const WRAP_WIDTH = CONTENT_WIDTH / WIDTH_SAFETY;

type FontKey = 'F1' | 'F2' | 'F3';
type Rgb = readonly [number, number, number];

interface CvTokens {
  accent: Rgb;
  heading: Rgb;
  body: Rgb;
  muted: Rgb;
  rule: Rgb;
}

interface LinkAnnotation {
  rect: readonly [number, number, number, number];
  uri: string;
}

interface CvLabels {
  summary: string;
  facts: string;
  subject: string;
}

const CV_LABELS: Record<AppLang, CvLabels> = {
  en: {
    summary: 'Summary',
    facts: 'Education, Languages & Award',
    subject: 'Curriculum Vitae (English)',
  },
  es: {
    summary: 'Perfil',
    facts: 'Educación, Idiomas y Reconocimiento',
    subject: 'Hoja de Vida (Español)',
  },
};

// CP1252 / WinAnsi code points for non-ASCII characters above 0xFF (Latin-1 0xA0..0xFF maps 1:1).
const WIN_ANSI_EXTRA: Record<string, number> = {
  '€': 0x80,
  '‚': 0x82,
  '…': 0x85,
  '†': 0x86,
  '‡': 0x87,
  '‰': 0x89,
  '‹': 0x8b,
  '‘': 0x91,
  '’': 0x92,
  '“': 0x93,
  '”': 0x94,
  '•': 0x95,
  '–': 0x96,
  '—': 0x97,
  '™': 0x99,
  '›': 0x9b,
};

// Adobe Core 14 Helvetica / Helvetica-Bold glyph advance widths (units per 1000 em).
const HELVETICA_WIDTHS: Record<string, number> = {
  ' ': 278,
  '!': 278,
  '"': 355,
  '#': 556,
  $: 556,
  '%': 889,
  '&': 667,
  "'": 191,
  '(': 333,
  ')': 333,
  '*': 389,
  '+': 584,
  ',': 278,
  '-': 333,
  '.': 278,
  '/': 278,
  '0': 556,
  '1': 556,
  '2': 556,
  '3': 556,
  '4': 556,
  '5': 556,
  '6': 556,
  '7': 556,
  '8': 556,
  '9': 556,
  ':': 278,
  ';': 278,
  '<': 584,
  '=': 584,
  '>': 584,
  '?': 556,
  '@': 1015,
  A: 667,
  B: 667,
  C: 722,
  D: 722,
  E: 667,
  F: 611,
  G: 778,
  H: 722,
  I: 278,
  J: 500,
  K: 667,
  L: 556,
  M: 833,
  N: 722,
  O: 778,
  P: 667,
  Q: 778,
  R: 722,
  S: 667,
  T: 611,
  U: 722,
  V: 667,
  W: 944,
  X: 667,
  Y: 667,
  Z: 611,
  '[': 278,
  '\\': 278,
  ']': 278,
  '^': 469,
  _: 556,
  '`': 333,
  a: 556,
  b: 556,
  c: 500,
  d: 556,
  e: 556,
  f: 278,
  g: 556,
  h: 556,
  i: 222,
  j: 222,
  k: 500,
  l: 222,
  m: 833,
  n: 556,
  o: 556,
  p: 556,
  q: 556,
  r: 333,
  s: 500,
  t: 278,
  u: 556,
  v: 500,
  w: 722,
  x: 500,
  y: 500,
  z: 500,
  '{': 334,
  '|': 260,
  '}': 334,
  '~': 584,
  '¡': 333,
  '©': 737,
  '·': 278,
  '¿': 611,
  '‘': 222,
  '’': 222,
  '“': 333,
  '”': 333,
  '•': 350,
  '–': 556,
  '—': 1000,
  '…': 1000,
};

const HELVETICA_BOLD_WIDTHS: Record<string, number> = {
  ' ': 278,
  '!': 333,
  '"': 474,
  '#': 556,
  $: 556,
  '%': 889,
  '&': 722,
  "'": 238,
  '(': 333,
  ')': 333,
  '*': 389,
  '+': 584,
  ',': 278,
  '-': 333,
  '.': 278,
  '/': 278,
  '0': 556,
  '1': 556,
  '2': 556,
  '3': 556,
  '4': 556,
  '5': 556,
  '6': 556,
  '7': 556,
  '8': 556,
  '9': 556,
  ':': 333,
  ';': 333,
  '<': 584,
  '=': 584,
  '>': 584,
  '?': 611,
  '@': 975,
  A: 722,
  B: 722,
  C: 722,
  D: 722,
  E: 667,
  F: 611,
  G: 778,
  H: 722,
  I: 278,
  J: 556,
  K: 722,
  L: 611,
  M: 833,
  N: 722,
  O: 778,
  P: 667,
  Q: 778,
  R: 722,
  S: 667,
  T: 611,
  U: 722,
  V: 667,
  W: 944,
  X: 667,
  Y: 667,
  Z: 611,
  '[': 333,
  '\\': 278,
  ']': 333,
  '^': 584,
  _: 556,
  '`': 333,
  a: 556,
  b: 611,
  c: 556,
  d: 611,
  e: 556,
  f: 333,
  g: 611,
  h: 611,
  i: 278,
  j: 278,
  k: 556,
  l: 278,
  m: 889,
  n: 611,
  o: 611,
  p: 611,
  q: 611,
  r: 389,
  s: 556,
  t: 333,
  u: 611,
  v: 556,
  w: 778,
  x: 556,
  y: 556,
  z: 556,
  '{': 389,
  '|': 280,
  '}': 389,
  '~': 584,
  '¡': 333,
  '©': 737,
  '·': 278,
  '¿': 611,
  '‘': 278,
  '’': 278,
  '“': 500,
  '”': 500,
  '•': 350,
  '–': 556,
  '—': 1000,
  '…': 1000,
};

function hexToRgb(hex: string): Rgb {
  const value = hex.replace('#', '');
  return [
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255,
  ];
}

function readCvTokens(): CvTokens {
  const css = readFileSync(STYLES_PATH, 'utf8');
  const gruvbox = (name: string): Rgb => {
    const match = css.match(new RegExp(`--gruvbox-${name}:\\s*(#[0-9a-fA-F]{6});`));
    if (!match) {
      throw new Error(`Missing --gruvbox-${name} in ${STYLES_PATH}`);
    }
    return hexToRgb(match[1]);
  };

  return {
    accent: gruvbox('accent'),
    heading: gruvbox('fg1'),
    body: gruvbox('ink'),
    muted: gruvbox('fg0'),
    rule: gruvbox('bg4'),
  };
}

function fmt(n: number): string {
  return Number.isInteger(n) ? `${n}` : n.toFixed(2).replace(/\.?0+$/, '');
}

function fmtColor([r, g, b]: Rgb): string {
  return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)}`;
}

/** Encodes a JS string as a pure-ASCII PDF literal string using WinAnsi octal escapes. */
function pdfString(value: string): string {
  let out = '(';
  for (const char of value) {
    const code = char.codePointAt(0);
    if (code === undefined) continue;

    let byte: number;
    if (code <= 0x7f) {
      byte = code;
    } else if (code in WIN_ANSI_EXTRA || char in WIN_ANSI_EXTRA) {
      byte = WIN_ANSI_EXTRA[char];
    } else if (code >= 0xa0 && code <= 0xff) {
      byte = code;
    } else {
      throw new Error(`Unsupported WinAnsi character "${char}" (U+${code.toString(16)})`);
    }

    if (byte === 0x28 || byte === 0x29 || byte === 0x5c) {
      out += `\\${String.fromCharCode(byte)}`;
    } else if (byte < 0x20 || byte > 0x7e) {
      out += `\\${byte.toString(8).padStart(3, '0')}`;
    } else {
      out += String.fromCharCode(byte);
    }
  }
  return `${out})`;
}

function charWidth(char: string, font: FontKey): number {
  const table = font === 'F2' ? HELVETICA_BOLD_WIDTHS : HELVETICA_WIDTHS;
  if (char in table) return table[char];

  // Accented Latin glyphs share the advance width of their ASCII base character.
  const base = char.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (base.length === 1 && base in table) return table[base];
  return 556;
}

function measureText(text: string, font: FontKey, fontSize: number, charSpace = 0): number {
  if (!text) return 0;
  let total = 0;
  for (const char of text) {
    total += (charWidth(char, font) / 1000) * fontSize;
  }
  if (charSpace !== 0 && text.length > 1) {
    total += charSpace * (text.length - 1);
  }
  return total;
}

function wrapText(text: string, maxWidth: number, font: FontKey, fontSize: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (!current || measureText(candidate, font, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }

  if (current) lines.push(current);
  return lines;
}

interface PageStream {
  ops: string[];
  links: LinkAnnotation[];
}

class PdfBuilder {
  private readonly pages: PageStream[] = [{ ops: [], links: [] }];

  constructor(
    private readonly lang: AppLang,
    private readonly title: string,
    private readonly subject: string,
  ) {}

  private get current(): PageStream {
    return this.pages[this.pages.length - 1];
  }

  get pageCount(): number {
    return this.pages.length;
  }

  newPage(): void {
    this.pages.push({ ops: [], links: [] });
  }

  fillRect(x: number, y: number, w: number, h: number, color: Rgb): void {
    this.current.ops.push(`q ${fmtColor(color)} rg ${fmt(x)} ${fmt(y)} ${fmt(w)} ${fmt(h)} re f Q`);
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, width: number, color: Rgb): void {
    this.current.ops.push(
      `q ${fmt(width)} w ${fmtColor(color)} RG ${fmt(x1)} ${fmt(y1)} m ${fmt(x2)} ${fmt(y2)} l S Q`,
    );
  }

  drawText(
    text: string,
    x: number,
    y: number,
    font: FontKey,
    fontSize: number,
    color: Rgb,
    charSpace = 0,
  ): void {
    // Always set: the spacing outlives the text block, so a heading's would leak into the rest.
    this.current.ops.push(
      `BT /${font} ${fmt(fontSize)} Tf ${fmt(charSpace)} Tc ${fmtColor(color)} rg 1 0 0 1 ${fmt(x)} ${fmt(y)} Tm ${pdfString(text)} Tj ET`,
    );
  }

  drawLink(
    label: string,
    uri: string,
    x: number,
    y: number,
    font: FontKey,
    fontSize: number,
    color: Rgb,
  ): number {
    const width = measureText(label, font, fontSize);
    this.drawText(label, x, y, font, fontSize, color);
    this.drawLine(x, y - 1.4, x + width, y - 1.4, 0.45, color);
    this.current.links.push({
      rect: [x, y - fontSize * 0.25, x + width, y + fontSize * 0.85],
      uri,
    });
    return width;
  }

  build(): Buffer {
    const objects: string[] = [];
    const addObject = (body: string): number => {
      objects.push(body);
      return objects.length;
    };

    const catalogId = addObject('');
    const pagesId = addObject('');
    const f1Id = addObject(
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    );
    const f2Id = addObject(
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    );
    const f3Id = addObject(
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>',
    );

    const pageIds: number[] = [];
    for (const page of this.pages) {
      const stream = page.ops.join('\n');
      const contentId = addObject(
        `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`,
      );

      const annotIds = page.links.map((link) => {
        const [x1, y1, x2, y2] = link.rect.map(fmt);
        return addObject(
          `<< /Type /Annot /Subtype /Link /Rect [${x1} ${y1} ${x2} ${y2}] /Border [0 0 0] /A << /Type /Action /S /URI /URI ${pdfString(link.uri)} >> >>`,
        );
      });

      const annotsEntry = annotIds.length
        ? ` /Annots [${annotIds.map((id) => `${id} 0 R`).join(' ')}]`
        : '';

      const pageId = addObject(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${f1Id} 0 R /F2 ${f2Id} 0 R /F3 ${f3Id} 0 R >> >> /Contents ${contentId} 0 R${annotsEntry} >>`,
      );
      pageIds.push(pageId);
    }

    objects[catalogId - 1] =
      `<< /Type /Catalog /Pages ${pagesId} 0 R /Lang ${pdfString(this.lang)} >>`;
    objects[pagesId - 1] =
      `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

    const infoId = addObject(
      `<< /Title ${pdfString(this.title)} /Author ${pdfString(SITE_CONFIG.authorName)} /Subject ${pdfString(this.subject)} /Creator ${pdfString('scripts/generate-cv.ts')} /Producer ${pdfString('portfolio-frontend')} >>`,
    );

    const chunks: string[] = ['%PDF-1.4\n'];
    const offsets: number[] = [0];
    let cursor = Buffer.byteLength(chunks[0], 'latin1');

    objects.forEach((body, index) => {
      offsets.push(cursor);
      const entry = `${index + 1} 0 obj\n${body}\nendobj\n`;
      chunks.push(entry);
      cursor += Buffer.byteLength(entry, 'latin1');
    });

    const xrefOffset = cursor;
    chunks.push(`xref\n0 ${objects.length + 1}\n`);
    chunks.push('0000000000 65535 f \n');
    for (let i = 1; i <= objects.length; i++) {
      chunks.push(`${offsets[i].toString().padStart(10, '0')} 00000 n \n`);
    }

    chunks.push(
      `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
    );

    return Buffer.from(chunks.join(''), 'latin1');
  }
}

function buildContactItems(lang: AppLang): { label: string; uri: string }[] {
  const siteHost = new URL(SITE_CONFIG.siteUrl).host.replace(/^www\./, '');
  const siteLabel = lang === 'en' ? siteHost : `${siteHost}${LANG_PATH[lang]}`;
  const siteUri = `${SITE_CONFIG.siteUrl}${LANG_PATH[lang]}`;
  const githubLabel = SITE_CONFIG.githubUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  const linkedinLabel = SITE_CONFIG.linkedinUrl
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/\/$/, '');

  return [
    { label: siteLabel, uri: siteUri },
    { label: SITE_CONFIG.email, uri: `mailto:${SITE_CONFIG.email}` },
    { label: githubLabel, uri: SITE_CONFIG.githubUrl },
    { label: linkedinLabel, uri: SITE_CONFIG.linkedinUrl },
  ];
}

function renderCv(
  lang: AppLang,
  tokens: CvTokens,
): { buffer: Buffer; finalY: number; pages: number } {
  const labels = CV_LABELS[lang];
  const hero = HERO_I18N[lang];
  const about = ABOUT_I18N[lang];
  const experience = EXPERIENCE_I18N[lang];
  const projects = PROJECTS_I18N[lang];
  const skills = SKILLS_I18N[lang];

  const doc = new PdfBuilder(
    lang,
    `${SITE_CONFIG.authorName} — CV (${lang.toUpperCase()})`,
    labels.subject,
  );

  const ensureSpace = (y: number, needed: number): number => {
    if (y - needed >= MARGIN_BOTTOM) return y;
    doc.newPage();
    doc.fillRect(0, PAGE_HEIGHT - 5, PAGE_WIDTH, 5, tokens.accent);
    return PAGE_HEIGHT - 42;
  };

  const drawSectionHeading = (y: number, heading: string): number => {
    const nextY = ensureSpace(y, 34);
    const label = heading.toUpperCase();
    doc.drawText(label, MARGIN_X, nextY, 'F2', 8.3, tokens.accent, 0.7);
    doc.drawLine(MARGIN_X, nextY - 3.5, MARGIN_X + CONTENT_WIDTH, nextY - 3.5, 0.75, tokens.rule);
    return nextY - 13.5;
  };

  const drawRightText = (text: string, y: number, font: FontKey, fontSize: number, color: Rgb) => {
    const reservedWidth = measureText(text, font, fontSize) * WIDTH_SAFETY;
    doc.drawText(text, MARGIN_X + CONTENT_WIDTH - reservedWidth, y, font, fontSize, color);
  };

  // Top accent band spanning the full sheet width.
  doc.fillRect(0, PAGE_HEIGHT - 5.5, PAGE_WIDTH, 5.5, tokens.accent);

  // Header.
  let y = PAGE_HEIGHT - 34;
  doc.drawText(SITE_CONFIG.authorName, MARGIN_X, y, 'F2', 21, tokens.heading);
  y -= 14;
  doc.drawText(hero.role, MARGIN_X, y, 'F1', 9.2, tokens.muted);
  y -= 12.5;

  // Location + clickable contact line.
  const metaSize = 7.9;
  const separator = '  ·  ';
  const sepWidth = measureText(separator, 'F1', metaSize) * WIDTH_SAFETY;
  let x = MARGIN_X;
  doc.drawText(hero.location, x, y, 'F1', metaSize, tokens.body);
  x += measureText(hero.location, 'F1', metaSize) * 1.08;

  for (const item of buildContactItems(lang)) {
    doc.drawText(separator, x, y, 'F1', metaSize, tokens.muted);
    x += sepWidth;
    x += doc.drawLink(item.label, item.uri, x, y, 'F1', metaSize, tokens.accent) * 1.05;
  }

  y -= 8;
  doc.drawLine(MARGIN_X, y, MARGIN_X + CONTENT_WIDTH, y, 0.85, tokens.rule);
  y -= 14;

  // Summary (About paragraphs).
  y = drawSectionHeading(y, labels.summary);
  for (const paragraph of about.paragraphs) {
    const lines = wrapText(paragraph, WRAP_WIDTH, 'F1', 8.1);
    y = ensureSpace(y, lines.length * 10.4);
    for (const line of lines) {
      doc.drawText(line, MARGIN_X, y, 'F1', 8.1, tokens.body);
      y -= 10.4;
    }
    y -= 1.5;
  }
  y -= 6;

  // Experience (organization on its own line, matching Projects, so font fallback never overlaps).
  y = drawSectionHeading(y, experience.title);
  for (let i = 0; i < experience.roles.length; i++) {
    const role = experience.roles[i];
    const descLines = wrapText(role.description, WRAP_WIDTH, 'F1', 7.9);
    const blockHeight = 19 + descLines.length * 9.8 + (role.tags.length ? 8.5 : 0);
    y = ensureSpace(y, blockHeight);

    const dateText = `${role.start} ${experience.dateSeparator} ${role.end}`;
    doc.drawText(role.title, MARGIN_X, y, 'F2', 8.6, tokens.heading);
    drawRightText(dateText, y, 'F1', 7.7, tokens.muted);
    y -= 9.5;

    doc.drawText(role.organization, MARGIN_X, y, 'F3', 7.7, tokens.muted);
    y -= 9.8;

    for (const line of descLines) {
      doc.drawText(line, MARGIN_X, y, 'F1', 7.9, tokens.body);
      y -= 9.8;
    }

    if (role.tags.length) {
      doc.drawText(role.tags.join(' · '), MARGIN_X, y, 'F3', 7.2, tokens.muted);
      y -= 8.5;
    }

    if (i < experience.roles.length - 1) y -= 4.5;
  }
  y -= 7;

  // Projects.
  y = drawSectionHeading(y, projects.title);
  for (let i = 0; i < projects.projects.length; i++) {
    const project = projects.projects[i];
    const descLines = wrapText(project.description, WRAP_WIDTH, 'F1', 7.9);
    const endLabel = project.end ? project.end.label : project.ongoing;
    const dateText = endLabel
      ? `${project.start.label} ${experience.dateSeparator} ${endLabel}`
      : project.start.label;
    const blockHeight = 19 + descLines.length * 9.8 + (project.tags.length ? 8.5 : 0);
    y = ensureSpace(y, blockHeight);

    doc.drawText(project.title, MARGIN_X, y, 'F2', 8.6, tokens.heading);
    drawRightText(dateText, y, 'F1', 7.7, tokens.muted);
    y -= 9.5;

    doc.drawText(project.context, MARGIN_X, y, 'F3', 7.7, tokens.muted);
    y -= 9.8;

    for (const line of descLines) {
      doc.drawText(line, MARGIN_X, y, 'F1', 7.9, tokens.body);
      y -= 9.8;
    }

    if (project.tags.length) {
      doc.drawText(project.tags.join(' · '), MARGIN_X, y, 'F3', 7.2, tokens.muted);
      y -= 8.5;
    }

    if (i < projects.projects.length - 1) y -= 4.5;
  }
  y -= 7;

  // Skills.
  y = drawSectionHeading(y, skills.title);
  const labelColumn = 104;
  const valueWrapWidth = (CONTENT_WIDTH - labelColumn) / WIDTH_SAFETY;
  for (const category of SKILL_CATEGORIES) {
    const categoryLabel = `${skills.categories[category.id]}:`;
    const itemsText = category.items.map((item) => item.name).join(', ');
    const lines = wrapText(itemsText, valueWrapWidth, 'F1', 8);
    y = ensureSpace(y, lines.length * 10.6);

    doc.drawText(categoryLabel, MARGIN_X, y, 'F2', 7.9, tokens.heading);
    for (const line of lines) {
      doc.drawText(line, MARGIN_X + labelColumn, y, 'F1', 8, tokens.body);
      y -= 10.6;
    }
  }
  y -= 6;

  // Education, Languages & Award (from ABOUT_I18N facts).
  y = drawSectionHeading(y, labels.facts);
  for (const fact of about.facts) {
    const factValue = fact.detail ? `${fact.value} · ${fact.detail}` : fact.value;
    const lines = wrapText(factValue, valueWrapWidth, 'F1', 8);
    y = ensureSpace(y, lines.length * 10.6);

    doc.drawText(`${fact.label}:`, MARGIN_X, y, 'F2', 7.9, tokens.heading);
    for (const line of lines) {
      doc.drawText(line, MARGIN_X + labelColumn, y, 'F1', 8, tokens.body);
      y -= 10.6;
    }
  }

  return { buffer: doc.build(), finalY: y, pages: doc.pageCount };
}

const tokens = readCvTokens();

for (const lang of LANGS) {
  const { buffer, finalY, pages } = renderCv(lang, tokens);
  const outPath = join(ROOT, 'public', cvPathFor(lang).replace(/^\//, ''));
  writeFileSync(outPath, buffer);
  console.log(
    `Wrote ${outPath} (${pages} page${pages === 1 ? '' : 's'}, bottom y=${fmt(finalY)}pt, ${(buffer.length / 1024).toFixed(1)} kB)`,
  );
  if (pages > 1) {
    console.warn(`Warning: ${outPath} spilled onto ${pages} pages.`);
  }
}
