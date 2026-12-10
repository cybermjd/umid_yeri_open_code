import os
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor, Color
from reportlab.lib.utils import ImageReader

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "assets", "reports")
os.makedirs(OUT, exist_ok=True)

FONT_DIR = "C:/Windows/Fonts"
pdfmetrics.registerFont(TTFont("UY", os.path.join(FONT_DIR, "arial.ttf")))
pdfmetrics.registerFont(TTFont("UY-B", os.path.join(FONT_DIR, "arialbd.ttf")))
pdfmetrics.registerFont(TTFont("UY-I", os.path.join(FONT_DIR, "ariali.ttf")))

W, H = A4
CREAM = HexColor("#F7F2E9")
INK = HexColor("#17120D")
MUTED = HexColor("#5F574B")
RED = HexColor("#A8121D")
GOLD = HexColor("#8F6A22")
LINE = HexColor("#D9CEBD")
SOFT = HexColor("#EFE7DA")

PAGE = 48
CONTENT_W = W - PAGE * 2


def wrap(text, font, size, max_width):
    words = text.split()
    lines, current = [], ""
    for word in words:
        trial = (current + " " + word).strip()
        if pdfmetrics.stringWidth(trial, font, size) <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def draw_paragraph(c, text, x, y, font="UY", size=9.4, leading=14, color=MUTED, width=CONTENT_W):
    c.setFont(font, size)
    c.setFillColor(color)
    for line in wrap(text, font, size, width):
        c.drawString(x, y, line)
        y -= leading
    return y


def draw_bullets(c, items, x, y, width):
    for item in items:
        c.setFillColor(RED)
        c.circle(x + 2.2, y + 3.2, 1.8, fill=1, stroke=0)
        c.setFont("UY", 9.3)
        c.setFillColor(INK)
        lines = wrap(item, "UY", 9.3, width - 14)
        for i, line in enumerate(lines):
            c.drawString(x + 12, y, line)
            y -= 13.5
        y -= 4.5
    return y


def footer(c, year):
    c.setStrokeColor(LINE)
    c.setLineWidth(0.7)
    c.line(PAGE, 66, W - PAGE, 66)
    c.setFont("UY", 7.6)
    c.setFillColor(MUTED)
    c.drawString(PAGE, 51, "“Ümid Yeri” Uşaq Sığınacağı · Binə qəsəbəsi, Bakı, AZ1045")
    c.drawRightString(W - PAGE, 51, "(012) 556 19 16 · (055) 311 65 30")
    c.setFont("UY", 7)
    c.setFillColor(HexColor("#8E8374"))
    c.drawString(PAGE, 38, f"İctimai məlumat xülasəsi · {year}")
    c.drawRightString(W - PAGE, 38, "Səhifə 1 / 1")


def build(year):
    path = os.path.join(OUT, f"umid-yeri-ictimai-hesabat-{year}.pdf")
    c = canvas.Canvas(path, pagesize=A4)
    c.setTitle(f"Ümid Yeri — İctimai məlumat xülasəsi {year}")
    c.setAuthor("Ümid Yeri Uşaq Sığınacağı")
    c.setSubject("İctimai məlumatlar əsasında hazırlanmış xülasə")

    c.setFillColor(CREAM)
    c.rect(0, 0, W, H, fill=1, stroke=0)

    # top red rule
    c.setFillColor(RED)
    c.rect(0, H - 8, W, 8, fill=1, stroke=0)

    # logo
    logo_path = os.path.join(ROOT, "assets", "logo-dark.png")
    if os.path.exists(logo_path):
        c.drawImage(ImageReader(logo_path), PAGE, H - 92, width=128, height=72, mask="auto", preserveAspectRatio=True)

    # top label
    c.setFont("UY-B", 7.3)
    c.setFillColor(GOLD)
    c.drawRightString(W - PAGE, H - 48, "İCTİMAİ MƏLUMAT XÜLASƏSİ")
    c.setFont("UY", 7.3)
    c.setFillColor(MUTED)
    c.drawRightString(W - PAGE, H - 61, "Açıq mənbələr əsasında")

    y = H - 138
    c.setFont("UY-B", 8)
    c.setFillColor(RED)
    c.drawString(PAGE, y, f"{year} HESABAT İLİ")
    y -= 32
    c.setFont("UY-B", 30)
    c.setFillColor(INK)
    c.drawString(PAGE, y, "Qayğı, təhsil və gələcəyə inam")
    y -= 22
    c.setStrokeColor(RED)
    c.setLineWidth(2)
    c.line(PAGE, y, PAGE + 54, y)

    y -= 28
    intro = ("“Ümid Yeri” 1997-ci ildə yaradılmış Azərbaycanın ilk uşaq sığınacağıdır. "
             "Təşkilat valideyn himayəsindən məhrum olan 18 yaşadək uşaqlara təhlükəsiz ev, "
             "davamlı təhsil, psixoloji dəstək və müstəqil həyata hazırlıq imkanı yaradır.")
    y = draw_paragraph(c, intro, PAGE, y, size=10.2, leading=15.5, color=INK)

    # facts band
    y -= 20
    band_h = 78
    c.setFillColor(SOFT)
    c.rect(PAGE, y - band_h + 16, CONTENT_W, band_h, fill=1, stroke=0)
    facts = [
        ("1997", "Təsis ili"),
        ("53", "Yaşayış yeri"),
        ("30", "İllik fasiləsiz qayğı"),
    ]
    col_w = CONTENT_W / 3
    for i, (value, label) in enumerate(facts):
        fx = PAGE + col_w * i + 16
        if i:
            c.setStrokeColor(LINE)
            c.setLineWidth(0.7)
            c.line(PAGE + col_w * i, y - band_h + 26, PAGE + col_w * i, y + 4)
        c.setFont("UY-B", 20)
        c.setFillColor(RED if i != 2 else GOLD)
        c.drawString(fx, y - 6, value)
        c.setFont("UY", 7.2)
        c.setFillColor(MUTED)
        c.drawString(fx, y - 25, label)

    y -= band_h + 24

    # two columns
    col_gap = 28
    col_w = (CONTENT_W - col_gap) / 2
    left_x = PAGE
    right_x = PAGE + col_w + col_gap

    c.setFont("UY-B", 12.2)
    c.setFillColor(INK)
    c.drawString(left_x, y, "Missiya və yanaşma")
    c.setFont("UY-B", 12.2)
    c.drawString(right_x, y, "Əsas fəaliyyət istiqamətləri")
    y -= 22

    left_items = [
        "Uşağın təhlükəsizliyini və rifahını mərkəzə qoyan fərdi qayğı planı.",
        "Təhsil, psixoloji dəstək və yaradıcılıq vasitəsilə davamlı inkişaf.",
        "18 yaşdan sonra müstəqil həyata keçid üçün praktiki hazırlıq.",
        "Ailə və cəmiyyətlə təhlükəsiz əlaqənin dəstəklənməsi.",
    ]
    right_items = [
        "Psixoloji qayğı və emosional təhlükəsizlik.",
        "Məktəbə hazırlıq və təhsil müşayiəti.",
        "Xalça toxuculuğu, rəssamlıq və əl işləri emalatxanaları.",
        "Hüquqi, sosial və tibbi müşayiət.",
        "İdman, mədəniyyət və icma tədbirləri.",
    ]
    left_y = y
    for i, item in enumerate(left_items):
        c.setFont("UY-B", 8)
        c.setFillColor(GOLD)
        c.drawString(left_x, left_y, f"0{i+1}")
        c.setFont("UY", 9.2)
        c.setFillColor(INK)
        lines = wrap(item, "UY", 9.2, col_w - 28)
        for line in lines:
            c.drawString(left_x + 24, left_y, line)
            left_y -= 13
        left_y -= 9
    right_y = draw_bullets(c, right_items, right_x, y, col_w)

    # ensure section before bottom
    y = min(left_y, right_y) - 14

    # impact approach
    c.setFont("UY-B", 12.2)
    c.setFillColor(INK)
    c.drawString(PAGE, y, "Nəticəni necə ölçürük")
    y -= 20
    metric_text = ("Hər uşaq üçün fərdi inkişaf planı, məktəb davamiyyəti və təhsil nəticələri, "
                   "psixoloji rifah göstəriciləri və müstəqil həyat bacarıqları müntəzəm izlənir. "
                   "Bu yanaşma dəstəyin uşağın real ehtiyaclarına uyğun qurulmasına imkan verir.")
    y = draw_paragraph(c, metric_text, PAGE, y, size=9.3, leading=13.6, color=MUTED)

    # note box
    y -= 12
    box_h = 62
    c.setFillColor(HexColor("#F1E8D9"))
    c.rect(PAGE, y - box_h + 12, CONTENT_W, box_h, fill=1, stroke=0)
    c.setFillColor(RED)
    c.rect(PAGE, y - box_h + 12, 4, box_h, fill=1, stroke=0)
    c.setFont("UY-B", 8)
    c.setFillColor(RED)
    c.drawString(PAGE + 14, y - 2, "ŞƏFFAFLIQ QEYDİ")
    note = ("Bu sənəd rəsmi maliyyə hesabatı deyil. Təqdim olunan məlumatlar təşkilatın açıq "
            "mənbələrdə yerləşən ictimai məlumatları əsasında hazırlanmış qısa xülasədir. "
            "Rəsmi göstəricilər və hesabatlar üçün təşkilatla birbaşa əlaqə saxlayın.")
    draw_paragraph(c, note, PAGE + 14, y - 17, size=7.9, leading=11.4, color=MUTED, width=CONTENT_W - 28)

    footer(c, year)
    c.showPage()
    c.save()
    print("created", path)


for report_year in (2023, 2024):
    build(report_year)
