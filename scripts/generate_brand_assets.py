import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

BASE_DIR = r"d:\empty\ideas\algorithm_visualizer_tool"
PUBLIC_DIR = os.path.join(BASE_DIR, "public")
BRAND_DIR = os.path.join(PUBLIC_DIR, "brand")
SOCIAL_DIR = os.path.join(PUBLIC_DIR, "social")
SRC_APP_DIR = os.path.join(BASE_DIR, "src", "app")

os.makedirs(BRAND_DIR, exist_ok=True)
os.makedirs(SOCIAL_DIR, exist_ok=True)

ASSET_PATH = r"C:\Users\mobiGo\.gemini\antigravity\brain\c9e3b679-d4bb-42dd-baa3-7b30f072744b\.user_uploaded\media_1793789803154_8844e766.png"

print("Loading high-res brand artwork from:", ASSET_PATH)
img = Image.open(ASSET_PATH).convert("RGB")
w, h = img.size

# Extract high quality transparent RGBA symbol
rgba = Image.new("RGBA", (w, h), (0, 0, 0, 0))
in_pix = img.load()
out_pix = rgba.load()

for y in range(h):
    for x in range(w):
        r, g, b = in_pix[x, y]
        lum = 0.299 * r + 0.587 * g + 0.114 * b
        if lum > 252:
            out_pix[x, y] = (0, 0, 0, 0)
        elif lum > 225:
            alpha = int(((252 - lum) / 27.0) * 255)
            out_pix[x, y] = (r, g, b, alpha)
        else:
            out_pix[x, y] = (r, g, b, 255)

# Center crop tightly around the symbol
# Symbol bounds: x=[236, 783], y=[288, 736]
cx, cy = 509, 512
half_size = 280
symbol_master = rgba.crop((cx - half_size, cy - half_size, cx + half_size, cy + half_size))

# Save master transparent mark
symbol_master.save(os.path.join(BRAND_DIR, "logomark-transparent.png"), "PNG")

def make_squircle_icon(size, bg_color, symbol_scale=0.72, corner_ratio=0.22, glow=False):
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    radius = int(size * corner_ratio)
    
    # Draw background rounded rectangle
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle([(0, 0), (size - 1, size - 1)], radius=radius, fill=bg_color)
    
    # Optional glow behind symbol
    if glow:
        glow_size = int(size * 0.6)
        glow_layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        glow_draw = ImageDraw.Draw(glow_layer)
        gc = size // 2
        glow_draw.ellipse(
            [(gc - glow_size // 2, gc - glow_size // 2), (gc + glow_size // 2, gc + glow_size // 2)],
            fill=(16, 185, 129, 90)
        )
        glow_blurred = glow_layer.filter(ImageFilter.GaussianBlur(radius=int(size * 0.1)))
        canvas = Image.alpha_composite(canvas, glow_blurred)
        
    # Resize symbol
    sym_size = int(size * symbol_scale)
    sym_resized = symbol_master.resize((sym_size, sym_size), Image.Resampling.LANCZOS)
    
    # Paste centered
    offset = ((size - sym_size) // 2, (size - sym_size) // 2)
    canvas.paste(sym_resized, offset, sym_resized)
    return canvas

# 1. Dark Favicon (512x512) matching Asset 1 Favicon (Dark)
dark_fav_512 = make_squircle_icon(512, (15, 23, 42, 255), symbol_scale=0.75, corner_ratio=0.22, glow=True)
dark_fav_512.save(os.path.join(BRAND_DIR, "favicon-dark-512.png"), "PNG")

# 2. Light Favicon (512x512) matching Asset 1 Favicon (Light)
light_fav_512 = make_squircle_icon(512, (240, 253, 244, 255), symbol_scale=0.75, corner_ratio=0.22, glow=False)
light_fav_512.save(os.path.join(BRAND_DIR, "favicon-light-512.png"), "PNG")

# 3. App Icon (1024x1024) matching Asset 1 App Icon
app_icon_1024 = make_squircle_icon(1024, (11, 17, 32, 255), symbol_scale=0.75, corner_ratio=0.22, glow=True)
app_icon_1024.save(os.path.join(BRAND_DIR, "app-icon-1024.png"), "PNG")

# 4. Standard PWA Icons (public/icon-192.png, public/icon-512.png)
icon_192 = make_squircle_icon(192, (15, 23, 42, 255), symbol_scale=0.76, corner_ratio=0.22, glow=True)
icon_192.save(os.path.join(PUBLIC_DIR, "icon-192.png"), "PNG")

icon_512 = make_squircle_icon(512, (15, 23, 42, 255), symbol_scale=0.76, corner_ratio=0.22, glow=True)
icon_512.save(os.path.join(PUBLIC_DIR, "icon-512.png"), "PNG")

# 5. Maskable icon (512x512) with safe-zone margin (scale 0.60 inside safe zone)
icon_maskable = make_squircle_icon(512, (15, 23, 42, 255), symbol_scale=0.60, corner_ratio=0.0, glow=True)
icon_maskable.save(os.path.join(PUBLIC_DIR, "icon-maskable-512.png"), "PNG")

# 6. Apple Touch Icon (180x180)
apple_icon = make_squircle_icon(180, (15, 23, 42, 255), symbol_scale=0.75, corner_ratio=0.22, glow=True)
apple_icon.save(os.path.join(PUBLIC_DIR, "apple-touch-icon.png"), "PNG")

# 7. Favicon 16x16 and 32x32
fav_32 = symbol_master.resize((32, 32), Image.Resampling.LANCZOS)
fav_32.save(os.path.join(PUBLIC_DIR, "favicon-32x32.png"), "PNG")

fav_16 = symbol_master.resize((16, 16), Image.Resampling.LANCZOS)
fav_16.save(os.path.join(PUBLIC_DIR, "favicon-16x16.png"), "PNG")

# 8. Multi-resolution favicon.ico (16, 32, 48)
fav_48 = symbol_master.resize((48, 48), Image.Resampling.LANCZOS)
fav_16_clean = symbol_master.resize((16, 16), Image.Resampling.LANCZOS)
fav_32_clean = symbol_master.resize((32, 32), Image.Resampling.LANCZOS)

ico_target_1 = os.path.join(PUBLIC_DIR, "favicon.ico")
ico_target_2 = os.path.join(SRC_APP_DIR, "favicon.ico")
fav_48.save(ico_target_1, format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])
fav_48.save(ico_target_2, format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])

# 9. Open Graph & Twitter Social Preview Banner (1200 x 630)
print("Rendering 1200x630 Open Graph preview image...")
og = Image.new("RGBA", (1200, 630), (10, 15, 29, 255))
og_draw = ImageDraw.Draw(og)

# Background subtle grid pattern
grid_color = (255, 255, 255, 8)
for gx in range(0, 1200, 40):
    og_draw.line([(gx, 0), (gx, 630)], fill=grid_color, width=1)
for gy in range(0, 630, 40):
    og_draw.line([(0, gy), (1200, gy)], fill=grid_color, width=1)

# Radial emerald glow in top-left / center
glow_layer = Image.new("RGBA", (1200, 630), (0, 0, 0, 0))
g_draw = ImageDraw.Draw(glow_layer)
g_draw.ellipse([(180, 40), (750, 520)], fill=(16, 185, 129, 45))
g_draw.ellipse([(850, 100), (1150, 450)], fill=(5, 150, 105, 25))
glow_blurred = glow_layer.filter(ImageFilter.GaussianBlur(radius=80))
og = Image.alpha_composite(og, glow_blurred)
og_draw = ImageDraw.Draw(og)

# Fonts
font_title = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 56)
font_brand = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 64)
font_subtitle = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 26)
font_desc = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 28)
font_badge = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 19)

# Draw Logo on top-left: Symbol (110x110) + "AlgoViz" + Subtitle
logo_sym = symbol_master.resize((104, 104), Image.Resampling.LANCZOS)
og.paste(logo_sym, (90, 85), logo_sym)

# "Algo" (white) + "Viz" (emerald #10b981) + dot
og_draw.text((215, 92), "Algo", font=font_brand, fill=(255, 255, 255, 255))
algo_w = int(font_brand.getlength("Algo"))
og_draw.text((215 + algo_w, 92), "Viz", font=font_brand, fill=(16, 185, 129, 255))
viz_w = int(font_brand.getlength("Viz"))
og_draw.text((215 + algo_w + viz_w, 92), ".", font=font_brand, fill=(52, 211, 153, 255))

og_draw.text((218, 164), "Algorithm Visualization Lab", font=font_subtitle, fill=(148, 163, 184, 255))

# Main Headline
og_draw.text((90, 245), "Understand Algorithms.", font=font_title, fill=(255, 255, 255, 255))
og_draw.text((90, 318), "See How They Work.", font=font_title, fill=(52, 211, 153, 255))

# Description
desc_text = "Interactive, deterministic algorithm visualizer with step scrubbing,\nsynchronized pseudocode, and Big-O complexity analysis."
og_draw.multiline_text((90, 410), desc_text, font=font_desc, fill=(203, 213, 225, 255), spacing=10)

# Feature Badges Pill Row
badges = [
    ("27+ Algorithms", (16, 185, 129)),
    ("Deterministic Engine", (56, 189, 248)),
    ("Multi-Language Code", (245, 158, 11)),
    ("Zero Race Conditions", (168, 85, 247)),
]

bx = 90
by = 530
for label, color in badges:
    badge_w = int(font_badge.getlength(label)) + 36
    badge_h = 42
    # Pill background
    og_draw.rounded_rectangle(
        [(bx, by), (bx + badge_w, by + badge_h)],
        radius=21,
        fill=(15, 23, 42, 230),
        outline=(51, 65, 85, 255),
        width=1
    )
    # Status dot
    og_draw.ellipse([(bx + 14, by + 17), (bx + 22, by + 25)], fill=color)
    og_draw.text((bx + 28, by + 10), label, font=font_badge, fill=(241, 245, 249, 255))
    bx += badge_w + 14

# Save OG image
og.convert("RGB").save(os.path.join(SOCIAL_DIR, "og-image.png"), "PNG", quality=95)
print("Saved og-image.png to:", os.path.join(SOCIAL_DIR, "og-image.png"))

print("Brand asset generation finished successfully!")
