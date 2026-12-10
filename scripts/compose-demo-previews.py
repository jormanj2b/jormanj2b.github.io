#!/usr/bin/env python3
"""Capture each current portfolio demo and compose one preview.

The uncomposited desktop and mobile screenshots are also exported to
img/project-shots for the portfolio's side-by-side project viewer.

The card already draws a browser bar (`.browser-chrome` in jb-studio.css), so
the image itself is only the page: the real desktop screenshot, with a carbon
phone in the lower-right showing the real mobile screenshot of the same demo.

Spanish pages use the Spanish capture. English pages use the English capture
when that demo has an English version. Atelier Trazo is Spanish-only, so both
languages share its Spanish capture. Reborde also has a single Spanish capture.

Desktop viewport: 1440×900. Mobile viewport: 390×844 at deviceScaleFactor 3.
Master composition: 2400×1500, exported as 2400×1500, 1920×1200, 1200×750, 960×600 and 480×300 WebP
(8:5, the same ratio as `.preview-image` and `.seo-shot`).

External demos are cloned into DEMO_SRC (default /tmp/demo-sites) and served
next to this repository, the same way GitHub Pages publishes them under
jormanbravo.com/<repo>/.

Usage (from the repository root):
  python3 scripts/compose-demo-previews.py
  python3 scripts/compose-demo-previews.py --almond-tree-url http://localhost:3000
"""

from __future__ import annotations

import argparse
import os
import json
import subprocess
import time
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DEMO_SRC = Path(os.environ.get("DEMO_SRC", "/tmp/demo-sites"))
OUT = ROOT / "img" / "previews"
PROJECT_SHOTS = ROOT / "img" / "project-shots"
PORT = int(os.environ.get("PREVIEW_PORT", "8765"))
INK = (0x1A, 0x19, 0x17, 255)
MASTER = (2400, 1500)
EXPORTS = ((2400, 1500, 94), (1920, 1200, 92), (1200, 750, 90), (960, 600, 87), (480, 300, 80))

REPOS = {
    "demo-barberia": "https://github.com/jormanj2b/demo-barberia.git",
    "demo-cafe": "https://github.com/jormanj2b/demo-cafe.git",
    "demo-tienda": "https://github.com/jormanj2b/demo-tienda.git",
    "demo-asesoria": "https://github.com/jormanj2b/demo-asesoria.git",
    "demo-gimnasio": "https://github.com/jormanj2b/demo-gimnasio.git",
}

# slug, language, url path, clone key or None when the demo lives in this repo.
DEMOS = [
    ("hearth-preview", "es", "/hearth-and-crumb/", None),
    ("hearth-preview", "en", "/hearth-and-crumb/en.html", None),
    ("reborde", "es", "/reborde/", None),
    ("atelier-trazo", "es", "/atelier-trazo/", None),
    ("streetwear-drop", "es", "/streetwear-drop/", None),
    ("streetwear-drop", "en", "/streetwear-drop/en/", None),
    ("barberia", "es", "/demo-barberia/?lang=es", "demo-barberia"),
    ("barberia", "en", "/demo-barberia/?lang=en", "demo-barberia"),
    ("cafe", "es", "/demo-cafe/?mesa=7&lang=es", "demo-cafe"),
    ("cafe", "en", "/demo-cafe/?mesa=7&lang=en", "demo-cafe"),
    ("tienda", "es", "/demo-tienda/", "demo-tienda"),
    ("tienda", "en", "/demo-tienda/en/", "demo-tienda"),
    ("asesoria", "es", "/demo-asesoria/", "demo-asesoria"),
    ("asesoria", "en", "/demo-asesoria/en/", "demo-asesoria"),
    ("gimnasio", "es", "/demo-gimnasio/", "demo-gimnasio"),
    ("gimnasio", "en", "/demo-gimnasio/en/", "demo-gimnasio"),
]

REJECT_LABELS = (
    "Rechazar todas",
    "Reject all",
    "Denegar opcionales",
    "Reject optional",
    "Rechazar todas las cookies",
    "Reject all cookies",
)


def ensure_demos() -> None:
    DEMO_SRC.mkdir(parents=True, exist_ok=True)
    for name, url in REPOS.items():
        dest = DEMO_SRC / name
        if (dest / "index.html").is_file():
            continue
        if dest.exists():
            raise SystemExit(f"{dest} exists but has no index.html")
        subprocess.run(["git", "clone", "--depth", "1", url, str(dest)], check=True)


def stage_site() -> Path:
    """Symlink the portfolio and the external demos into one static root."""
    site = Path("/tmp/preview-site")
    if site.exists():
        subprocess.run(["rm", "-rf", str(site)], check=True)
    site.mkdir()
    for child in ROOT.iterdir():
        if child.name == ".git":
            continue
        (site / child.name).symlink_to(child)
    for name in REPOS:
        (site / name).symlink_to(DEMO_SRC / name)
    return site


def serve(site: Path) -> subprocess.Popen:
    # A threaded server in its own process. The stdlib one-thread server
    # deadlocks when Chromium pipelines the demo's many image requests.
    log = open("/tmp/preview-server.log", "w")
    proc = subprocess.Popen(
        [
            "python3",
            "-c",
            "from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler\n"
            "from pathlib import Path\n"
            "import os\n"
            f"os.chdir({str(site)!r})\n"
            "class H(SimpleHTTPRequestHandler):\n"
            "    def log_message(self, fmt, *args):\n"
            "        if args and str(args[1]).startswith('4'):\n"
            "            print(fmt % args, flush=True)\n"
            f"ThreadingHTTPServer(('127.0.0.1', {PORT}), H).serve_forever()\n",
        ],
        stdout=log,
        stderr=subprocess.STDOUT,
    )
    for _ in range(50):
        try:
            import urllib.request
            urllib.request.urlopen(f"http://127.0.0.1:{PORT}/", timeout=1).read(64)
            return proc
        except Exception:
            time.sleep(0.1)
    raise SystemExit("local server did not start")


def dismiss_cookies(page) -> None:
    for label in REJECT_LABELS:
        button = page.get_by_role("button", name=label, exact=True).first
        try:
            if button.is_visible():
                button.click(timeout=1500)
                page.wait_for_timeout(200)
                return
        except Exception:
            continue
    page.evaluate(
        """() => {
          document.querySelectorAll('#cookieBanner,.ck-banner,.hc-consent').forEach(el => el.remove());
        }"""
    )


def shoot(page, mobile: bool) -> Image.Image:
    page.set_default_timeout(20000)
    print(f"    {'mobile' if mobile else 'desktop'} loaded {page.title()!r}", flush=True)
    page.wait_for_selector("h1", state="visible", timeout=20000)
    page.evaluate("document.fonts.ready")
    dismiss_cookies(page)
    # decode() can stall forever on some in-view images, so poll completion instead.
    for _ in range(8):
        pending = page.evaluate(
            """() => Array.from(document.images).filter(img => !img.complete && img.getBoundingClientRect().top < innerHeight + 80).length"""
        )
        if pending == 0:
            break
        page.wait_for_timeout(250)
    # Let the opening transition finish (Hearth fades its first scene in).
    page.wait_for_timeout(700)
    # Keep the main headline inside the frame when a tall hero pins it to the bottom.
    page.evaluate(
        """() => {
          const h = document.querySelector('h1');
          if (!h) return;
          const r = h.getBoundingClientRect();
          const overflow = r.bottom - (innerHeight - 28);
          if (overflow > 8) window.scrollBy(0, overflow);
          document.querySelectorAll('body *').forEach(el => {
            const s = getComputedStyle(el);
            if (s.position !== 'fixed' && s.position !== 'sticky') return;
            const box = el.getBoundingClientRect();
            if (box.width > 0 && box.width < 280 && box.height < 120 && box.top > innerHeight * 0.62 && box.left > innerWidth * 0.45)
              el.style.setProperty('visibility', 'hidden', 'important');
          });
        }"""
    )
    page.wait_for_timeout(250)
    page.wait_for_function(
        """() => {
          const h = document.querySelector('h1');
          if (!h) return false;
          const s = getComputedStyle(h);
          const r = h.getBoundingClientRect();
          return r.height > 8 && s.visibility !== 'hidden' && Number(s.opacity) > 0.85;
        }""",
        timeout=8000,
    )
    raw = page.screenshot(animations="disabled", full_page=False, type="png")
    image = Image.open(BytesIO(raw)).convert("RGB")
    expect = (1170, 2532) if mobile else (2880, 1800)
    if image.size != expect:
        raise SystemExit(f"unexpected screenshot {image.size}, wanted {expect}")
    if image.getbbox() is None:
        raise SystemExit("blank screenshot")
    return image


def cover_top(image: Image.Image, width: int, height: int) -> Image.Image:
    scale = max(width / image.width, height / image.height)
    resized = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)
    left = max(0, (resized.width - width) // 2)
    return resized.crop((left, 0, left + width, height))


def compose(desktop: Image.Image, mobile: Image.Image) -> Image.Image:
    """Desktop fill plus a thin carbon phone, lower right, full first mobile screen."""
    width, height = MASTER
    base = cover_top(desktop, width, height).convert("RGBA")
    screen_h = 740
    screen_w = round(screen_h * 390 / 844)
    bezel = 16
    outer_w, outer_h = screen_w + bezel * 2, screen_h + bezel * 2
    radius_outer, radius_inner = 48, 34
    margin_r, margin_b = 56, 44
    x = width - margin_r - outer_w
    y = height - margin_b - outer_h

    shadow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        (x + 6, y + 16, x + outer_w + 10, y + outer_h + 26),
        radius=radius_outer,
        fill=(26, 25, 23, 96),
    )
    base = Image.alpha_composite(base, shadow.filter(ImageFilter.GaussianBlur(16)))

    frame = Image.new("RGBA", (outer_w, outer_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(frame)
    draw.rounded_rectangle((0, 0, outer_w - 1, outer_h - 1), radius=radius_outer, fill=INK)
    screen = cover_top(mobile, screen_w, screen_h)
    mask = Image.new("L", (screen_w, screen_h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, screen_w - 1, screen_h - 1), radius=radius_inner, fill=255)
    frame.paste(screen, (bezel, bezel), mask)
    notch_w, notch_h = 112, 18
    notch_x = (outer_w - notch_w) // 2
    notch_y = bezel + 12
    draw.rounded_rectangle((notch_x, notch_y, notch_x + notch_w, notch_y + notch_h), radius=9, fill=INK)
    base.paste(frame, (x, y), frame)
    return base.convert("RGB")


def export(image: Image.Image, slug: str, lang: str) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for tw, th, quality in EXPORTS:
        dest = OUT / f"{slug}-{lang}-{tw}.webp"
        image.resize((tw, th), Image.Resampling.LANCZOS).save(dest, "WEBP", quality=quality, method=6)
        if dest.stat().st_size < 8000:
            raise SystemExit(f"{dest} looks too small to be a real preview")
        print(f"  wrote {dest.relative_to(ROOT)} ({dest.stat().st_size} bytes)", flush=True)


def export_project_views(desktop: Image.Image, mobile: Image.Image, slug: str, lang: str) -> None:
    """Save the two real viewport captures separately for the portfolio viewer."""
    PROJECT_SHOTS.mkdir(parents=True, exist_ok=True)
    desktop_path = PROJECT_SHOTS / f"{slug}-{lang}-desktop.webp"
    mobile_path = PROJECT_SHOTS / f"{slug}-{lang}-mobile.webp"
    desktop.resize((1440, 900), Image.Resampling.LANCZOS).save(
        desktop_path, "WEBP", quality=91, method=6
    )
    mobile.save(mobile_path, "WEBP", quality=95, method=6)
    for path in (desktop_path, mobile_path):
        if path.stat().st_size < 8000:
            raise SystemExit(f"{path} looks too small to be a real project view")
        print(f"  wrote {path.relative_to(ROOT)} ({path.stat().st_size} bytes)", flush=True)


def launch_chromium(playwright):
    executable = os.environ.get("PLAYWRIGHT_CHROMIUM")
    if not executable and Path("/usr/bin/chromium").is_file():
        executable = "/usr/bin/chromium"
    return playwright.chromium.launch(executable_path=executable, args=["--no-sandbox"])


def capture_almond_tree(base: str) -> None:
    destination = ROOT / "img" / "project-showcase"
    destination.mkdir(parents=True, exist_ok=True)
    labels = {
        "es": ("Un respiro bajo el almendro.", "MESA 7 · ORDENANDO", "La carta de hoy", "Croissant de Almendras", "WA · MESA 7", "Rechazar todas"),
        "en": ("A quiet pause under the almond tree.", "TABLE 7 · ORDERING", "Today’s Menu", "Almond Croissant", "WA · TABLE 7", "Reject all"),
    }
    viewports = {"desktop": (1440, 900, 2), "mobile": (390, 844, 3)}
    with sync_playwright() as playwright:
        browser = launch_chromium(playwright)
        for lang, (headline, table, menu, first_item, whatsapp, reject) in labels.items():
            for device, (width, height, scale) in viewports.items():
                mobile = device == "mobile"
                context = browser.new_context(
                    viewport={"width": width, "height": height},
                    device_scale_factor=scale,
                    is_mobile=mobile,
                    has_touch=mobile,
                    locale="en-US" if lang == "en" else "es-US",
                    reduced_motion="reduce",
                )
                page = context.new_page()
                response = page.goto(f"{base.rstrip('/')}/demo-cafe/?mesa=7&lang={lang}", wait_until="networkidle")
                if response is None or not response.ok:
                    raise SystemExit(f"Could not load Almond Tree Café in {lang}")
                banner = page.get_by_role("button", name=reject, exact=True)
                if banner.is_visible():
                    banner.click()
                page.evaluate("""async () => {
                    await document.fonts.ready;
                    await Promise.all([
                        document.fonts.load('500 48px "Cormorant Garamond"'),
                        document.fonts.load('600 14px "Plus Jakarta Sans"'),
                        document.querySelector('.hero-image').decode(),
                        document.querySelector('.menu-card img').decode(),
                    ]);
                }""")
                page.wait_for_load_state("networkidle")
                checks = [("h1", headline), ("#table-status", table), ("#menu-title", menu)]
                if mobile:
                    checks += [(".menu-card h3", first_item), ("#wa-float", whatsapp)]
                for selector, expected in checks:
                    label = page.locator(selector).first
                    bounds = label.bounding_box()
                    if label.text_content().strip() != expected or not bounds or bounds["y"] + bounds["height"] > height:
                        raise SystemExit(f"{expected!r} does not fit in the {device} capture")
                screenshot = destination / f"almond-tree-{device}-{lang}.png"
                page.screenshot(path=screenshot, type="png", full_page=False, scale="device", animations="disabled")
                with Image.open(screenshot) as captured:
                    if captured.size != (width * scale, height * scale):
                        raise SystemExit(f"Unexpected dimensions for {screenshot.name}: {captured.size}")
                print(f"{screenshot.relative_to(ROOT)} · {width * scale} × {height * scale}", flush=True)
                context.close()
        browser.close()


def capture_all() -> None:
    base = f"http://127.0.0.1:{PORT}"
    with sync_playwright() as playwright:
        browser = launch_chromium(playwright)
        for slug, lang, path, _repo in DEMOS:
            print(f"capturing {slug} {lang} {path}", flush=True)
            shots = {}
            for mobile in (False, True):
                viewport = {"width": 390, "height": 844} if mobile else {"width": 1440, "height": 900}
                context = browser.new_context(
                    viewport=viewport,
                    device_scale_factor=3 if mobile else 2,
                    is_mobile=mobile,
                    has_touch=mobile,
                    ignore_https_errors=True,
                    locale="en-US" if lang == "en" else "es-ES",
                    reduced_motion="reduce",
                )
                page = context.new_page()
                print(f"  goto {path} {'mobile' if mobile else 'desktop'}", flush=True)
                response = page.goto(base + path, wait_until="domcontentloaded", timeout=30000)
                if response is None or response.status >= 400:
                    raise SystemExit(f"{path} returned {None if response is None else response.status}")
                try:
                    page.wait_for_load_state("networkidle", timeout=12000)
                except Exception:
                    pass
                shots[mobile] = shoot(page, mobile)
                context.close()
            export_project_views(shots[False], shots[True], slug, lang)
            export(compose(shots[False], shots[True]), slug, lang)
        browser.close()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--almond-tree-url", metavar="ORIGIN", help="Capture the café's four native Retina PNGs from this site")
    args = parser.parse_args()
    if args.almond_tree_url:
        capture_almond_tree(args.almond_tree_url)
        return
    ensure_demos()
    server = serve(stage_site())
    try:
        capture_all()
    finally:
        server.terminate()
    manifest = {f'{slug}-{lang}': {str(w): f'/img/previews/{slug}-{lang}-{w}.webp' for w, _, _ in EXPORTS} for slug, lang, _, _ in DEMOS}
    for variants in manifest.values():
        for url in variants.values():
            if not (ROOT / url.lstrip('/')).is_file():
                raise SystemExit(f'Missing generated preview: {url}')
    (OUT / 'spatial-hd.json').write_text(json.dumps(manifest, sort_keys=True, separators=(',', ':')) + '\n', encoding='utf-8')
    print("done", flush=True)


if __name__ == "__main__":
    main()
