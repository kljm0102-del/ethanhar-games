"""Assemble the EDL sources into a standalone game page."""

import argparse
import hashlib
import json
import re
import subprocess
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "src"
PLACEHOLDER = re.compile(rb"@@EDL:((?:js|styles)/[a-z0-9-]+\.(?:js|css))@@")
INLINE_SCRIPT = re.compile(rb"<script>(.*?)</script>", re.DOTALL)


def assemble():
    template = (SOURCE / "index.template.html").read_bytes()

    def read_fragment(match):
        return (SOURCE / match[1].decode("ascii")).read_bytes()

    html, replacements = PLACEHOLDER.subn(read_fragment, template)
    if not replacements or b"@@EDL:" in html:
        raise ValueError("Missing or unresolved EDL source placeholders")
    return html


def check_javascript(html):
    scripts = INLINE_SCRIPT.findall(html)
    if not scripts:
        raise ValueError("No inline JavaScript found in the assembled page")

    # Parse each original script block separately. Fragments inside one block
    # share its global scope and are assembled before parsing.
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
    print(f"JavaScript syntax: {len(scripts)} blocks passed")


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
            raise SystemExit(f"EDL baseline mismatch: {len(html)} bytes, SHA-256 {digest}")
    if args.check_js:
        check_javascript(html)

    output = ROOT / args.output
    write_html(output, html)
    print(f"{output}: {len(html)} bytes, SHA-256 {digest}")


if __name__ == "__main__":
    main()
