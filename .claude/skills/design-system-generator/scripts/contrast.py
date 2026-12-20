#!/usr/bin/env python3
"""WCAG contrast ratio checker for design tokens.

Usage:
  python contrast.py "#f7f9fc" "#1a1c2a"
      -> single pair, prints ratio + AA/AAA verdict

  python contrast.py --pairs pairs.json
      -> batch mode. pairs.json: [["label", "#fg", "#bg"], ...]
      Prints a table and exits non-zero if any pair fails AA (< 4.5:1,
      or < 3:1 when --large is passed for that pair as a 4th array element).

Exit code is 0 only if every pair passes at least AA. Use this before
finalizing theme.css — don't eyeball contrast, verify it.
"""
import sys
import json
import argparse


def _linear(c: float) -> float:
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def luminance(hex_color: str) -> float:
    hex_color = hex_color.lstrip("#")
    r, g, b = (int(hex_color[i : i + 2], 16) / 255 for i in (0, 2, 4))
    r, g, b = _linear(r), _linear(g), _linear(b)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(hex1: str, hex2: str) -> float:
    l1, l2 = luminance(hex1), luminance(hex2)
    lighter, darker = max(l1, l2), min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)


def verdict(ratio: float, large: bool = False) -> str:
    aa_threshold = 3.0 if large else 4.5
    aaa_threshold = 4.5 if large else 7.0
    if ratio >= aaa_threshold:
        return "AAA"
    if ratio >= aa_threshold:
        return "AA"
    return "FAIL"


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("fg", nargs="?", help="Foreground hex color")
    parser.add_argument("bg", nargs="?", help="Background hex color")
    parser.add_argument("--pairs", help="JSON file: [[label, fg, bg, large?], ...]")
    parser.add_argument("--large", action="store_true", help="Treat single-pair input as large text (3:1 AA threshold)")
    args = parser.parse_args()

    any_fail = False

    if args.pairs:
        with open(args.pairs) as f:
            pairs = json.load(f)
        rows = []
        for entry in pairs:
            label, fg, bg = entry[0], entry[1], entry[2]
            large = entry[3] if len(entry) > 3 else False
            ratio = contrast(fg, bg)
            v = verdict(ratio, large)
            if v == "FAIL":
                any_fail = True
            rows.append((label, fg, bg, ratio, v))
        width = max(len(r[0]) for r in rows) + 2
        for label, fg, bg, ratio, v in rows:
            print(f"{label:<{width}} {fg:>9} / {bg:<9} {ratio:6.2f}:1  [{v}]")
    elif args.fg and args.bg:
        ratio = contrast(args.fg, args.bg)
        v = verdict(ratio, args.large)
        if v == "FAIL":
            any_fail = True
        print(f"{args.fg} / {args.bg}  {ratio:.2f}:1  [{v}]")
    else:
        parser.print_help()
        sys.exit(2)

    sys.exit(1 if any_fail else 0)


if __name__ == "__main__":
    main()
