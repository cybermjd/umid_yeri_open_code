from PIL import Image, ImageOps, ImageEnhance, ImageDraw
import os

SRC = "assets/img"
OUT = "assets/img/site"
os.makedirs(OUT, exist_ok=True)

def load(name):
    return Image.open(os.path.join(SRC, name)).convert("RGB")

def save(im, name, w, h=None, q=84, fit=True, centering=(0.5, 0.5), enhance=None):
    if fit and h:
        im = ImageOps.fit(im, (w, h), method=Image.LANCZOS, centering=centering)
    else:
        im.thumbnail((w, w if h is None else h), Image.LANCZOS)
    if enhance:
        im = ImageEnhance.Color(im).enhance(enhance[0])
        im = ImageEnhance.Contrast(im).enhance(enhance[1])
    im.save(os.path.join(OUT, name), "WEBP", quality=q, method=6)
    print(name, im.size, os.path.getsize(os.path.join(OUT, name)) // 1024, "KB")

def crop_save(im, box, name, size, q=86):
    im = im.crop(box)
    im = ImageOps.fit(im, size, method=Image.LANCZOS)
    im.save(os.path.join(OUT, name), "WEBP", quality=q, method=6)
    print(name, im.size, os.path.getsize(os.path.join(OUT, name)) // 1024, "KB")

building = load("pres_9u6wnysi5b_009.jpg")
save(building, "hero-building.webp", 1100, 1375, centering=(0.5, 0.45), enhance=(0.95, 1.02))
save(building, "gallery-building.webp", 1200, 800, centering=(0.5, 0.5))
save(building, "og-image.webp", 1200, 630, centering=(0.5, 0.55), q=86)

carpet = load("pres_9twjgiemny_001.jpg")
save(carpet, "hero-inset.webp", 620, 620, centering=(0.5, 0.55))
save(carpet, "gallery-carpet.webp", 1200, 800, centering=(0.5, 0.55))
save(carpet, "activity-creativity.webp", 900, 700, centering=(0.5, 0.55))

crafts = load("pres_6iryo2ln53_017.jpg")
save(crafts, "about-craft.webp", 1200, 900, centering=(0.5, 0.5))
save(crafts, "gallery-crafts.webp", 1200, 800, centering=(0.5, 0.5))

hug = load("pres_5g6m223vh4_007.jpg")
save(hug, "about-hug.webp", 700, 700, centering=(0.5, 0.45))
save(hug, "activity-psychology.webp", 900, 700, centering=(0.5, 0.45))
save(hug, "gallery-hug.webp", 1200, 800, centering=(0.5, 0.45))

children = load("pres_94hkwlndqw_006.jpg")
save(children, "gallery-children.webp", 1200, 800, centering=(0.5, 0.5))

hall = load("pres_iun97iz60_002.jpg")
save(hall, "activity-integration.webp", 900, 700, centering=(0.5, 0.5))
save(hall, "gallery-hall.webp", 1200, 800, centering=(0.5, 0.5))

classroom = load("pres_9ppnaf4lc3_010.jpg")
save(classroom, "activity-education.webp", 900, 700, centering=(0.5, 0.5))

meeting = load("pres_42vx9ucupt_003.jpg")
save(meeting, "activity-legal.webp", 900, 700, centering=(0.5, 0.5))

dining = load("pres_5rpfi0iuff_004.jpg")
save(dining, "activity-health.webp", 900, 700, centering=(0.5, 0.5))

art = load("pres_4yo5hridu0_016.jpg")
save(art, "gallery-art.webp", 1200, 800, centering=(0.5, 0.5))

visit2019 = load("pres_2kb0xr0qiy_008.jpg")
save(visit2019, "visit-2019.webp", 1200, 760, centering=(0.5, 0.45))
save(visit2019, "gallery-visit-2019.webp", 1200, 800, centering=(0.5, 0.45))

visit2025a = load("ley_4.jpg")
save(visit2025a, "visit-2025.webp", 900, 1080, centering=(0.5, 0.5))
save(visit2025a, "gallery-visit-2025a.webp", 900, 1080, centering=(0.5, 0.5), q=85)

visit2025b = load("ley_10.jpg")
save(visit2025b, "gallery-visit-2025b.webp", 900, 1080, centering=(0.5, 0.5), q=85)

visit2025c = load("ley_15.jpg")
save(visit2025c, "gallery-visit-2025c.webp", 900, 1080, centering=(0.5, 0.5), q=85)

ig1 = load("ig_1.jpg")
save(ig1, "gallery-graduates.webp", 640, 640, q=85)
ig4 = load("ig_4.jpg")
save(ig4, "gallery-dress.webp", 480, 600, q=85)
ig10 = load("ig_10.jpg")
save(ig10, "gallery-talents.webp", 640, 502, q=85)
ig11 = load("ig_11.jpg")
save(ig11, "gallery-guitar.webp", 640, 640, q=85)

# product crops
el1 = load("el_1.jpg")
crop_save(el1, (55, 95, 675, 470), "product-carpet-name.webp", (700, 700))
el2 = load("el_2.jpg")
crop_save(el2, (45, 40, 670, 440), "product-carpet-heart.webp", (700, 700))
el3 = load("el_3.jpg")
crop_save(el3, (25, 35, 675, 450), "product-carpet-nuray.webp", (700, 700))

# red dolls from the crafts shelf
crop_save(crafts, (890, 140, 1290, 420), "product-doll.webp", (700, 520))
# landscape painting
crop_save(crafts, (1190, 590, 1935, 1195), "product-painting.webp", (700, 540))
# pomegranate painting
crop_save(crafts, (185, 80, 520, 410), "product-pomegranate.webp", (700, 700))
# white doll
crop_save(crafts, (420, 910, 690, 1200), "product-doll-white.webp", (520, 640))

# OG image: gradient + logo
og = Image.open(os.path.join(OUT, "og-image.webp")).convert("RGB")
grad = Image.new("L", (1200, 630), 0)
d = ImageDraw.Draw(grad)
for x in range(1200):
    d.line([(x, 0), (x, 630)], fill=int(210 * (1 - x / 1200)))
dark = Image.new("RGB", (1200, 630), (10, 10, 12))
og = Image.composite(dark, og, grad)
logo = Image.open("assets/logo-white.png").convert("RGBA")
logo.thumbnail((300, 300))
og.paste(logo, (56, 630 - logo.height - 48), logo)
og.save(os.path.join(OUT, "og-image.jpg"), "JPEG", quality=88, optimize=True)
print("og-image.jpg", os.path.getsize(os.path.join(OUT, "og-image.jpg")) // 1024, "KB")
