#!/usr/bin/env python3
"""Regenerate public/fonts/material-symbols-outlined.woff2.

Subsets the full variable font from the material-symbols npm package down to
the icons listed below. Run after adding/removing an icon anywhere in the app:

    python3 scripts/subset-icons.py

Requires: pip install fonttools brotli
"""

import subprocess
import sys
import tempfile
from pathlib import Path

from fontTools.ttLib import TTFont

ICONS = [
    "alternate_email",
    "arrow_back",
    "arrow_forward",
    "article",
    "asterisk",
    "badge",
    "build",
    "code",
    "dark_mode",
    "error_outline",
    "folder_open",
    "home",
    "light_mode",
    "mail",
    "open_in_new",
    "person",
    "star",
    "terminal",
]

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "node_modules/material-symbols/material-symbols-outlined.woff2"
TARGET = ROOT / "public/fonts/material-symbols-outlined.woff2"


def ligature_glyphs(font: TTFont) -> dict[str, str]:
    """Map icon name -> ligature glyph by walking the GSUB ligature lookups."""
    cmap = font.getBestCmap()
    char_for_glyph = {glyph: chr(code) for code, glyph in cmap.items()}
    result: dict[str, str] = {}
    for lookup in font["GSUB"].table.LookupList.Lookup:
        for subtable in lookup.SubTable:
            if lookup.LookupType == 7:
                subtable = subtable.ExtSubTable
            if not hasattr(subtable, "ligatures"):
                continue
            for first, ligatures in subtable.ligatures.items():
                for lig in ligatures:
                    sequence = [first, *lig.Component]
                    try:
                        name = "".join(char_for_glyph[g] for g in sequence)
                    except KeyError:
                        continue
                    result[name] = lig.LigGlyph
    return result


def main() -> None:
    lig_for_name = ligature_glyphs(TTFont(SOURCE))
    missing = [icon for icon in ICONS if icon not in lig_for_name]
    if missing:
        sys.exit(f"Icons not found in font: {missing}")

    glyphs = sorted({lig_for_name[icon] for icon in ICONS})
    letters = "".join(sorted({ch for icon in ICONS for ch in icon}))

    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
        fh.write("\n".join(glyphs))
        glyphs_file = fh.name

    subprocess.run(
        [
            sys.executable,
            "-m",
            "fontTools.subset",
            str(SOURCE),
            f"--output-file={TARGET}",
            "--flavor=woff2",
            "--layout-features=*",
            # Without this, the closure re-adds every icon reachable from the
            # letter glyphs and the subset balloons to a few MB.
            "--no-layout-closure",
            f"--text={letters}",
            f"--glyphs-file={glyphs_file}",
        ],
        check=True,
    )
    size_kb = TARGET.stat().st_size / 1024
    print(f"Wrote {TARGET} ({len(ICONS)} icons, {size_kb:.1f} kB)")


if __name__ == "__main__":
    main()
