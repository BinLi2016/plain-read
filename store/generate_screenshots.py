from PIL import Image, ImageDraw
import os

OUT = os.path.join(os.path.dirname(__file__), "screenshots")
os.makedirs(OUT, exist_ok=True)
W, H = 1280, 800


def get_font(size, bold=False):
    names = (
        ["segoeuib.ttf", "arialbd.ttf", "segoeui.ttf", "arial.ttf"]
        if bold
        else ["segoeui.ttf", "arial.ttf"]
    )
    for name in names:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


from PIL import ImageFont  # noqa: E402


def draw_page_base(draw):
    draw.rectangle([0, 0, W, H], fill=(249, 250, 251))
    draw.rectangle([0, 0, W, 56], fill=(255, 255, 255))
    draw.line([0, 56, W, 56], fill=(229, 231, 235), width=1)
    for x, color in [(24, (239, 68, 68)), (44, (251, 191, 36)), (64, (34, 197, 94))]:
        draw.ellipse([x, 20, x + 12, 32], fill=color)
    draw.rounded_rectangle([120, 16, 520, 40], radius=8, fill=(243, 244, 246))
    draw.text((140, 22), "example.com/article/reading-english", fill=(107, 114, 128), font=get_font(14))


def screenshot_toolbar():
    img = Image.new("RGB", (W, H), (249, 250, 251))
    draw = ImageDraw.Draw(img)
    draw_page_base(draw)

    lines = [
        "Learning English through reading",
        "When you encounter an unfamiliar word, context helps you guess its meaning.",
        'The phrase "piece of cake" does not refer to dessert — it means something is very easy.',
        "Selecting text on any webpage lets PlainRead explain it in simpler English.",
    ]

    y = 100
    body_font = get_font(22)
    for i, line in enumerate(lines):
        if i == 2:
            prefix = 'The phrase "piece of cake"'
            suffix = " does not refer to dessert — it means something is very easy."
            width = draw.textlength(prefix, font=body_font)
            draw.rectangle([78, y + 2, 80 + width + 4, y + 30], fill=(254, 240, 138))
            draw.text((80, y), prefix, fill=(17, 24, 39), font=body_font)
            draw.text((80 + width, y), suffix, fill=(17, 24, 39), font=body_font)
        else:
            draw.text((80, y), line, fill=(17, 24, 39), font=body_font)
        y += 44

    sel_x, sel_y = 80, 188
    draw.rounded_rectangle([sel_x, sel_y - 48, sel_x + 220, sel_y - 8], radius=10, fill=(17, 24, 39))
    for label, ox in [("Explain", 12), ("Speak", 88), ("×", 170)]:
        draw.text((sel_x + ox, sel_y - 38), label, fill=(249, 250, 251), font=get_font(14, True))

    draw.rounded_rectangle([80, 680, 620, 760], radius=12, fill=(37, 99, 235))
    draw.text((110, 708), "Select text → PlainRead toolbar appears", fill=(255, 255, 255), font=get_font(24, True))
    img.save(os.path.join(OUT, "screenshot-1-toolbar.png"), "PNG")


def screenshot_panel():
    img = Image.new("RGB", (W, H), (249, 250, 251))
    draw = ImageDraw.Draw(img)
    draw_page_base(draw)

    y = 100
    body_font = get_font(22)
    for line in [
        "Learning English through reading",
        "When you encounter an unfamiliar word, context helps you guess its meaning.",
        'The phrase "piece of cake" does not refer to dessert — it means something is very easy.',
    ]:
        draw.text((80, y), line, fill=(156, 163, 175), font=body_font)
        y += 44

    px, py, pw, ph = W - 420, H - 380, 380, 320
    draw.rounded_rectangle([px, py, px + pw, py + ph], radius=14, fill=(255, 255, 255), outline=(229, 231, 235), width=1)
    draw.rectangle([px, py, px + pw, py + 52], fill=(249, 250, 251))
    draw.text((px + 16, py + 16), "Phrase meaning", fill=(17, 24, 39), font=get_font(16, True))
    for label, ox in [("Speak", 220), ("Copy", 280), ("×", 340)]:
        draw.text((px + ox, py + 18), label, fill=(55, 65, 81), font=get_font(13, True))
    draw.text((px + 16, py + 62), "piece of cake", fill=(107, 114, 128), font=get_font(13))
    draw.multiline_text(
        (px + 16, py + 92),
        "This phrase means something is very easy to do,\nnot an actual cake. In this sentence, the author\nis saying the task is simple.",
        fill=(17, 24, 39),
        font=get_font(18),
        spacing=8,
    )

    draw.rounded_rectangle([80, 680, 700, 760], radius=12, fill=(37, 99, 235))
    draw.text((110, 708), "Get a plain-English, context-aware explanation", fill=(255, 255, 255), font=get_font(24, True))
    img.save(os.path.join(OUT, "screenshot-2-panel.png"), "PNG")


if __name__ == "__main__":
    screenshot_toolbar()
    screenshot_panel()
    print("Saved screenshots to", OUT)
