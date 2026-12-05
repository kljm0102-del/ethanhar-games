"""Assemble the COR sources into a standalone game page."""

import argparse
import base64
import hashlib
import json
import re
import subprocess
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "src"
PLACEHOLDER = re.compile(rb"@@COR:((?:js|styles|data)/[a-z0-9-]+\.(?:js|css|json|b64))@@")
INLINE_SCRIPT = re.compile(rb"<script\b([^>]*)>(.*?)</script>", re.DOTALL | re.IGNORECASE)
SCRIPT_TYPE = re.compile(rb"\btype\s*=\s*['\"]([^'\"]+)['\"]", re.IGNORECASE)


def assemble():
    template = (SOURCE / "index.template.html").read_bytes()

    def read_fragment(match):
        return (SOURCE / match[1].decode("ascii")).read_bytes()

    html, replacements = PLACEHOLDER.subn(read_fragment, template)
    if not replacements or b"@@COR:" in html:
        raise ValueError("Missing or unresolved COR source placeholders")
    return html


def check_scripts(html):
    scripts = []
    for attributes, body in INLINE_SCRIPT.findall(html):
        script_type = SCRIPT_TYPE.search(attributes)
        kind = script_type[1].lower() if script_type else b"text/javascript"
        if kind in (b"text/javascript", b"application/javascript"):
            scripts.append(body)
        elif kind == b"application/json":
            json.loads(body)
        elif kind == b"application/octet-stream":
            archive = base64.b64decode(body.strip(), validate=True)
            if not archive.startswith(b"\x1f\x8b"):
                raise ValueError("COR spectator engine is not gzip data")

    if not scripts:
        raise ValueError("No inline JavaScript found in the assembled page")

    # Parse complete script elements to preserve scope across source fragments.
    with tempfile.TemporaryDirectory() as directory:
        paths = []
        for index, script in enumerate(scripts, start=1):
            path = Path(directory) / f"inline-{index}.js"
            path.write_bytes(script)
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
    print(f"JavaScript syntax: {len(scripts)} blocks passed; spectator data validated")


def write_html(output, html):
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=output.parent, delete=False) as temporary:
        staged = Path(temporary.name)
        try:
            temporary.write(html)
            temporary.close()
            staged.replace(output)
        finally:
            staged.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("dist/index.html"))
    parser.add_argument("--check-baseline", action="store_true")
    parser.add_argument("--check-js", action="store_true")
    args = parser.parse_args()

    html = assemble()
    digest = hashlib.sha256(html).hexdigest()
    if args.check_baseline:
        baseline = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
        if (len(html), digest) != (baseline["bytes"], baseline["sha256"]):
            raise SystemExit(f"COR baseline mismatch: {len(html)} bytes, SHA-256 {digest}")
    if args.check_js:
        check_scripts(html)

    output = ROOT / args.output
    write_html(output, html)
    print(f"{output}: {len(html)} bytes, SHA-256 {digest}")


if __name__ == "__main__":
    main()
