#!/usr/bin/env python3
"""
O(hired) — build & release script
----------------------------------
Usage:
  python build.py            # auto-increments patch version
  python build.py --version 2.0.0  # explicit version

Steps:
  1. Detects the latest version in /releases
  2. Increments the patch version (e.g. 1.0.0 → 1.0.1)
  3. Packages all required files into /releases/o-hired-vX.Y.Z.zip
"""

import argparse
import re
import shutil
import sys
import tempfile
import zipfile
from pathlib import Path

# ── Config ────────────────────────────────────────────────────────
SCRIPT_DIR   = Path(__file__).parent.resolve()
RELEASES_DIR = SCRIPT_DIR / "releases"

FILES_TO_PACK = [
    "manifest.json",
    "background.js",
    "content.js",
    "popup.html",
    "popup.css",
    "popup.js",
    "icons/icon16.png",
    "icons/icon48.png",
    "icons/icon128.png",
    "icons/icon16_green.png",
    "icons/icon48_green.png",
    "icons/icon128_green.png",
]
# ─────────────────────────────────────────────────────────────────


def latest_version() -> tuple[int, int, int] | None:
    """Scan /releases for the highest vX.Y.Z version."""
    RELEASES_DIR.mkdir(exist_ok=True)
    versions = []
    for f in RELEASES_DIR.glob("o-hired-v*.zip"):
        m = re.search(r"v(\d+)\.(\d+)\.(\d+)\.zip$", f.name)
        if m:
            versions.append(tuple(int(x) for x in m.groups()))
    return max(versions) if versions else None


def next_version(current: tuple | None) -> str:
    """Increment patch version, or default to 1.0.0."""
    if current is None:
        return "1.0.0"
    major, minor, patch = current
    return f"{major}.{minor}.{patch + 1}"


def build(version: str):
    print(f"\n⚡  Building O(hired) v{version}\n")

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)

        # Copy all required files into tmp dir
        print("Copying files...")
        for rel in FILES_TO_PACK:
            src = SCRIPT_DIR / rel
            dst = tmp / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            if not src.exists():
                print(f"❌  Missing required file: {rel}")
                sys.exit(1)
            shutil.copy2(src, dst)
            print(f"  📄 copied  {rel}")

        # Create zip archive
        RELEASES_DIR.mkdir(exist_ok=True)
        zip_name = f"o-hired-v{version}.zip"
        zip_path = RELEASES_DIR / zip_name

        print(f"\nPacking {zip_name}...")
        with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
            for rel in FILES_TO_PACK:
                zf.write(tmp / rel, arcname=rel)
                print(f"  📦 added   {rel}")

    print(f"\n✅  Done!  →  releases/{zip_name}")
    print(f"    Size: {zip_path.stat().st_size / 1024:.1f} KB")


def main():
    parser = argparse.ArgumentParser(description="Build and release O(hired)")
    parser.add_argument(
        "--version",
        help="Explicit version string (e.g. 2.0.0). Defaults to auto-increment.",
    )
    args = parser.parse_args()

    if args.version:
        if not re.fullmatch(r"\d+\.\d+\.\d+", args.version):
            print("❌  Version must be in X.Y.Z format (e.g. 1.0.0)")
            sys.exit(1)
        version = args.version
    else:
        current = latest_version()
        version = next_version(current)
        if current:
            print(f"📌  Latest release: v{'.'.join(map(str, current))}")
        else:
            print("📌  No previous releases found, starting at v1.0.0")

    build(version)


if __name__ == "__main__":
    main()
