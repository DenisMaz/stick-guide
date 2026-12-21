import json, re, random, itertools, time
from playwright.sync_api import sync_playwright
html = open("/home/claude/out/stick-tool/index.html").read()
M = json.loads(re.search(r"const M=(\[.*?\]);\nconst K", html, re.S).group(1))
SHOTFIT = {"quick":["ultra","low","duo","lowmid"],"all":["lowmid","hybrid","adaptive","duo"],"power":["mid","adaptive","lowmid"]}
def tier(t):
    if re.search(r"Pro stock|flagship|innovation|pro-inspired|^Elite$", t): return 3
    if re.search(r"Elite-value|Elite / mid|Elite / team|Elite to entry", t): return 2.5
    if re.search(r"Mid|Team", t): return 2
    if re.search(r"Performance|perf", t): return 1.5
    return 1
LVL = {"rec":1.25,"comp":2.25,"elite":3}
CEQ=json.loads(re.search(r"const CEQ=(\[.*?\]);",html).group(1))
def expected(P):
    out=[]
    for m in M:
        ok=True
        if P.get("cat") and P["cat"] not in m["cats"]: ok=False
        if P.get("shot") and m["k"] not in SHOTFIT[P["shot"]]: ok=False
        if P.get("kick") and m["k"]!=P["kick"] and not (P["kick"]=="low" and m["k"] in ("ultra","duo")): ok=False
        if P.get("bud"):
            lo,hi=map(float,P["bud"].split("-"))
            if m["pn"] is None or not (lo<=m["pn"]<=hi): ok=False
        if P.get("brand") and m["b"] not in P["brand"]: ok=False
        if P.get("age")=="new" and m["sc"]!="current": ok=False
        if P.get("age")=="deal" and m["sc"]!="clear": ok=False
        if P.get("lvl") and abs(tier(m["tier"])-LVL[P["lvl"]])>1: ok=False
        if P.get("cc","")!="" and not any(c in CEQ[int(P["cc"])] for c in m.get("cv",[])): ok=False
        if ok: out.append(f'{m["b"]} {m["m"]}')
    return sorted(out)
OPTS={"cat":["Y","J","I","S"],"shot":["quick","all","power"],"kick":["ultra","low","duo","lowmid","hybrid","adaptive","mid"],
      "pos":["F","D"],"lvl":["rec","comp","elite"],"bud":["0-150","150-250","250-350","350-500"],"age":["new","deal"]}
BR=["Bauer","CCM","Warrior","Sherwood","TRUE"]
cases=[{}]
for k,vs in OPTS.items():
    for v in vs: cases.append({k:v})
for b in BR: cases.append({"brand":[b]})
for c,k in itertools.product(OPTS["cat"],OPTS["kick"]): cases.append({"cat":c,"kick":k})
for s,k in itertools.product(OPTS["shot"],OPTS["kick"]): cases.append({"shot":s,"kick":k})
for b,k in itertools.product(BR,OPTS["kick"]): cases.append({"brand":[b],"kick":k})
for c,bd in itertools.product(OPTS["cat"],OPTS["bud"]): cases.append({"cat":c,"bud":bd})
for cb in ["B","CCM","W","T","S"]:
    for ci in range(6): cases.append({"cb":cb,"cc":str(ci)})
for b,ci,k in itertools.product(BR,range(6),["low","mid","hybrid"]): cases.append({"brand":[b],"cc":str(ci),"kick":k})
random.seed(7)
for _ in range(120):
    P={}
    for k,vs in OPTS.items():
        if random.random()<.45: P[k]=random.choice(vs)
    if random.random()<.4: P["brand"]=random.sample(BR,random.randint(1,3))
    if random.random()<.4: P["cb"]=random.choice(["B","CCM","W","T","S"]); P["cc"]=str(random.randint(0,5))
    if random.random()<.3: P["wt"]=str(random.randint(60,230)); P["cut"]=random.choice(["0","1","2","3"])
    cases.append(P)
fails=[];errs=[]
t0=time.time()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":390,"height":844})
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("file:///home/claude/out/stick-tool/index.html#match"); pg.wait_for_timeout(500)
    for i,P in enumerate(cases):
        prof={"strict":True,"cat":None,"shot":None,"kick":None,"pos":None,"lvl":None,"bud":None,"brand":[],"age":None,"wt":"","cut":None,"cb":"B","cc":""}
        prof.update(P)
        for mode in (True,False):
            prof["strict"]=mode
            pg.evaluate("p=>{localStorage.setItem('sfg2',p);localStorage.setItem('sfg2v','match')}", json.dumps(prof))
            pg.reload(); 
            while pg.locator("#more").is_visible(): pg.click("#more")
            got=sorted(t.split("\n")[0] for t in pg.locator("#mres .nm").all_inner_texts())
            anyans=any(prof[k] for k in OPTS) or prof["brand"] or (prof["wt"] and 20<float(prof["wt"])<400) or prof["cc"]!=""
            if mode:
                exp=expected(P) if anyans else sorted(f'{m["b"]} {m["m"]}' for m in M)
                if got!=exp: fails.append((P,"strict",set(exp)-set(got),set(got)-set(exp)))
            else:
                if len(got)!=len(M): fails.append((P,"close",len(got)))
                # close mode ordering must be non-increasing pct
                pcts=[int(t.split('%')[0]) for t in pg.locator("#mres .pct").all_inner_texts()] if anyans else []
                if pcts!=sorted(pcts,reverse=True): fails.append((P,"order",pcts[:10]))
    # misc UI checks
    pg.evaluate("localStorage.clear()"); pg.reload()
    pg.click('details[data-q=kick] summary'); pg.click('.chips[data-q=kick] button[data-v="low"]'); pg.click('.chips[data-q=kick] button[data-v="low"]')
    if "exact" in pg.inner_text("#msum"): fails.append(("deselect chip did not clear",))
    pg.click('details[data-q=cat] summary'); pg.click('.chips[data-q=cat] button[data-v="S"]'); pg.click("#newc")
    if "exact" in pg.inner_text("#msum"): fails.append(("new customer did not reset",))
    # flex helper
    pg.click('details[data-q=wt] summary'); pg.fill('#wt','160'); pg.click('.chips[data-q=cut] button[data-v="0"]')
    if "~80" not in pg.inner_text("#helper"): fails.append(("flex 160lb expected ~80", pg.inner_text("#helper")[:80]))
    # curves tab
    pg.click("#t-curve")
    for bi,br in enumerate(["B","CCM","W","T","S"]):
        pg.select_option("#cb",br)
        for ci in range(6):
            pg.select_option("#cc",str(ci)); 
            cells=pg.locator("#cres strong").all_inner_texts()
            row=pg.locator("#ctab tbody tr").nth(ci).locator("td").all_inner_texts()[:5]
            if cells!=row: fails.append(("curve mismatch",br,ci,cells,row))
    # models search
    pg.click("#t-models")
    for q,mustc in [("pulse","Pulse"),("ribcor","Ribcor"),("rekker","Rekker"),("catalyst","Catalyst")]:
        pg.fill("#q",q); names=pg.locator("#mlist .nm").all_inner_texts()
        if not names or not all(mustc.lower() in n.lower() or q in n.lower() for n in names): fails.append(("search",q,names[:3]))
    pg.fill("#q","")
    if int(pg.inner_text("#mcount"))!=len(M): fails.append(("models total",pg.inner_text("#mcount")))
    # compare
    pg.click("#t-match"); pg.click("#newc"); pg.click("#mres summary >> nth=0"); pg.click("#mres [data-cmp] >> nth=0")
    for n in (1,2,3):
        pg.click(f"#mres summary >> nth={n}"); pg.click(f"#mres [data-cmp] >> nth={n}")
    if "3 of 3" not in pg.inner_text("#ccount"): fails.append(("compare cap",pg.inner_text("#ccount")))
    pg.click("#cgo"); cols=pg.locator("#cmp thead th").count()
    if cols!=4: fails.append(("compare cols",cols))
    b.close()
print("cases",len(cases),"x2 modes; secs",round(time.time()-t0))
print("JS errors",errs)
print("FAILS",len(fails))
for f in fails[:25]: print(f)
