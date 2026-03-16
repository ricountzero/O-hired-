#!/usr/bin/env python3
"""
O(hired) — build & release script
----------------------------------
Usage:
  python build.py            # auto-increments minor version
  python build.py --version 2.0.0  # explicit version

Steps:
  1. Detects the latest version in /releases
  2. Increments the minor version (e.g. 1.0.0 → 1.1.0)
  3. Obfuscates background.js, content.js, popup.js
  4. Packages all required files into /releases/o-hired-vX.Y.Z.zip
"""

import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

# ── Config ────────────────────────────────────────────────────────
SCRIPT_DIR   = Path(__file__).parent.resolve()
RELEASES_DIR = SCRIPT_DIR / "releases"

JS_FILES_TO_OBFUSCATE = [
    "background.js",
    "content.js",
    "popup.js",
]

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

OBFUSCATOR_FLAGS = [
    "--compact", "true",
    "--self-defending", "true",
    "--string-array", "true",
    "--string-array-encoding", "rc4",
    "--control-flow-flattening", "true",
]
# ─────────────────────────────────────────────────────────────────


def check_obfuscator():
    """Ensure javascript-obfuscator is installed."""
    result = shutil.which("javascript-obfuscator")
    if not result:
        print("❌  javascript-obfuscator not found.")
        print("    Install it with:  npm install -g javascript-obfuscator")
        sys.exit(1)
    print(f"✔  javascript-obfuscator found at {result}")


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
    """Increment minor version, or default to 1.0.0."""
    if current is None:
        return "1.0.0"
    major, minor, patch = current
    return f"{major}.{minor}.{patch + 1}"


def obfuscate(src: Path, dst: Path):
    """Run javascript-obfuscator on src, write result to dst."""
    cmd = [
        "javascript-obfuscator", str(src),
        "--output", str(dst),
        *OBFUSCATOR_FLAGS,
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"❌  Obfuscation failed for {src.name}:")
        print(result.stderr)
        sys.exit(1)
    print(f"  🔒 obfuscated  {src.name}")


def build(version: str):
    print(f"\n⚡  Building O(hired) v{version}\n")

    check_obfuscator()

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)

        # Copy all required files into tmp dir
        for rel in FILES_TO_PACK:
            src = SCRIPT_DIR / rel
            dst = tmp / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            if not src.exists():
                print(f"❌  Missing required file: {rel}")
                sys.exit(1)
            shutil.copy2(src, dst)

        # Obfuscate JS files in-place inside tmp dir
        print("\nObfuscating JS files...")
        for js in JS_FILES_TO_OBFUSCATE:
            js_path = tmp / js
            obfuscate(js_path, js_path)

        # Create zip archive
        RELEASES_DIR.mkdir(exist_ok=True)
        zip_name = f"o-hired-v{version}.zip"
        zip_path = RELEASES_DIR / zip_name

        print(f"\nPacking {zip_name}...")
        with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
            for rel in FILES_TO_PACK:
                zf.write(tmp / rel, arcname=rel)
                print(f"  📦 added  {rel}")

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
