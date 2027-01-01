"""Builds the site: python build.py

Reads content/site.yaml and content/projects/*.md, writes index.html,
projects/<name>/index.html and 404.html.
"""

import hashlib
import math
import re
import shutil
from pathlib import Path

import markdown
import yaml
from jinja2 import Environment, FileSystemLoader
from markupsafe import Markup

from scene import scene

HERE = Path(__file__).parent
env = Environment(loader=FileSystemLoader(HERE / "templates"), autoescape=True)
# A short code from the file's content, so browsers fetch style and script again after a change
env.filters["fresh"] = lambda name: f"{name}?v={hashlib.sha256((HERE / name).read_bytes().replace(b'\r\n', b'\n')).hexdigest()[:8]}"
# Places a tool around its skill: an angle in degrees becomes a spot in percent
env.filters["spot"] = lambda deg: (round(50 + 39 * math.cos(math.radians(deg)), 1), round(50 + 37 * math.sin(math.radians(deg)), 1))


def random_numbers(seed):
    """Small fixed generator, so the drawings look the same on every build."""
    while True:
        seed = seed * 16807 % 2147483647
        yield seed / 2147483647


def alarm_dots():
    r = random_numbers(7)
    centres = [(17, 32), (47, 66), (79, 36)]
    dots = []
    for i in range(126):
        rx, ry = next(r) * 97, next(r) * 94
        angle, dist = next(r) * 2 * math.pi, math.sqrt(next(r))
        group = i % 3 if i < 108 else 3
        gx, gy = rx, ry
        if group < 3:
            gx = centres[group][0] + math.cos(angle) * dist * 10
            gy = centres[group][1] + math.sin(angle) * dist * 25
        dots.append({"c": group, "gx": round(gx, 2), "gy": round(gy, 2), "rx": round(rx, 2), "ry": round(ry, 2)})
    return dots


def alarm_lanes():
    r = random_numbers(11)
    cascades = [(6, 0, 5), (37, 2, 7), (68, 0, 7)]  # start, first machine, last machine
    lanes = []
    for i, name in enumerate("ABCDEFGH"):
        ticks, busy = [], []
        for colour, (start, first, last) in enumerate(cascades):
            if first <= i <= last:
                x = start + (i - first) * 2.7
                busy.append(x)
                ticks += [{"x": round(x + k * 1.15, 2), "c": colour} for k in range(5)]
        for _ in range(12):
            x = next(r) * 98
            if not any(b - 1.4 < x < b + 6.4 for b in busy):
                ticks.append({"x": round(x, 2), "c": 3})
        lanes.append({"name": name, "ticks": ticks})
    return lanes


def read_project(path):
    _, head, body = path.read_text(encoding="utf-8").split("---\n", 2)
    return {**yaml.safe_load(head), "slug": path.stem, "body": body}


def write(path, template, **values):
    # The 404 page can show up at any address, so its links start from the top
    root = "/" if path == "404.html" else "../" * path.count("/")
    html = env.get_template(template).render(path=path.removesuffix("index.html"), root=root, **values)
    out = HERE / path
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8", newline="\n")
    print("wrote", path)


def main():
    site = yaml.safe_load((HERE / "content/site.yaml").read_text(encoding="utf-8"))
    projects = sorted(map(read_project, (HERE / "content/projects").glob("*.md")), key=lambda p: p["order"])
    shared = {"site": site, "dots": alarm_dots(), "lanes": alarm_lanes(), "scene": scene()}

    for folder in ("projects", "impressum", "privacy", "stats"):
        shutil.rmtree(HERE / folder, ignore_errors=True)

    write("index.html", "home.html", projects=projects,
          page_title=f"{site['name']}, {site['role']}", description=site["about"]["text"][0], **shared)

    for p in projects:
        md = markdown.Markdown(extensions=["toc", "tables", "fenced_code"])
        html = md.convert(p["body"])

        # [[name]] on its own line puts in templates/visuals/name.html
        def visual(match):
            return env.get_template(f"visuals/{match[1]}.html").render(root="../../", **shared)

        html = re.sub(r"<p>\[\[([\w-]+)\]\]</p>", visual, html)
        headings = [h for h in md.toc_tokens if h["level"] == 2]
        write(f"projects/{p['slug']}/index.html", "project.html", p=p, body=Markup(html), headings=headings,
              page_title=f"{p['title']} | {site['name']}", description=p["summary"], **shared)

    write("404.html", "404.html", page_title=f"Page not found | {site['name']}", description="", **shared)
    if site["statistics"]:
        write("privacy/index.html", "privacy.html", page_title=f"Privacy | {site['name']}", description="What this site counts, and what it doesn't.", **shared)
        write("stats/index.html", "stats.html", api=site["statistics"].removesuffix("/count"), **shared)
    if site["address"]:
        write("impressum/index.html", "impressum.html", page_title=f"Impressum | {site['name']}", description="", **shared)


if __name__ == "__main__":
    main()
