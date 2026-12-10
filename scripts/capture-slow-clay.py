#!/usr/bin/env python3
"""Capture SLOW CLAY's ES/EN device screens and social previews with Playwright."""

import argparse
import os
from io import BytesIO
from pathlib import Path
from urllib.parse import urljoin

from PIL import Image
from playwright.sync_api import Browser, expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SCREENS = {"desktop": (1440, 900, 2), "mobile": (390, 844, 3)}
COPY = {
    "es": ("Luz, mineral y torno.", "La colección de hoy", "Taza de Gres Natural", "WA · ESTUDIO"),
    "en": ("Light, mineral, and wheel.", "Today’s collection", "Natural Stoneware Mug", "WA · STUDIO"),
}


def capture(browser: Browser, base_url: str, language: str, device: str) -> bytes:
    width, height, scale = SCREENS[device]
    context = browser.new_context(
        viewport={"width": width, "height": height},
        device_scale_factor=scale,
        locale="es-US" if language == "es" else "en-US",
        is_mobile=device == "mobile",
        has_touch=device == "mobile",
    )
    try:
        page = context.new_page()
        url = urljoin(base_url, f"/demo-tienda/?lang={language}")
        response = page.goto(url, wait_until="networkidle")
        if not response or not response.ok:
            raise RuntimeError(f"Could not load {url}")
        headline, collection, mug, contact = COPY[language]
        expect(page.locator("html")).to_have_attribute("lang", language)
        expect(page.locator("h1")).to_have_text(headline, use_inner_text=True)
        expect(page.locator("#collection-title")).to_have_text(collection)
        expect(page.locator("#taza-avena h3")).to_have_text(mug)
        expect(page.locator("#studio-whatsapp span")).to_have_text(contact)
        page.evaluate("""async () => {
            await document.fonts.ready;
            const visible = [...document.images].filter(image => image.getBoundingClientRect().top < innerHeight);
            await Promise.all(visible.map(image => image.decode()));
        }""")
        page.wait_for_timeout(1600)
        for selector in ("#collection-title", "#taza-avena .swatches", "#taza-avena .price", "#studio-whatsapp"):
            expect(page.locator(selector)).to_be_in_viewport(ratio=1)
        png = page.screenshot(type="png", animations="disabled")
        with Image.open(BytesIO(png)) as image:
            if image.size != (width * scale, height * scale):
                raise RuntimeError(f"Unexpected {language} {device} screenshot size: {image.size}")
        return png
    finally:
        context.close()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="https://jormanbravo.com")
    args = parser.parse_args()
    shots = ROOT / "img" / "project-shots"
    previews = ROOT / "img" / "previews"
    shots.mkdir(parents=True, exist_ok=True)
    previews.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        captures = {
            (language, device): capture(browser, args.base_url, language, device)
            for language in COPY for device in SCREENS
        }
        browser.close()

    for (language, device), png in captures.items():
        (shots / f"slow-clay-{device}-{language}.png").write_bytes(png)
        if device == "desktop":
            with Image.open(BytesIO(png)) as image:
                thumbnail = image.convert("RGB").resize((1200, 750), Image.Resampling.LANCZOS)
                thumbnail.save(previews / f"slow-clay-preview-{language}.jpg", quality=95, subsampling=0, optimize=True)


if __name__ == "__main__":
    main()
