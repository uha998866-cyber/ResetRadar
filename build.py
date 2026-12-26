"""Build the static Render frontend using only the Python standard library."""
import os
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FILES = ("index.html", "app.js", "style.css", "logo.svg", "sunset.png")


def build(slug, output, source=ROOT / "web"):
    if (not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]*/[A-Za-z0-9_.-]+", slug)
            or slug.split("/")[1] in (".", "..")):
        raise ValueError("Expected RENDER_GIT_REPO_SLUG=OWNER/REPO for a public GitHub repository")
    output.mkdir(mode=0o755, parents=True, exist_ok=True)
    if set(f.name for f in output.iterdir()) - set(FILES):
        raise ValueError("Refusing to publish unrecognized files in the build directory")
    for filename in FILES:
        if (output / filename).is_symlink() or (source / filename).is_symlink():
            raise ValueError("Symlinks are not publishable")
        if filename != "index.html":
            shutil.copyfile(source / filename, output / filename)
    html = (source / "index.html").read_text(encoding="utf-8")
    marker = '<html lang="zh-CN">'
    if html.count(marker) != 1:
        raise ValueError("Missing static build marker")
    url = f"https://raw.githubusercontent.com/{slug}/radar-data/snapshot.json"
    html = html.replace(marker, f'<html lang="zh-CN" data-snapshot="{url}">')
    (output / "index.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    build(os.environ.get("RENDER_GIT_REPO_SLUG", ""), ROOT / "public")
