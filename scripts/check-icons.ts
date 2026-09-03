/**
 * Verifies every Material Symbols ligature used in the app is present in the
 * hand-built font subset defined by ICONS in scripts/subset-icons.py.
 *
 * public/fonts/material-symbols-outlined.woff2 only contains glyphs for the
 * icons listed there — using any other icon name silently renders the
 * literal ligature text (e.g. "school") instead of a glyph. This script scans
 * src/**\/*.html and src/**\/*.ts for icon usages and fails if any of them
 * are missing from that list.
 *
 * Run: bun scripts/check-icons.ts
 */

import { readFileSync, readdirSync } from 'fs';
import { join, relative } from 'path';

const ROOT = join(import.meta.dir, '..');
const SRC_DIR = join(ROOT, 'src');
const SUBSET_SCRIPT = join(ROOT, 'scripts/subset-icons.py');

// Technology/brand logos: inline SVG paths, never rendered through
// <mat-icon>, so they are out of scope for the font subset entirely.
const EXCLUDE = [join(ROOT, 'src/app/features/skills/icons.ts')];

// TS type-annotation keywords that can appear as the value after `icon:` in
// an interface/type declaration (e.g. `icon: string;`) — never real icon
// names, so a match against one of these is ignored rather than reported.
const TYPE_KEYWORDS = new Set([
  'string',
  'number',
  'boolean',
  'any',
  'unknown',
  'void',
  'never',
  'object',
]);

interface IconUsage {
  file: string;
  line: number;
  raw: string;
}

interface Resolved extends IconUsage {
  icon: string;
}

interface Unverifiable extends IconUsage {
  reason: string;
}

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (entry.isFile() && (full.endsWith('.html') || full.endsWith('.ts'))) {
      files.push(full);
    }
  }
  return files;
}

function parseIconsList(): Set<string> {
  const source = readFileSync(SUBSET_SCRIPT, 'utf-8');
  const listMatch = source.match(/ICONS\s*=\s*\[([\s\S]*?)\]/);
  if (!listMatch) {
    throw new Error(`Could not find an ICONS = [...] list in ${relative(ROOT, SUBSET_SCRIPT)}`);
  }
  const names = [...listMatch[1].matchAll(/["']([a-zA-Z_][a-zA-Z0-9_]*)["']/g)].map((m) => m[1]);
  if (names.length === 0) {
    throw new Error(`ICONS list in ${relative(ROOT, SUBSET_SCRIPT)} parsed as empty`);
  }
  return new Set(names);
}

function lineOf(text: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

/** Every quoted string literal appearing anywhere in an expression. */
function quotedLiterals(expr: string): string[] {
  return [...expr.matchAll(/'([^']*)'|"([^"]*)"/g)].map((m) => m[1] ?? m[2]);
}

const SIMPLE_PATH_RE = /^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*$/;

/**
 * Resolves a bare property-access expression like `link.icon` by looking for
 * literal `icon: '...'` assignments in the file that owns the data — the
 * same .ts file for a .html template, or the file itself for an inline
 * @Component template. Returns resolved icon names, or null if the
 * expression isn't a simple dotted path or nothing was found for it.
 */
function resolvePropertyPath(expr: string, currentFile: string): string[] | null {
  if (!SIMPLE_PATH_RE.test(expr)) return null;
  const segments = expr.split('.');
  const propName = segments[segments.length - 1];

  const companionFile = currentFile.endsWith('.html')
    ? currentFile.slice(0, -'.html'.length) + '.ts'
    : currentFile;

  let companionSource: string;
  try {
    companionSource = readFileSync(companionFile, 'utf-8');
  } catch {
    return null;
  }

  const propRe = new RegExp(`\\b${propName}\\s*:\\s*([^,;\\n}]+)`, 'g');
  const values: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = propRe.exec(companionSource))) {
    const raw = match[1].trim();
    if (TYPE_KEYWORDS.has(raw)) continue; // interface/type field, not data
    const literal = raw.match(/^'([^']*)'$|^"([^"]*)"$/);
    if (literal) {
      values.push(literal[1] ?? literal[2]);
    } else {
      // A non-literal value assigned to the same property name (e.g. a
      // lookup into an SVG-path map) — can't resolve statically.
      values.push(`__UNRESOLVED__${raw}`);
    }
  }
  return values.length > 0 ? values : null;
}

const MAT_ICON_RE = /<mat-icon\b[^>]*>([\s\S]*?)<\/mat-icon>/g;
const FONT_ICON_ATTR_RE = /\[?fontIcon\]?\s*=\s*"([^"]*)"/g;

function scanFile(file: string, resolved: Resolved[], unverifiable: Unverifiable[]): void {
  const text = readFileSync(file, 'utf-8');
  const relFile = relative(ROOT, file);

  const handleExpr = (rawExpr: string, index: number, tagRaw: string) => {
    const expr = rawExpr.trim();
    const line = lineOf(text, index);

    // Bare identifier content, e.g. <mat-icon>mail</mat-icon>.
    if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(expr)) {
      resolved.push({ file: relFile, line, raw: tagRaw, icon: expr });
      return;
    }

    // {{ ... }} interpolation.
    const interpolation = expr.match(/^\{\{\s*([\s\S]*?)\s*\}\}$/);
    const inner = interpolation
      ? interpolation[1]
      : expr.startsWith('"')
        ? expr.slice(1, -1)
        : expr;

    const literals = quotedLiterals(inner);
    if (literals.length > 0) {
      for (const icon of literals) resolved.push({ file: relFile, line, raw: tagRaw, icon });
      return;
    }

    const fromProperty = resolvePropertyPath(inner, file);
    if (fromProperty) {
      for (const value of fromProperty) {
        if (value.startsWith('__UNRESOLVED__')) {
          unverifiable.push({
            file: relFile,
            line,
            raw: tagRaw,
            reason: `\`${inner}\` resolves to a non-literal value (${value.slice('__UNRESOLVED__'.length)}) it could not check statically`,
          });
        } else {
          resolved.push({ file: relFile, line, raw: tagRaw, icon: value });
        }
      }
      return;
    }

    unverifiable.push({
      file: relFile,
      line,
      raw: tagRaw,
      reason: `dynamic expression \`${inner}\` could not be resolved to a literal icon name`,
    });
  };

  for (const m of text.matchAll(MAT_ICON_RE)) {
    handleExpr(m[1], m.index ?? 0, m[0]);
  }
  for (const m of text.matchAll(FONT_ICON_ATTR_RE)) {
    handleExpr(m[1], m.index ?? 0, m[0]);
  }
}

function main(): void {
  const icons = parseIconsList();
  const files = walk(SRC_DIR).filter((f) => !EXCLUDE.includes(f));

  const resolved: Resolved[] = [];
  const unverifiable: Unverifiable[] = [];
  for (const file of files) scanFile(file, resolved, unverifiable);

  const missing = resolved.filter((u) => !icons.has(u.icon));

  if (unverifiable.length > 0) {
    console.warn(`⚠ ${unverifiable.length} icon usage(s) could not be verified statically:`);
    for (const u of unverifiable) {
      console.warn(`  ${u.file}:${u.line} — ${u.reason}`);
    }
  }

  if (missing.length > 0) {
    console.error(`✖ ${missing.length} icon(s) used in the app are missing from the font subset:`);
    const seen = new Set<string>();
    for (const u of missing) {
      seen.add(u.icon);
      console.error(`  ${u.file}:${u.line} — "${u.icon}"`);
    }
    console.error(
      `\nAdd ${[...seen].map((i) => `"${i}"`).join(', ')} to ICONS in ` +
        `${relative(ROOT, SUBSET_SCRIPT)}, then regenerate the subset with:\n` +
        `  python3 scripts/subset-icons.py\n` +
        `(needs \`pip install fonttools brotli\`) and commit the updated .woff2.`,
    );
    process.exit(1);
  }

  console.log(
    `✔ All ${resolved.length} icon usage(s) across ${files.length} files are in the font subset` +
      (unverifiable.length > 0 ? ` (${unverifiable.length} unverifiable, see warnings above)` : ''),
  );
}

main();
