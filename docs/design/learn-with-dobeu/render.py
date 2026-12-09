#!/usr/bin/env python3
"""Render Learn with Dobeu Fiverr gallery HTML to PNG at 1280x769 and @2x 2560x1538."""

from __future__ import annotations

import json
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, PngImagePlugin
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
OUT = ROOT
QA = ROOT / "qa"
FONT = ROOT / "fonts" / "Inter-VariableFont_opsz_wght.ttf"

SLIDES = [
    ("01-cover.html", "01-cover-set-up-ai-on-the-tools-you-already-use"),
    ("02-session-steps.html", "02-session-steps-tell-me-set-it-up-build-a-workflow"),
    ("03-who-its-for.html", "03-who-its-for-request-a-1-on-1-session"),
]

LABELS = [
    "01  Cover",
    "02  The session",
    "03  Who it’s for",
]

W, H = 1280, 769
NAVY = (15, 15, 31, 255)
CREAM = (240, 238, 255, 255)
MUTE = (154, 154, 176, 255)


def strip_png(im: Image.Image, dest: Path) -> None:
    # Re-save with no text metadata (Fiverr upload guidance).
    clean = Image.new("RGB", im.size)
    if im.mode in ("RGBA", "LA"):
        bg = Image.new("RGB", im.size, (15, 15, 31))
        bg.paste(im, mask=im.split()[-1])
        clean = bg
    else:
        clean = im.convert("RGB")
    clean.save(dest, format="PNG", optimize=True, pnginfo=PngImagePlugin.PngInfo())


def render_slide(page, html: Path, stem: str) -> dict:
    uri = html.resolve().as_uri()
    results = {}
    for scale, suffix in ((1, ""), (2, "@2x")):
        page.set_viewport_size({"width": W, "height": H})
        # device_scale_factor is set at browser context level; we use a clip screenshot
        # after setting viewport, then resize from a high-quality capture via context.
        page.goto(uri, wait_until="networkidle")
        page.evaluate("() => document.fonts.ready")
        page.wait_for_timeout(80)
        raw = page.screenshot(type="png", clip={"x": 0, "y": 0, "width": W, "height": H})
        tmp = QA / f"{stem}{suffix}.raw.png"
        tmp.write_bytes(raw)
        im = Image.open(tmp)
        # If the context is 1x, scale-2 is produced in a separate context.
        dest = OUT / f"{stem}{suffix}.png"
        if scale == 1 and im.size != (W, H):
            im = im.resize((W, H), Image.Resampling.LANCZOS)
        strip_png(im, dest)
        results[suffix or "1x"] = dest
        print(f"wrote {dest.name} {Image.open(dest).size} {dest.stat().st_size} bytes")
    return results


def thumb(im: Image.Image, width: int = 300) -> Image.Image:
    h = round(im.height * (width / im.width))
    return im.resize((width, h), Image.Resampling.LANCZOS)


def font(size: int, weight: int = 600) -> ImageFont.FreeTypeFont:
    # Pillow variable-font weight via set_variation_by_axes when available.
    f = ImageFont.truetype(str(FONT), size=size)
    try:
        f.set_variation_by_axes([32, weight])  # opsz, wght
    except Exception:
        pass
    return f


def contact_sheet(paths_1x: list[Path]) -> Path:
    imgs = [Image.open(p).convert("RGB") for p in paths_1x]
    thumbs = [thumb(im, 300) for im in imgs]
    preview_w = 640
    previews = [thumb(im, preview_w) for im in imgs]
    gap = 28
    pad_x, pad_y = 56, 52
    title_h = 96
    label_h = 44
    mid = 36
    footer_h = 48
    row1_h = previews[0].height
    row2_h = thumbs[0].height
    width = pad_x * 2 + preview_w * 3 + gap * 2
    height = pad_y + title_h + row1_h + label_h + mid + row2_h + label_h + footer_h + pad_y
    sheet = Image.new("RGB", (width, height), NAVY[:3])
    draw = ImageDraw.Draw(sheet)
    f_title = font(36, 650)
    f_sub = font(20, 500)
    f_label = font(18, 600)
    f_foot = font(16, 500)

    x = pad_x
    y = pad_y
    draw.text((x, y), "Learn with Dobeu", font=f_title, fill=CREAM)
    draw.text(
        (x, y + 46),
        "Fiverr gig gallery  ·  1280 × 769 px  ·  files only, not uploaded",
        font=f_sub,
        fill=MUTE,
    )

    y = pad_y + title_h
    for i, im in enumerate(previews):
        px = pad_x + i * (preview_w + gap)
        sheet.paste(im, (px, y))
        draw.text((px, y + row1_h + 12), LABELS[i] + "  ·  full frame", font=f_label, fill=CREAM)

    y2 = y + row1_h + label_h + mid
    # Center each 300px thumb under its preview
    for i, im in enumerate(thumbs):
        px = pad_x + i * (preview_w + gap) + (preview_w - im.width) // 2
        sheet.paste(im, (px, y2))
        draw.text((px, y2 + row2_h + 10), "At 300 px wide", font=f_label, fill=MUTE)

    foot = "Dobeu branding only  ·  no URLs, emails, or off-platform links in the images"
    draw.text((pad_x, height - pad_y - 22), foot, font=f_foot, fill=MUTE)

    dest = OUT / "contact-sheet.png"
    strip_png(sheet, dest)
    # also save a QA copy of thumbs
    for i, im in enumerate(thumbs):
        tdest = QA / f"{paths_1x[i].stem}-300w.png"
        strip_png(im, tdest)
    print(f"wrote {dest.name} {sheet.size} {dest.stat().st_size} bytes")
    return dest


def main() -> None:
    QA.mkdir(parents=True, exist_ok=True)
    paths_1x: list[Path] = []
    with sync_playwright() as p:
        # 1x
        browser = p.chromium.launch(executable_path="/usr/bin/google-chrome-stable", args=["--headless=new", "--no-sandbox", "--disable-gpu"])
        ctx1 = browser.new_context(
            viewport={"width": W, "height": H},
            device_scale_factor=1,
        )
        page1 = ctx1.new_page()
        ctx2 = browser.new_context(
            viewport={"width": W, "height": H},
            device_scale_factor=2,
        )
        page2 = ctx2.new_page()
        for html_name, stem in SLIDES:
            html = SRC / html_name
            # 1x
            page1.goto(html.resolve().as_uri(), wait_until="networkidle")
            page1.evaluate("() => document.fonts.ready")
            page1.wait_for_timeout(100)
            raw1 = page1.screenshot(type="png", clip={"x": 0, "y": 0, "width": W, "height": H})
            im1 = Image.open(__import__("io").BytesIO(raw1))
            dest1 = OUT / f"{stem}.png"
            strip_png(im1, dest1)
            paths_1x.append(dest1)
            print(f"wrote {dest1.name} {Image.open(dest1).size} {dest1.stat().st_size} bytes")
            # 2x
            page2.goto(html.resolve().as_uri(), wait_until="networkidle")
            page2.evaluate("() => document.fonts.ready")
            page2.wait_for_timeout(100)
            raw2 = page2.screenshot(type="png", clip={"x": 0, "y": 0, "width": W, "height": H})
            im2 = Image.open(__import__("io").BytesIO(raw2))
            dest2 = OUT / f"{stem}@2x.png"
            strip_png(im2, dest2)
            print(f"wrote {dest2.name} {Image.open(dest2).size} {dest2.stat().st_size} bytes")
        ctx1.close()
        ctx2.close()
        browser.close()
    contact_sheet(paths_1x)


if __name__ == "__main__":
    main()
