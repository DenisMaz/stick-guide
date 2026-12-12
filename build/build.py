import sys
sys.path.insert(0, "/home/claude/build")
from data import INV, TECH, KICK, CURVES, SOURCES, CAT
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table,
                                TableStyle, PageBreak, KeepTogether)
from xml.sax.saxutils import escape

OUT = "/home/claude/out/Sports Rousseau - 2026-2027 Hockey Stick Lineup and Technical Comparison.pdf"
TITLE = "Sports Rousseau — Complete 2026–2027 Hockey Stick Lineup & Technical Comparison"
PW, PH = landscape(letter)
M = 0.55 * inch
W = PW - 2 * M

NAVY = colors.HexColor("#1F3346")
SLATE = colors.HexColor("#5B6B7A")
LINE = colors.HexColor("#C9D1D9")
ZEBRA = colors.HexColor("#F3F5F7")
HEAD = colors.HexColor("#E4E9EE")
ACC = colors.HexColor("#8A1C1C")

body = ParagraphStyle("b", fontName="Helvetica", fontSize=10, leading=13.5, spaceAfter=5)
small = ParagraphStyle("s", parent=body, fontSize=8.8, leading=11.5)
h1 = ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=17, leading=21, textColor=NAVY, spaceAfter=6, spaceBefore=2)
h2 = ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=12.5, leading=16, textColor=NAVY, spaceBefore=8, spaceAfter=4)
cell = ParagraphStyle("c", fontName="Helvetica", fontSize=8.3, leading=10.2)
cellb = ParagraphStyle("cb", parent=cell, fontName="Helvetica-Bold")
hcell = ParagraphStyle("hc", parent=cell, fontName="Helvetica-Bold", textColor=NAVY)
bullet = ParagraphStyle("bu", parent=body, leftIndent=12, bulletIndent=2, spaceAfter=3)


def P(t, st=cell):
    return Paragraph(t, st)


def esc(t):
    return escape(str(t))


def link(url, text):
    return f'<link href="{escape(url)}" color="#1F4E79"><u>{esc(text)}</u></link>'


def table(header, rows, widths, bold_first=True, status_col=None):
    data = [[P(esc(h), hcell) for h in header]]
    for r in rows:
        line = []
        for i, v in enumerate(r):
            if isinstance(v, Paragraph):
                line.append(v)
            else:
                st = cellb if (i == 0 and bold_first) else cell
                line.append(P(esc(v), st))
        data.append(line)
    t = Table(data, colWidths=[w * W for w in widths], repeatRows=1)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), HEAD),
        ("LINEBELOW", (0, 0), (-1, 0), 1, NAVY),
        ("LINEBELOW", (0, 1), (-1, -1), 0.4, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 3.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
    ]
    for i in range(1, len(data)):
        if i % 2 == 0:
            style.append(("BACKGROUND", (0, i), (-1, i), ZEBRA))
    t.setStyle(TableStyle(style))
    return t


def on_page(c, doc):
    c.saveState()
    c.setStrokeColor(LINE)
    c.setLineWidth(0.5)
    c.line(M, PH - M + 10, PW - M, PH - M + 10)
    c.setFont("Helvetica", 7.5)
    c.setFillColor(SLATE)
    c.drawString(M, PH - M + 14, "Sports Rousseau / Trio Hockey — Stick Lineup & Technical Comparison, 2026–2027")
    c.drawRightString(PW - M, PH - M + 14, "Catalogue snapshot: 11 Dec 2026")
    c.line(M, M - 12, PW - M, M - 12)
    c.drawString(M, M - 24, "Prices and stock change daily. Not an official Sports Rousseau document. Confirm availability with the store.")
    c.drawRightString(PW - M, M - 24, f"Page {doc.page}")
    c.restoreState()


doc = BaseDocTemplate(OUT, pagesize=landscape(letter), leftMargin=M, rightMargin=M,
                      topMargin=M, bottomMargin=M, title=TITLE,
                      author="Compiled with Claude", subject="Hockey stick comparison")
doc.addPageTemplates([PageTemplate(id="p", frames=[Frame(M, M, W, PH - 2 * M, id="f",
                      leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)], onPage=on_page)])

s = []

# ---------- Cover / methodology ----------
s.append(Paragraph(esc(TITLE), ParagraphStyle("t", parent=h1, fontSize=21, leading=26)))
s.append(Paragraph("Reference store: Sports Rousseau Laval (#3151), 4440 Autoroute Laval 440, Laval QC H7T 2P7, (450) 681-8440. "
                   "Catalogue: " + link(CAT["S"].rsplit("/", 2)[0], "triohockey.ca/en-CA/sticks") +
                   " (Trio Hockey is the shared online store for Sports Rousseau, Hockey Experts and L'Entrepôt du Hockey).", body))

cover_l = [
    Paragraph("Scope", h2),
    Paragraph("Every player-stick listing in the Senior (200), Intermediate (138), Junior (200) and Youth (65) categories was loaded on "
              "11 Dec 2026 and consolidated by model. Colourways, flexes, curves and lengths of the same model are merged; tiers, "
              "generations and player categories are kept separate. Goalie sticks, ministicks and dek sticks are excluded. "
              "The Senior brand counts were Bauer 75, Sherwood 45, CCM 40, Warrior 21, TRUE 17 and Trio Hockey house brand 2.", body),
    Paragraph("Three separate questions", h2),
    Paragraph("<b>1. Listed online</b> - every model in this document was on triohockey.ca on 11 Dec 2026.", bullet),
    Paragraph("<b>2. Current 2026-27 model</b> - marked only where a manufacturer or retailer source dates it to 2026. "
              "2025 releases with no newer successor are marked '2025 line, still current'.", bullet),
    Paragraph("<b>3. Physically in stock at Laval</b> - <font color='#8A1C1C'><b>not verified for any model except one spot check.</b></font> "
              "See limitations.", bullet),
]
cover_r = [
    Paragraph("Specification rules", h2),
    Paragraph("Specs come from each model's own Trio Hockey product page, cross-checked against manufacturer pages and major "
              "retailers (Pure Hockey, Ice/Inline Warehouse, HockeyMonkey, The Hockey Shop). Nothing is copied between tiers or generations. "
              "Gaps read <i>Not specified / unable to verify</i>. Items marked * come from a third-party retailer rather than Trio. "
              "Where sources disagree, both are shown.", body),
    Paragraph("Limitations", h2),
    Paragraph("<b>Laval stock.</b> Trio's store-availability tool works one SKU (hand + flex + curve) at a time. A manual check on "
              "11 Dec 2026, about 17:15 ET, showed the S26 Pulse 2 Senior 87 flex P28 left-hand 'In Stock' at Sports Rousseau Laval. "
              "Running that check across roughly 2,000 SKUs was not possible in this session, so no other model is confirmed in store. "
              "Trio says store inventory updates hourly and recommends phoning before visiting.", body),
    Paragraph("<b>Release years.</b> 'Not verified' means no reliable dating source was found. Prices are Trio's online Senior "
              "prices and change often.", body),
]
s.append(Table([[cover_l, cover_r]], colWidths=[W * 0.49, W * 0.51],
               style=[("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0),
                      ("RIGHTPADDING", (0, 0), (0, 0), 14)]))
s.append(PageBreak())

s.append(Paragraph("Kick-point terminology", h1))
s.append(Paragraph("The kick point is where the shaft bends most as you load a shot. Where you put your bottom hand and how hard you "
                   "push decide which part of the shaft does the work.", body))
s.append(table(["Profile", "Where it bends", "How it feels", "Best for", "Examples here"], [
    ("Low / ultra-low", "Close to the blade and taper", "Loads with little effort; the blade snaps back fast", "Wrist and snap shots in tight, fast release", "Bauer Vapor, CCM Ribcor, Warrior Covert, TRUE HZRDUS"),
    ("Mid", "Middle of the shaft, below the bottom hand", "Takes more force to load and stores more energy", "Slap shots, one-timers, heavy shots", "Bauer Supreme, CCM Tacks, Warrior Novium"),
    ("Hybrid", "Low or mid, depending on hand position", "Quick when the bottom hand is low, heavier when it is high", "All-round players", "CCM JetSpeed, Warrior Alpha, Sherwood CODE"),
    ("Dual-zone / Fusion", "Two engineered zones in one shaft", "Bauer FUSION loads like a mid and releases like a low. Sherwood DuoFire is a low zone plus a higher second zone", "Players between low and mid", "Bauer Pulse / Pulse 2, Sherwood Rekker / DLX, TRUE Project X Glitch"),
    ("Adaptive", "Marketed as moving along the shaft", "TRUE SmartFlex AI claims to shift between low, mid and high with hand placement and force", "Players who change hand position a lot", "TRUE Catalyst Nitro / 5X 2026, Project X Storm"),
], [0.13, 0.19, 0.27, 0.18, 0.23]))
s.append(Spacer(1, 6))
s.append(Paragraph("Tiers in this document: <b>Elite (flagship)</b> = top retail model; <b>Elite / innovation</b> = Bauer's ADV One / Pulse, "
                   "CCM's Vizion and TRUE's Project X, priced like flagships but built around a newer idea; <b>Elite-value</b> = second tier; "
                   "<b>Mid-range / Team</b>; <b>Performance / Recreational</b> = entry level.", small))
s.append(PageBreak())

# ---------- Section 1: inventory ----------
s.append(Paragraph("Section 1 — Complete model inventory", h1))
s.append(Paragraph("Categories: S = Senior, I = Intermediate, J = Junior, Y = Youth. Price is Trio Hockey's Senior online price "
                   "(or the lowest category listed). The link opens a representative Trio product page.", small))
for brand in ["Bauer", "CCM", "Warrior", "Sherwood", "TRUE"]:
    rows = []
    for (m, gen, st, tier, cats, price, url) in INV[brand]:
        rows.append((m, gen, st, tier, cats, price, P(link(url, "View listing"))))
    if brand != "Bauer":
        s.append(PageBreak())
    s.append(Paragraph(f"Section 1 \u2014 {brand}" if brand != "Bauer" else brand, h2))
    s.append(table(["Model (as listed)", "Generation / year", "Status", "Tier", "Categories", "Price (CAD)", "Link"],
                   rows, [0.25, 0.14, 0.19, 0.13, 0.08, 0.13, 0.08]))
s.append(Spacer(1, 6))
s.append(Paragraph("<b>Also listed (not in the five-brand scope):</b> Trio Hockey Blackline LK / LK 64\" house-brand stick, $159.99: "
                   "low kick, Blackline 25K carbon, traditional shaft shape, 395 g (Trio).", small))
s.append(PageBreak())

# ---------- Section 2: specs ----------
s.append(Paragraph("Section 2 — Technical specifications", h1))
s.append(Paragraph("Specs are from the model's Trio Hockey page unless marked * (third-party retailer). "
                   "'" + "Not specified / unable to verify" + "' means neither Trio nor a checked source states it.", small))
for brand in ["Bauer", "CCM", "Warrior", "Sherwood", "TRUE"]:
    if brand != "Bauer":
        s.append(PageBreak())
    s.append(Paragraph(f"Section 2 \u2014 {brand}" if brand != "Bauer" else brand, h2))
    s.append(table(["Model", "Kick point", "Taper", "Shaft construction & shape", "Blade / core", "Other"],
                   TECH[brand], [0.16, 0.20, 0.10, 0.24, 0.17, 0.13]))
s.append(PageBreak())

# ---------- Section 3: kick comparison ----------
s.append(Paragraph("Section 3 — Kick-point comparison across brands", h1))
s.append(table(["Brand", "Family", "Kick profile", "How it works / notes", "Suits"], KICK,
               [0.09, 0.15, 0.17, 0.39, 0.20]))
s.append(Spacer(1, 8))
s.append(Paragraph("Proprietary and dual-zone profiles", h2))
for t in [
    "<b>Bauer FUSION (Pulse, Pulse 2).</b> Bauer describes two separate energy zones in the shaft. You load it like a mid-kick and it releases like a low-kick. "
    "Retailers label it differently (Trio: 'low kick with a mid kick point feel'; Pure Hockey: 'Mid'), so do not treat it as a plain low or mid stick. "
    "Compare it in hand against a Vapor (low) and a Supreme (mid).",
    "<b>Bauer ADV Low (ADV One).</b> Bauer calls it a low kick with a focused energy zone near the bottom of the shaft. It is a separate design from Vapor's TWITCH-taper low kick.",
    "<b>Sherwood DuoFire (Rekker Morph, DLX Motion Pro, P.M.P.X. 9950).</b> A main low-kick zone plus a second loading zone higher up for shots taken with the hands high. Retailers list it under low kick.",
    "<b>CCM Hybrid (JetSpeed).</b> Soft, stiff and soft zones (the 'power hinge'). Where it bends depends on how high your bottom hand sits.",
    "<b>TRUE SmartFlex AI (Catalyst 2026, Project X Storm).</b> Marketed as adaptive across low, mid and high zones. One major retailer calls the Catalyst Nitro a "
    "'low-kick profile', so the marketing claim is not independently verified.",
    "<b>Generation changes inside one family:</b> CCM Vizion went from ultra-low (original) to supercharged mid (Vizion 26). Bauer's beginner X Series is listed as low kick for S23 "
    "and mid kick for S25. Check the generation, not just the family name.",
]:
    s.append(Paragraph(t, bullet, bulletText="•"))
s.append(PageBreak())

# ---------- Section 4: curves ----------
s.append(Paragraph("Section 4 — Cross-brand curve conversion", h1))
s.append(Paragraph("<b>These are approximate equivalents, not identical blades.</b> Brands differ in lie, toe shape, face angle, rocker, "
                   "blade height and length, even when charts group them together. TRUE renamed its patterns (TC2 is now T92, TC4 is now T28, MC is now T88, "
                   "TC6 is now T90T), so older and newer TRUE sticks can carry different labels for the same curve.", body))
s.append(table(["Bauer", "CCM", "Warrior", "TRUE", "Sherwood", "Shape (curve, face, toe, lie)", "Confidence / correction"],
               CURVES, [0.09, 0.14, 0.13, 0.17, 0.13, 0.19, 0.15]))
s.append(Spacer(1, 8))
s.append(Paragraph("Corrections to the starting chart", h2))
for t in [
    "<b>P88 row:</b> CCM has both a P88 and a P40. Inline/Ice Warehouse match Bauer P88 to CCM P88, while TRUE's own chart matches it to P40. Try both.",
    "<b>P90TM row:</b> TRUE's chart shows no Warrior equivalent. Warrior does sell a W90TM, but no cross-brand chart checked here confirms it matches. "
    "For Sherwood, Inline Warehouse lists PP90MX and TRUE lists PP90T. All are max-height blades.",
    "<b>P02 row:</b> Warrior W02 and TRUE HCS are confirmed matches for Bauer P02 (lie 5, open face, square toe). CCM P20 could not be verified. "
    "Sherwood PP05 matches Warrior W05, not P02.",
    "<b>Max-height variants</b> (Bauer P92M, Warrior M03 / M28 / M88, Sherwood PP92MX / PP28MX / PP26MX) have a taller blade. They are not swaps for the standard-height versions.",
    "<b>Lie</b> varies by brand and sometimes by size: TRUE T28 is lie 5.0 in junior and 5.5 in senior. CCM P29 and TRUE T92 are lie 6, while T92.5 is lie 5.",
]:
    s.append(Paragraph(t, bullet, bulletText="•"))
s.append(Paragraph("What to compare when switching brands: <b>lie</b> (blade angle to the ice; it should sit flat in your stance), "
                   "<b>curve location</b> (heel, mid or toe), <b>depth</b>, <b>face angle</b> (open lifts the puck), <b>toe shape</b> "
                   "(round is better for toe drags, square for board battles), <b>rocker</b>, and <b>blade height and length</b>. "
                   "Hold the two sticks side by side in the store.", body))
s.append(PageBreak())

# ---------- Section 5: buying ----------
s.append(Paragraph("Section 5 — Buying reference", h1))
left = [Paragraph("Tier differences (same family)", h2)]
for t in [
    "<b>Pro / flagship ($400-460):</b> lightest builds (about 350-370 g Senior), premium carbon (Bauer TeXtreme/ACL 2.0, CCM Sigma ST2X + Nanolite Shield, "
    "Warrior Minimus 25, Sherwood Blackline NXT / 25K Pyrofil), the brand's best blade core and vibration tech, and grip options.",
    "<b>Elite-value / second tier ($230-300):</b> same kick profile, heavier layup (e.g. Sigma STP, Minimus 15, 15K carbon) and a simpler blade. Usually the best value.",
    "<b>Team / Performance ($140-200):</b> UD carbon or spread tow, basic blade core (FuelCore, Cellcore, Tri-Force), noticeably heavier.",
    "<b>Recreational / entry (under $130):</b> durability over feel. The kick label may differ from the flagship (e.g. Bauer X Series).",
    "<b>Intermediate / Junior / Youth:</b> same names but shorter, with lower flex. Junior-only models (Supreme JR, Rekker R-series, Playrite) use youth-specific blades.",
]:
    left.append(Paragraph(t, bullet, bulletText="•"))
left.append(Paragraph("Generation traps in this catalogue", h2))
for t in [
    "S25 and S26 Vapor FlyLite are listed side by side at the same price with identical spec text.",
    "Vizion (low) and Vizion 26 (mid) are fundamentally different sticks.",
    "Previous flagships on clearance (Nexus Tracer, Tacks XF Pro, Trigger 10 Pro, QR6 Pro, Novium 2 Pro, Encrypt Pro, Rekker Legend Pro) are often 35-50% off.",
    "HZRDUS 24 Pro Stock sticks carry no warranty, per Trio.",
]:
    left.append(Paragraph(t, bullet, bulletText="•"))
right = [Paragraph("What to check in person", h2)]
for t in [
    "<b>Exact SKU:</b> hand, flex, curve, length and colourway (S25 vs S26, White Edition, 64\" version).",
    "<b>Flex after cutting:</b> stiffness rises about 3% for every inch removed (The Hockey Shop), so an 85 cut 2\" plays closer to 90.",
    "<b>Lie:</b> in your skating stance the whole bottom edge of the blade should touch the floor.",
    "<b>Shaft shape:</b> round (Vapor, ADV One), square/T (Tacks XF Ghost, T-series), concave R-shape (CCM), E-shape (Ribcor), five-sided (Supreme Fuse). Comfort matters more than marketing.",
    "<b>Grip vs clear finish</b> and the balance point (flex the stick and stickhandle with it).",
    "<b>Blade condition</b> on display sticks: chips at the toe, delamination at the heel.",
    "<b>Price match / clearance:</b> compare the in-store tag with the Trio online price.",
]:
    right.append(Paragraph(t, bullet, bulletText="•"))
right.append(Paragraph("Specs that matter most, in order", h2))
for i, t in enumerate(["Flex (after cutting) and length", "Curve and lie", "Kick profile vs. how you shoot",
                       "Shaft shape / grip comfort", "Weight and balance", "Blade feel and durability tech"], 1):
    right.append(Paragraph(f"{i}. {t}", ParagraphStyle("n", parent=body, leftIndent=10, spaceAfter=2)))
s.append(Table([[left, right]], colWidths=[W * 0.5, W * 0.5],
               style=[("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0),
                      ("RIGHTPADDING", (0, 0), (0, 0), 14)]))
s.append(PageBreak())

# ---------- Section 6: sources ----------
s.append(Paragraph("Section 6 — Sources", h1))
s.append(Paragraph("Model-level Trio Hockey product links are in Section 1. The sources below back the kick-point, generation and curve claims. "
                   "All were accessed on 11 Dec 2026.", small))
half = (len(SOURCES) + 1) // 2
def src_rows(lst, start):
    return [(str(start + i), P(link(u, n))) for i, (n, u) in enumerate(lst)]
tl = table(["#", "Source"], src_rows(SOURCES[:half], 1), [0.03, 0.46], bold_first=False)
tr = table(["#", "Source"], src_rows(SOURCES[half:], half + 1), [0.03, 0.46], bold_first=False)
s.append(Table([[tl, tr]], colWidths=[W * 0.5, W * 0.5],
               style=[("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0)]))

doc.build(s)
print("ok", OUT)
