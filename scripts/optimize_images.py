#!/usr/bin/env python
"""Optimize product images into responsive WebP assets.

Reads .cache/image-manifest.json (written by scripts/import-digikey.mjs) and
writes static/images/products/<id>-900.webp and <id>-400.webp.
"""
from __future__ import annotations

import io
import json
import os
import sys
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / ".cache" / "image-manifest.json"
OUT_DIR = ROOT / "static" / "images" / "products"


def convert_one(entry: dict) -> tuple[str, int, int, str]:
    pid = entry["id"]
    src = entry["src"]
    main_path = OUT_DIR / entry["main"]
    card_path = OUT_DIR / entry["card"]
    try:
        with Image.open(src) as raw:
            im = ImageOps.exif_transpose(raw)
            if im.mode in ("RGBA", "LA", "P"):
                background = Image.new("RGB", im.size, (255, 255, 255))
                rgba = im.convert("RGBA")
                background.paste(rgba, mask=rgba.split()[-1])
                im = background
            else:
                im = im.convert("RGB")

            main_im = im.copy()
            main_im.thumbnail((900, 900), Image.Resampling.LANCZOS)
            main_im.save(main_path, "WEBP", quality=78, method=4)

            card_im = im.copy()
            card_im.thumbnail((400, 400), Image.Resampling.LANCZOS)
            card_im.save(card_path, "WEBP", quality=70, method=4)

            return (pid, main_path.stat().st_size, card_path.stat().st_size, "")
    except Exception as exc:  # noqa: BLE001
        return (pid, 0, 0, f"{type(exc).__name__}: {exc}")


def main() -> int:
    if not MANIFEST.exists():
        print(f"Missing manifest: {MANIFEST}. Run scripts/import-digikey.mjs first.", file=sys.stderr)
        return 1
    entries = json.loads(MANIFEST.read_text(encoding="utf-8"))
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for old in OUT_DIR.iterdir():
        if old.is_file():
            old.unlink()

    workers = max(1, min(8, (os.cpu_count() or 4)))
    start = time.time()
    done = 0
    failed: list[tuple[str, str]] = []
    total_main = 0
    total_card = 0
    with ProcessPoolExecutor(max_workers=workers) as pool:
        for pid, main_size, card_size, error in pool.map(convert_one, entries, chunksize=32):
            done += 1
            if error:
                failed.append((pid, error))
            else:
                total_main += main_size
                total_card += card_size
            if done % 500 == 0 or done == len(entries):
                elapsed = time.time() - start
                print(f"  optimized {done}/{len(entries)} in {elapsed:.1f}s (failed {len(failed)})", flush=True)

    if failed:
        print("Failed images (first 20):")
        for pid, error in failed[:20]:
            print(f"  {pid}: {error}")

    print(
        f"Done: {len(entries) - len(failed)}/{len(entries)} images, "
        f"main {total_main / 1048576:.1f} MB + card {total_card / 1048576:.1f} MB "
        f"= {(total_main + total_card) / 1048576:.1f} MB"
    )
    return 0 if not failed else 2


if __name__ == "__main__":
    raise SystemExit(main())
