import sys, json, re, html
sys.path.insert(0, "/home/claude/build")
from data import INV, TECH, KICK, NS

# INV model -> TECH model (same brand)
MAP = {
 "HO26 ADV One": "HO26 ADV One", "S26 Pulse 2 (+ White Edition)": "S26 Pulse 2", "S26 Supreme Fuse": "S26 Supreme Fuse",
 "S26 Supreme F50 Pro": "S26 Supreme F50 Pro", "S26 Supreme Pro": "S26 Supreme Pro", "S26 Supreme F40": "S26 Supreme F40",
 "S26 Supreme JR": "S26 Supreme JR", "S26 Vapor FlyLite": "S26 / S25 Vapor FlyLite", "S25 Vapor FlyLite": "S26 / S25 Vapor FlyLite",
 "S25 Vapor FlyPro": "S25 Vapor FlyPro", "S25 Vapor League": "S25 Vapor League", "S25 Vapor Fly40": "S25 Vapor Fly40",
 "S25 X Series": "S25 X Series", "S25 Vapor (Jr / Yth)": "S25 Vapor (Jr/Yth)", "PROTO2 (+ White)": "PROTO2", "Pulse (1st gen)": "Pulse (1st gen)",
 "S24 Nexus Tracer Grip": "S24 Nexus Tracer Grip", "S24 Nexus E50 Pro Grip": "S24 Nexus E50 Pro / E40", "S24 Nexus E40 Grip": "S24 Nexus E50 Pro / E40",
 "S23 Vapor Hyperlite2 Grip": "S23 Vapor Hyperlite2 (Jr)", "S23 Vapor X4 / X3 / Vapor Grip": "S23 Vapor X4 / X3 (Jr)",
 "Jetspeed FT Ghost 2": "Jetspeed FT Ghost 2", "Jetspeed FT9 Pro": "Jetspeed FT9 Pro", "Vizion 26 (Vizion 2)": "Vizion 26",
 "Tacks Recharge Pro (+ White Ed.)": "Tacks Recharge Pro", "Tacks Recharge": "Tacks Recharge / Recharge 70", "Tacks Recharge 70": "Tacks Recharge / Recharge 70",
 "Ribcor Trigger Unleashed Pro (+ Top Shaft)": "Ribcor Trigger Unleashed Pro", "Ribcor Trigger Unleashed XT": "Ribcor Trigger Unleashed XT",
 "Ribcor Trigger Unleashed": "Ribcor Trigger Unleashed", "Ribcor Trigger 80 / Trigger 60": "Ribcor Trigger 80 / 60",
 "Jetspeed FTW / FTW Pro (women's)": "Jetspeed FTW Pro / FTW", "Jetspeed FT8 / FT8S": "Jetspeed FT8 / FT8S", "Jetspeed FT880 / FT860": "Jetspeed FT880 / FT860",
 "Jetspeed FT8 Pro": "Jetspeed FT8 Pro", "Jetspeed FT7 Pro": "Jetspeed FT7 Pro", "Tacks XF Ghost": "Tacks XF Ghost", "Tacks XF Pro": "Tacks XF Pro / XF",
 "Tacks XF / XF 70": "Tacks XF Pro / XF", "Ribcor Trigger 10 Pro (+ Teal, Chrome)": "Ribcor Trigger 10 Pro", "Ribcor Trigger 9 Pro / 9K / 9": "Ribcor Trigger 9 Pro / 9K / 9",
 "Vizion (original, low kick)": "Vizion (original)",
 "Covert QR7 Pro": "Covert QR7 Pro / Schaef Daddy", "Schaef Daddy Young Gunz QR7 Pro": "Covert QR7 Pro / Schaef Daddy", "Covert QR7": "Covert QR7",
 "Covert QR7 Team / QR7 Rev (Jr)": "Covert QR7 Team / Rev", "Novium 3 Pro": "Novium 3 Pro", "Novium 3 SP": "Novium 3 SP", "Alpha LX3 Pro": "Alpha LX3 Pro",
 "Alpha LX3 Team / LX3 Comp (Jr)": "Alpha LX3 Team / Comp", "Electro": "Electro", "Alpha Deluxe / Covert Deluxe (+ White)": "Alpha Deluxe / Covert Deluxe",
 "Covert QR6 Pro / QR6 T / QR6 Rev": "Covert QR6 Pro", "Novium 2 Pro (+ White)": "Novium 2 Pro / 2 SP", "Novium 2 SP / Novium SP (Jr)": "Novium 2 Pro / 2 SP",
 "CODE Photon Pro (+ 64\")": "CODE Photon Pro", "CODE Photon 1 (+ 64\")": "CODE Photon 1 / 2", "CODE Photon 2 (+ 64\")": "CODE Photon 1 / 2", "CODE Photon 3": "CODE Photon 3",
 "Rekker Morph Pro (+ 64\", Canada Ed.)": "Rekker Morph Pro", "Rekker DüsselMorph Pro": "Rekker DüsselMorph Pro", "Rekker Morph 1 / 2 / 3": "Rekker Morph 1 / 2 / 3", "Rekker R10 / R20 / R30 / R40": "Rekker R10-R40 (Jr/Yth)",
 "DLX Motion Pro": "DLX Motion Pro", "T120 Pro / T90 G3 / T60X (+ 64\")": "T120 Pro / T90 G3 / T60X", "P.M.P.X. 9950 / P.M.P. 7000 / 5030": "P.M.P.X. 9950 / P.M.P. 7000 / 5030",
 "Playrite 0 / 1 / 2 / 3": "Playrite 0-3", "CODE Encrypt Pro (+ Miami Ice LE)": "CODE Encrypt Pro / 1 / 2", "CODE Encrypt 1 / 2 / 3 / 4": "CODE Encrypt Pro / 1 / 2",
 "Code TMP 2": "CODE Encrypt 3 / 4, Code TMP 2", "Rekker Legend Pro / 1 / 2 / 3": "Rekker Legend Pro / 1 / 2",
 "Catalyst Nitro 2026": "Catalyst Nitro 2026", "Catalyst 5X 2026": "Catalyst 5X 2026", "Project X Glitch": "Project X Glitch", "HZRDUS Smoke": "HZRDUS Smoke",
 "HZRDUS 5X5": "HZRDUS 5X5", "Project X Storm 2025": "Project X Storm 2025", "HZRDUS 24 Pro Stock (10 player models)": "HZRDUS 24 Pro Stock",
}

EXTRA = {
 "S24 Nexus Performance Grip": ("", "Mid", NS, NS, "15K carbon fibre blade", "Junior/youth; 52\" length"),
 "S23 X Series Grip": ("", "Low", NS, NS, "UD carbon blade", "Recreational; note S25 X Series is listed as mid"),
 "Jetspeed FT Team 6": ("", "Hybrid", "Skeleton+", "Sigmatex spread-tow shaft; R-Geometry", "JF-90 lightweight blade with Peel-Ply", "FT Microfeel grip; Intermediate only"),
 "Jetspeed FT670 / Performance 10-40 / Jetspeed / FT (Yth)": ("", "FT670: Hybrid; youth models: " + NS, NS, "FT670: R-Geometry; Performance: Sigma STP, youth shaft", "FT670: 18K weave, JS4 stiff; youth: stiff blade to help lift the puck", "Full grip on youth models"),
 "Barbie x CCM Jetspeed FTW": ("", NS, NS, "Full grip", "Stiff composite blade to help lift the puck", "Development stick for young girls"),
 "Ribcor 96K / 94K": ("", "Low", NS, "96K: E-shape; 94K: R-Geometry", "96K: Ascent 2 with C6 weave; 94K: stiff composite", "Entry level"),
 "Playrite 0 / 1 / 2 / 3": ("", NS, NS, "Youth/junior geometry for small hands", NS, "0: 44\"/10 flex, 1: 46\"/25, 2: 48\"/35, 3: 52\"/45"),
}

def kick_cat(brand, m):
    s = m.lower()
    if m in ("Playrite 0 / 1 / 2 / 3", "HZRDUS 24 Pro Stock (10 player models)", "Barbie x CCM Jetspeed FTW", "Electro"): return "unknown"
    if brand == "TRUE":
        if "catalyst" in s or "storm" in s: return "adaptive"
        if "glitch" in s: return "lowmid"
        return "low"
    if brand == "Bauer":
        if "pulse" in s: return "lowmid"
        if "vapor" in s or "adv" in s or "hyperlite" in s or "s23 x" in s: return "low"
        return "mid"
    if brand == "CCM":
        if "unleashed" in s or "vizion (original" in s: return "ultra"
        if "ribcor" in s: return "low"
        if "tacks" in s or "vizion 26" in s: return "mid"
        return "hybrid"
    if brand == "Warrior":
        if "qr6" in s: return "ultra"
        if "covert" in s or "schaef" in s: return "low"
        if "novium" in s: return "mid"
        if "alpha" in s: return "hybrid"
    if brand == "Sherwood":
        if "rekker" in s or "dlx" in s or "p.m.p" in s: return "duo"
        if "code" in s: return "hybrid"
        if s.startswith("t1"): return "mid"
    return "unknown"

def status_cat(st):
    if "clearance" in st.lower(): return "clear"
    if st.startswith("Current") or st.startswith("2025 line"): return "current"
    if st.startswith("Limited"): return "le"
    if st.startswith("Previous"): return "prev"
    return "unclear"

def num(price):
    m = re.search(r"\d+\.\d\d", price)
    return float(m.group()) if m else None

tech_idx = {b: {r[0]: r for r in rows} for b, rows in TECH.items()}
models = []
for b, rows in INV.items():
    for (m, gen, st, tier, cats, price, url) in rows:
        t = tech_idx[b].get(MAP.get(m, ""), None) or EXTRA.get(m)
        models.append(dict(b=b, m=m, g=gen, st=st, sc=status_cat(st), tier=tier, cats=cats.split(), pr=price,
                           pn=num(price), jrprice=price.startswith(("Jr", "Yth", "Int")), url=url, k=kick_cat(b, m),
                           kick=t[1] if t else NS, taper=t[2] if t else NS, shaft=t[3] if t else NS,
                           blade=t[4] if t else NS, other=t[5] if t else "-"))

split = []
for x in models:
    if x["m"].startswith("Alpha Deluxe / Covert Deluxe"):
        a = dict(x, m="Alpha Deluxe (+ White)", k="hybrid", kick="Hybrid (Alpha LX3 Pro build)", taper="Saber taper", blade="FuelCore Ultra")
        c = dict(x, m="Covert Deluxe (+ White)", k="low", kick="Low (Covert QR Pro build)", taper="QR Edge taper", blade="Edge polymer core",
                 url=x["url"].replace("p-alpha-deluxe-senior-composite-hockey-stick/235202/235202-2", "p-covert-deluxe-senior-composite-hockey-stick/235189/235189-1"))
        split += [a, c]
    else:
        split.append(x)
models = split
MAKER = {"HO26 ADV One","S26 Pulse 2 (+ White Edition)","S26 Supreme Fuse","S26 Supreme F50 Pro","S26 Supreme Pro","S26 Supreme F40","S26 Supreme JR",
 "S26 Vapor FlyLite","S25 Vapor FlyLite","S25 Vapor FlyPro","S25 Vapor Fly40","S25 X Series","PROTO2 (+ White)","Pulse (1st gen)","S24 Nexus Tracer Grip",
 "Jetspeed FT Ghost 2","Jetspeed FT9 Pro","Vizion 26 (Vizion 2)","Tacks Recharge Pro (+ White Ed.)","Tacks Recharge","Tacks Recharge 70",
 "Ribcor Trigger Unleashed Pro (+ Top Shaft)","Ribcor Trigger Unleashed XT","Ribcor Trigger Unleashed","Ribcor Trigger 80 / Trigger 60",
 "Jetspeed FTW / FTW Pro (women's)","Jetspeed FT8 / FT8S","Jetspeed FT880 / FT860","Jetspeed FT8 Pro","Tacks XF / XF 70",
 "Covert QR7 Pro","Schaef Daddy Young Gunz QR7 Pro"}
RETAIL = {"Novium 3 Pro","Novium 3 SP","Alpha LX3 Pro","Covert QR7","Catalyst Nitro 2026","Catalyst 5X 2026","Project X Glitch","HZRDUS Smoke",
 "CODE Photon Pro (+ 64\")","Rekker Morph Pro (+ 64\", Canada Ed.)","Rekker DüsselMorph Pro","DLX Motion Pro","Novium 2 Pro (+ White)","Covert QR6 Pro / QR6 T / QR6 Rev","Tacks XF Ghost"}
for x in models:
    x["v"] = "maker" if x["m"] in MAKER else "retail" if x["m"] in RETAIL else ""
CRAW = json.load(open("/home/claude/build/curves.json"))
FRAW = json.load(open("/home/claude/build/flex.json"))
FBY = {}
for k, v in FRAW.items():
    b, t = k.split("|", 1)
    FBY.setdefault(b.upper(), {})[t] = v
CBY = {}
for k, v in CRAW.items():
    b, t = k.split("|", 1)
    CBY.setdefault(b.upper(), {})[t] = v
CX = {
 "S26 Pulse 2 (+ White Edition)": ["S26 Pulse 2", "S26 Pulse 2 White Edition"], "S26 Vapor FlyLite": ["S26 Vapor Flylite"], "S25 Vapor FlyLite": ["S25 Vapor Flylite"],
 "S25 Vapor FlyPro": ["S25 Vapor Flypro"], "S25 Vapor (Jr / Yth)": ["S25 Vapor"], "PROTO2 (+ White)": ["PROTO2", "PROTO2 White"], "Pulse (1st gen)": ["Pulse"],
 "S23 Vapor X4 / X3 / Vapor Grip": ["S23 Vapor X4 Grip", "S23 Vapor X3 Grip", "S23 Vapor Grip"],
 "Vizion 26 (Vizion 2)": ["Vizion 26"], "Tacks Recharge Pro (+ White Ed.)": ["Tacks Recharge Pro", "Tacks Recharge Pro White Edition"],
 "Ribcor Trigger Unleashed Pro (+ Top Shaft)": ["Ribcor Trigger Unleashed Pro", "Ribcor Trigger Unleashed Pro Top Shaft"],
 "Ribcor Trigger 80 / Trigger 60": ["Ribcor Trigger 80", "Ribcor Trigger 60"], "Jetspeed FTW / FTW Pro (women's)": ["Jetspeed FTW", "Jetspeed FTW Pro"],
 "Jetspeed FT8 / FT8S": ["Jetspeed FT8", "Jetspeed FT8S"], "Jetspeed FT880 / FT860": ["Jetspeed FT880", "Jetspeed FT860"],
 "Jetspeed FT670 / Performance 10-40 / Jetspeed / FT (Yth)": ["Jetspeed FT670", "Jetspeed Performance 10", "Jetspeed Performance 20", "Jetspeed Performance 30", "Jetspeed Performance 40", "Jetspeed", "Jetspeed FT"],
 "Tacks XF / XF 70": ["Tacks XF", "Tacks XF 70"], "Ribcor Trigger 10 Pro (+ Teal, Chrome)": ["Ribcor Trigger 10 Pro", "Ribcor Trigger 10 Pro Teal", "Ribcor Trigger 10 Pro Chrome"],
 "Ribcor Trigger 9 Pro / 9K / 9": ["Ribcor Trigger 9 Pro", "Ribcor Trigger 9K", "Ribcor Trigger 9"], "Ribcor 96K / 94K": ["Ribcor 96K", "Ribcor 94K"], "Vizion (original, low kick)": ["Vizion"],
 "Covert QR7 Team / QR7 Rev (Jr)": ["Covert QR7 Team", "Covert QR7 Rev"], "Alpha LX3 Team / LX3 Comp (Jr)": ["Alpha LX3 Team", "Alpha LX3 Comp"],
 "Alpha Deluxe (+ White)": ["Alpha Deluxe", "Alpha Deluxe White"], "Covert Deluxe (+ White)": ["Covert Deluxe", "Covert Deluxe White"],
 "Covert QR6 Pro / QR6 T / QR6 Rev": ["Covert QR6 Pro", "Covert QR6 T", "Covert QR6 REV"], "Novium 2 Pro (+ White)": ["Novium 2 Pro", "Novium 2 Pro White"], "Novium 2 SP / Novium SP (Jr)": ["Novium 2 SP", "Novium SP"],
 'CODE Photon Pro (+ 64")': ["CODE Photon Pro"], 'CODE Photon 1 (+ 64")': ["CODE Photon 1"], 'CODE Photon 2 (+ 64")': ["CODE Photon 2"],
 'Rekker Morph Pro (+ 64", Canada Ed.)': ["Rekker Morph Pro", "Rekker Morph Pro Canada Edition"], "Rekker Morph 1 / 2 / 3": ["Rekker Morph 1", "Rekker Morph 2", "Rekker Morph 3"],
 "Rekker DüsselMorph Pro": ["REKKER DüsselMorph Pro"], "Rekker R10 / R20 / R30 / R40": ["Rekker R10", "Rekker R20", "Rekker R30", "Rekker R40"], 'T120 Pro / T90 G3 / T60X (+ 64")': ["T120 Pro", "T90 G3", "T60X"],
 "P.M.P.X. 9950 / P.M.P. 7000 / 5030": ["P.M.P.X. 9950", "P.M.P. 7000", "P.M.P. 5030"], "Playrite 0 / 1 / 2 / 3": ["Playrite 0", "Playrite 1", "Playrite 2", "Playrite 3"],
 "CODE Encrypt Pro (+ Miami Ice LE)": ["CODE Encrypt Pro", "Code Encrypt Pro", "CODE Encrypt Pro Miami Ice LE"], "CODE Encrypt 1 / 2 / 3 / 4": ["CODE Encrypt 1", "CODE Encrypt 2", "CODE Encrypt 3", "CODE Encrypt 4"],
 "Rekker Legend Pro / 1 / 2 / 3": ["Rekker Legend Pro", "Rekker Legend 1", "Rekker Legend 2", "Rekker Legend 3"],
}
miss = []
for x in models:
    pool = CBY.get(x["b"].upper(), {})
    if x["m"].startswith("HZRDUS 24 Pro Stock"):
        keys = [k for k in pool if k.startswith("HZRDUS 24 Pro Stock")]
    else:
        keys = CX.get(x["m"], [x["m"]])
    cv = set(); fx = {}
    fpool = FBY.get(x["b"].upper(), {})
    for k in keys:
        if k in pool: cv |= set(pool[k])
        else: miss.append((x["m"], k))
        for sz, fl in fpool.get(k, {}).items():
            fx.setdefault(sz, set()).update(fl)
    x["tt"] = [k for k in keys if k != x["m"]]
    x["cv"] = sorted(cv)
    x["fx"] = {sz: sorted(v) for sz, v in fx.items()}
print("curve misses:", miss)
print("no flex data:", [x["m"] for x in models if not x["fx"]])
data = json.dumps(models, ensure_ascii=False)
kick = json.dumps([list(r) for r in KICK], ensure_ascii=False)
tpl = open("/home/claude/build/tool_template3.html", encoding="utf-8").read()
out = tpl.replace("/*MODELS*/[]", data).replace("/*KICK*/[]", kick).replace("/*FIT*/", open("/home/claude/build/fit.js", encoding="utf-8").read())
open("/home/claude/out/stick-tool/index.html", "w", encoding="utf-8").write(out)
print(len(models), "models; unknown kicks:", [x["m"] for x in models if x["k"] == "unknown"])
print("unmapped:", [x["m"] for x in models if x["kick"] == NS and x["m"] not in MAP])
