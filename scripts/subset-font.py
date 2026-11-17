#!/usr/bin/env python3
"""Rebuild the self-hosted Cascadia Code PL subsets in public/fonts/.

Cascadia Code is not on npm in its PL (Powerline) flavour, so the woff2 files
are built from Microsoft's GitHub release and committed:

    curl -LO https://github.com/microsoft/cascadia-code/releases/download/v2407.24/CascadiaCode-2407.24.zip
    unzip CascadiaCode-2407.24.zip -d cascadia
    pip install fonttools==4.60.1 brotli
    python3 scripts/subset-font.py cascadia/ttf

The output keeps the variable `wght` axis (200-700) and every OpenType
feature, so Cascadia's programming ligatures still work. Only the code points
below survive; a character outside them falls back to the next font in the
`--font-mono` stack. Add a range here and rerun when the UI needs a new glyph.
"""

import sys
from pathlib import Path

from fontTools import subset

UNICODES = [
    "U+0020-007E",  # Basic Latin
    "U+00A0-00FF",  # Latin-1 Supplement (á é í ó ú ñ ¿ ¡ ...)
    "U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC",
    "U+2010-2027,U+2030-203A",  # dashes, quotes, bullets, ellipsis
    "U+20AC",  # euro
    "U+2190-21FF",  # arrows (→ ↗ ...)
    "U+2500-257F",  # box drawing
    "U+2580-259F",  # block elements
    "U+25A0-25FF",  # geometric shapes (■ ● ...)
    "U+2713-2717,U+276F",  # check marks, ❯ prompt chevron
    "U+2800-28FF",  # braille (spinner frames)
    "U+E0A0-E0A3,U+E0B0-E0D4",  # Powerline
]

FONTS = {
    "CascadiaCodePL.ttf": "cascadia-code-pl.woff2",
    "CascadiaCodePLItalic.ttf": "cascadia-code-pl-italic.woff2",
}


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("usage: subset-font.py <path to the release's ttf/ directory>")
    src_dir = Path(sys.argv[1])
    out_dir = Path(__file__).resolve().parent.parent / "public" / "fonts"
    out_dir.mkdir(parents=True, exist_ok=True)

    for src_name, out_name in FONTS.items():
        src = src_dir / src_name
        out = out_dir / out_name
        subset.main(
            [
                str(src),
                f"--unicodes={','.join(UNICODES)}",
                "--layout-features=*",
                "--flavor=woff2",
                "--no-hinting",
                "--desubroutinize",
                f"--output-file={out}",
            ]
        )
        print(f"{out.relative_to(out_dir.parent.parent)}: {out.stat().st_size / 1024:.1f} KiB")


if __name__ == "__main__":
    main()
