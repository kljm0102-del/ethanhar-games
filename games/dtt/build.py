"""Assemble the original standalone game from its ordered source blocks."""

import argparse
import base64
import hashlib
import json
import re
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "src"
BLOCK = re.compile(rb"@@DTT_(JS|CSS):([a-z0-9-]+)@@")
MEDIA = re.compile(rb"@@DTT_MEDIA:([0-9]{6})@@")
SOURCE_TYPES = {b"JS": ("js", ".js"), b"CSS": ("styles", ".css")}


def read_media():
    media = {}
    for path in sorted((SOURCE / "media").glob("*.zip")):
        with ZipFile(path) as archive:
            for asset in archive.infolist():
                asset_id = Path(asset.filename).stem.encode("ascii")
                if not re.fullmatch(rb"[0-9]{6}", asset_id) or asset_id in media:
                    raise ValueError(f"Invalid or duplicate media ID: {asset.filename}")
                media[asset_id] = base64.b64encode(archive.read(asset))
    return media


def assemble():
    media = read_media()
    scripts = []

    def insert_media(match):
        asset_id = match[1]
        if asset_id not in media:
            raise ValueError(f"Missing media ID: {asset_id.decode('ascii')}")
        return media[asset_id]

    def insert_block(match):
        kind, name = match.groups()
        directory, extension = SOURCE_TYPES[kind]
        path = SOURCE / directory / (name.decode("ascii") + extension)
        expanded = MEDIA.sub(insert_media, path.read_bytes())
        if kind == b"JS":
            scripts.append((path.name, expanded))
        return expanded

    template = (SOURCE / "index.template.html").read_bytes()
    html = MEDIA.sub(insert_media, BLOCK.sub(insert_block, template))
    return html, scripts


def check_javascript(scripts):
    # Classic script blocks share browser globals but are each parsed separately.
    with tempfile.TemporaryDirectory() as directory:
        paths = []
        for name, content in scripts:
            path = Path(directory) / name
            path.write_bytes(content)
            paths.append(str(path))
        subprocess.run(
            [
                "node", "-e",
                "const fs = require('node:fs'); const vm = require('node:vm');"
                "for (const file of process.argv.slice(1)) "
                "new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });",
                *paths,
            ],
            check=True,
        )


def write_html(path, html):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as temporary:
        staged = Path(temporary.name)
        try:
            temporary.write(html)
            temporary.close()
            staged.replace(path)
        finally:
            staged.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("dist/index.html"))
    parser.add_argument("--check-baseline", action="store_true")
    parser.add_argument("--check-js", action="store_true")
    args = parser.parse_args()

    html, scripts = assemble()
    digest = hashlib.sha256(html).hexdigest()
    if args.check_baseline:
        baseline = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
        if (len(html), digest) != (baseline["bytes"], baseline["sha256"]):
            raise SystemExit(f"UI06-FIT baseline mismatch: {len(html)} bytes, SHA-256 {digest}")
    if args.check_js:
        check_javascript(scripts)
        print(f"JavaScript syntax: {len(scripts)} blocks passed")

    output = ROOT / args.output
    write_html(output, html)
    print(f"{output}: {len(html)} bytes, SHA-256 {digest}")


if __name__ == "__main__":
    main()
