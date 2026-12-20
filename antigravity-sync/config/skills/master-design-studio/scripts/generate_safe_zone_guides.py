"""
Safe Zone and Template Guide Generator for Social Media Graphics:
- 1:1 Feed Post (1080 x 1080)
- 9:16 Story / Reel Post (1080 x 1920)
Generates high-contrast visual PNG overlays with gridlines, safe margins, and UI danger zones.
"""

import os
from PIL import Image, ImageDraw, ImageFont

def create_1080x1080_guide(output_path: str):
    width, height = 1080, 1080
    img = Image.new("RGBA", (width, height), (15, 17, 23, 255))
    draw = ImageDraw.Draw(img)

    # 1. Outer safe margins (80px border)
    margin = 80
    draw.rectangle(
        [(margin, margin), (width - margin, height - margin)],
        outline=(0, 200, 255, 200),
        width=3
    )

    # 2. Rule of thirds lines
    third_w = width // 3
    third_h = height // 3
    for i in (1, 2):
        # Vertical grid
        draw.line([(i * third_w, 0), (i * third_w, height)], fill=(255, 255, 255, 40), width=2)
        # Horizontal grid
        draw.line([(0, i * third_h), (width, i * third_h)], fill=(255, 255, 255, 40), width=2)

    # Center lines
    draw.line([(width // 2, 0), (width // 2, height)], fill=(255, 165, 0, 80), width=2)
    draw.line([(0, height // 2), (width, height // 2)], fill=(255, 165, 0, 80), width=2)

    # Label text
    draw.text((margin + 15, margin + 15), "1:1 SQUARE FEED SAFE ZONE (1080 x 1080)", fill=(0, 200, 255, 255))
    draw.text((margin + 15, margin + 45), "Margins: 80px | Keep headlines & CTA inside cyan boundary", fill=(180, 190, 205, 230))
    draw.text((margin + 15, height - margin - 35), "Optimal CTA / Logo Anchor Zone", fill=(255, 165, 0, 230))

    img.save(output_path, "PNG")
    print(f"Generated 1:1 Guide at: {output_path}")

def create_1080x1920_guide(output_path: str):
    width, height = 1080, 1920
    img = Image.new("RGBA", (width, height), (15, 17, 23, 255))
    draw = ImageDraw.Draw(img)

    top_danger = 250
    bottom_danger = 300
    side_margin = 60

    # Danger Zones (Top & Bottom translucent red tint)
    draw.rectangle([(0, 0), (width, top_danger)], fill=(255, 60, 60, 45), outline=(255, 80, 80, 200), width=2)
    draw.rectangle([(0, height - bottom_danger), (width, height)], fill=(255, 60, 60, 45), outline=(255, 80, 80, 200), width=2)

    # Sweet spot / Safe Content Canvas
    draw.rectangle(
        [(side_margin, top_danger + 20), (width - side_margin, height - bottom_danger - 20)],
        outline=(0, 255, 170, 220),
        width=3
    )

    # Rule of thirds in safe content canvas
    content_top = top_danger
    content_height = height - top_danger - bottom_danger
    content_third = content_height // 3

    for i in (1, 2):
        y = content_top + (i * content_third)
        draw.line([(0, y), (width, y)], fill=(255, 255, 255, 45), width=2)

    draw.line([(width // 3, top_danger), (width // 3, height - bottom_danger)], fill=(255, 255, 255, 45), width=2)
    draw.line([(2 * width // 3, top_danger), (2 * width // 3, height - bottom_danger)], fill=(255, 255, 255, 45), width=2)
    draw.line([(width // 2, 0), (width // 2, height)], fill=(255, 165, 0, 70), width=2)

    # Labels
    draw.text((side_margin + 20, 60), "TOP DANGER ZONE (0 - 250px)", fill=(255, 100, 100, 255))
    draw.text((side_margin + 20, 95), "Occluded by Profile Icon, Username, Close 'X', Time", fill=(230, 230, 230, 200))

    draw.text((side_margin + 20, top_danger + 40), "9:16 VERTICAL STORY SAFE ZONE (1080 x 1920)", fill=(0, 255, 170, 255))
    draw.text((side_margin + 20, top_danger + 75), "Primary Headline & Visual Hook Area (Y: 270 - 700)", fill=(200, 215, 230, 220))
    draw.text((side_margin + 20, top_danger + content_third + 30), "Hero Asset / Product / Video Focal Center (Y: 700 - 1250)", fill=(200, 215, 230, 220))
    draw.text((side_margin + 20, height - bottom_danger - 90), "Primary CTA Button / Swipe Up Anchor (Y: 1450 - 1600)", fill=(255, 165, 0, 255))

    draw.text((side_margin + 20, height - bottom_danger + 40), "BOTTOM DANGER ZONE (1620 - 1920px)", fill=(255, 100, 100, 255))
    draw.text((side_margin + 20, height - bottom_danger + 75), "Occluded by Reply bar, Send message, Like/Share buttons", fill=(230, 230, 230, 200))

    img.save(output_path, "PNG")
    print(f"Generated 9:16 Guide at: {output_path}")

if __name__ == "__main__":
    os.makedirs("templates/safe-zones", exist_ok=True)
    create_1080x1080_guide("templates/safe-zones/guide_1080x1080_1x1.png")
    create_1080x1920_guide("templates/safe-zones/guide_1080x1920_9x16.png")
