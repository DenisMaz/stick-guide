import json, re, random
from playwright.sync_api import sync_playwright
exec(open("/home/claude/build/apptest.py").read().split("with sync_playwright")[0])  # M, expected(), CEQ
URL="file:///home/claude/out/stick-tool/index.html"
PARSE=[
 ("ccm or bauer, quick release, P28, under 300",{"brand":["CCM","Bauer"],"shot":"quick","cc":"1","bud":"0-300"}),
 ("Junior, about 90 pounds, uses a W03, under two hundred",{"cat":"J","wt":"90","cc":"0","bud":"0-200"}),
 ("D-man, heavy shot, likes TRUE, around $400",{"pos":"D","shot":"power","brand":["TRUE"],"bud":"340-440"}),
 ("senior mid kick best deal",{"cat":"S","kick":"mid","age":"deal"}),
 ("défenseur, lancer frappé, moins de 250$",{"pos":"D","shot":"power","bud":"0-250"}),
 ("intermediate low kick p92 between 150 and 250",{"cat":"I","kick":"low","cc":"0","bud":"150-250"}),
 ("likes his vapor, 170 lbs cut 2 inches",{"kick":"low","wt":"170","cut":"2"}),
 ("warrior w 28 hybrid 75 flex",{"brand":["Warrior"],"cc":"1","kick":"hybrid"}),
 ("ultra low ribcor 300",{"kick":"ultra","bud":"0-300"}),
 ("p 29 sherwood competitive",{"cc":"0","brand":["Sherwood"],"lvl":"comp"}),
 ("youth first stick cheapest",{"cat":"Y","lvl":"rec","age":"deal"}),
 ("forward newest bauer adv one",{"pos":"F","age":"new","brand":["Bauer"]}),
 ("$250 to $350 TRUE T92.5",{"bud":"250-350","brand":["TRUE"],"cc":"0"}),
 ("90TM elite",{"cc":"3","lvl":"elite"}),
 ("senior, flex 85, mid kick",{"cat":"S","flex":"85-85","kick":"mid"}),
 ("flex 70 to 80 bauer",{"flex":"70-80","brand":["Bauer"]}),
 ("65-75 flex low kick",{"flex":"65-75","kick":"low"}),
 ("junior 50 flex p92",{"cat":"J","flex":"50-50","cc":"0"}),
]
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(300)
    for txt,exp in PARSE:
        got=pg.evaluate("t=>window.__sf.parse(t)",txt)
        miss={k:(v,got.get(k)) for k,v in exp.items() if got.get(k)!=v}
        if miss: bad+=1; print("PARSE FAIL",txt,miss,got)
    for txt,want in [("comparable to ft9 pro","Jetspeed FT9 Pro"),("comme un qr7 pro moins de 250$","Covert QR7 Pro"),("like a vapor","S26 Vapor FlyLite"),("catalyst nitro","Catalyst Nitro 2026"),("lx3 pro 85 flex","Alpha LX3 Pro"),("similar to a glitch","Project X Glitch")]:
        got=pg.evaluate("t=>{const o=window.__sf.parse(t);return o.ref!=null?window.__sf.M[+o.ref].m:null}",txt)
        if got!=want: bad+=1; print("REF FAIL",txt,got)
    if pg.evaluate("window.__sf.parse('likes his vapor').ref")is not None: bad+=1; print("REF FAIL family should be kick only")
    # single names, spacing/accents, kick words
    for txt,want in [("glitch","Project X Glitch"),("flylite","S25 Vapor FlyLite"),("electro","Electro"),("dusselmorph","Rekker DüsselMorph Pro"),("qr7","Covert QR7 Pro"),("fly lite","S25 Vapor FlyLite"),("pulse2","S26 Pulse 2 (+ White Edition)"),("novium3 pro","Novium 3 Pro"),("trigger 80","Ribcor Trigger 80 / Trigger 60"),("hyperlite","S23 Vapor Hyperlite2 Grip"),("playrite","Playrite 0 / 1 / 2 / 3")]:
        got=pg.evaluate("t=>{const o=window.__sf.parse(t);return o.ref!=null?window.__sf.M[+o.ref].m:null}",txt)
        if got!=want and not (want.endswith("FlyLite") and got and got.endswith("FlyLite")): bad+=1; print("NAME FAIL",txt,got)
    for txt,k in [("dual kick","duo"),("double kick","duo"),("mid-low","lowmid"),("mid low kick","lowmid"),("low kick","low"),("ultra low","ultra")]:
        if pg.evaluate("t=>window.__sf.parse(t).kick",txt)!=k: bad+=1; print("KICK WORD FAIL",txt)
    n=pg.evaluate("()=>{const s=window.__sf;s.B=Object.assign(s.blank(),{kick:'low'});return s.results().exact.length}")
    if n!=sum(m["k"] in ("low","ultra","duo") for m in M): bad+=1; print("LOW COUNT FAIL",n)
    # flex filter: every exact result must come in the flex (+-3) for the size
    for prof in [{"cat":"S","flex":"85-85"},{"cat":"J","flex":"40-50"},{"cat":"I","flex":"60-60"},{"flex":"102-102"}]:
        r=pg.evaluate("""P=>{const s=window.__sf;s.B=Object.assign(s.blank(),P);return s.results().exact.map(x=>x.m.fx)}""",prof)
        lo,hi=map(int,prof["flex"].split("-"));tol=3 if lo==hi else 0
        for fx in r:
            av=fx.get(prof.get("cat"),[]) if prof.get("cat") else sum(fx.values(),[])
            if not any(lo-tol<=f<=hi+tol for f in av): bad+=1; print("FLEX FAIL",prof,fx); break
        print("flex",prof,len(r))
    # comparable: no result is the reference itself and all exact share its kick
    for i in range(0,84,7):
        r=pg.evaluate("""i=>{const s=window.__sf;s.B=Object.assign(s.blank(),{ref:String(i)});const m=s.M[i];return {k:m.k,ids:s.results().exact.map(x=>[x.m===m,x.m.k])}}""",i)
        if any(same for same,_ in r["ids"]) or any(k!=r["k"] for _,k in r["ids"]): bad+=1; print("CMP FAIL",i,r)
    # exact-match engine vs independent expected()
    random.seed(7); keys={"cat":[None,"Y","J","I","S"],"shot":[None,"quick","all","power"],"kick":[None,"ultra","low","duo","lowmid","hybrid","adaptive","mid"],"lvl":[None,"rec","comp","elite"],"bud":[None,"0-150","150-250","250-350","350-500","0-300"],"age":[None,"new","deal"],"cc":["","","0","1","2","3","4","5"]}
    n=0
    for i in range(400):
        P={k:random.choice(v) for k,v in keys.items()}
        P["brand"]=random.sample(["Bauer","CCM","Warrior","Sherwood","TRUE"],random.choice([0,0,1,2]))
        exp=expected(P)
        got=sorted(pg.evaluate("""P=>{const s=window.__sf;const b=Object.assign(s.blank(),P);s.B=b;return s.results().exact.map(x=>x.m.b+" "+x.m.m)}""",P))
        n+=1
        if exp!=got: bad+=1; print("ENGINE FAIL",P,len(exp),len(got)); 
    print("engine cases",n)
    # UI flow
    pg.evaluate("localStorage.clear()"); pg.goto(URL); pg.wait_for_timeout(300)
    pg.screenshot(path="/home/claude/build/shots/empty.png")
    pg.fill("#ai","ccm or bauer, quick release, P28, under 300"); pg.wait_for_timeout(200)
    pg.screenshot(path="/home/claude/build/shots/typing.png")
    pg.press("#ai","Enter"); pg.wait_for_timeout(200)
    chips=pg.locator("#chips .chip").all_inner_texts(); print("chips",chips)
    print("head",pg.inner_text(".rhead h2"),"| best:",pg.inner_text(".best h2"))
    pg.screenshot(path="/home/claude/build/shots/result.png",full_page=True)
    pg.fill("#ai","junior"); pg.press("#ai","Enter"); pg.wait_for_timeout(200)
    print("after junior:",pg.inner_text(".rhead h2"))
    pg.click("#chips [data-rm=cat]"); pg.wait_for_timeout(100); print("removed:",pg.inner_text(".rhead h2"))
    pg.click(".best [data-cmp]"); pg.click(".alt [data-cmp] >> nth=0"); pg.click("#cgo"); print("cmp cols",pg.locator("#cmp thead th").count()); pg.click("#cclose")
    pg.click("#newc"); pg.fill("#ai","sherwood ultra low youth"); pg.press("#ai","Enter"); pg.wait_for_timeout(100)
    print("impossible:",pg.inner_text("#out")[:120].replace("\n"," | "))
    pg.screenshot(path="/home/claude/build/shots/none.png")
    pg.click("#tog2"); print("closest:",pg.inner_text(".best h2"))
    pg.click("#newc"); pg.fill("#ai","Junior, about 90 pounds, uses a W03, under two hundred"); pg.press("#ai","Enter"); pg.wait_for_timeout(100)
    pg.screenshot(path="/home/claude/build/shots/junior.png",full_page=True)
    print("junior best:",pg.inner_text(".best h2"),"| helpers:",pg.locator(".hb").count())
    for v in ["kick","curve","models","settings"]:
        pg.click("#menub"); pg.click(f".mlist button[data-v={v}]"); pg.wait_for_timeout(100); pg.screenshot(path=f"/home/claude/build/shots/{v}.png")
    print("models count",pg.inner_text("#mcount") if False else "")
    pg.click("#menub"); pg.click(".mlist button[data-v=models]"); print("models",pg.inner_text("#mcount"))
    pg.click("#menub"); pg.click(".mlist button[data-v=find]"); pg.click("#mic"); pg.wait_for_timeout(300); print("toast/voice:",pg.locator("#toast").is_visible(),pg.locator("#vo").is_visible())
    print("JS errors",errs); b.close()
print("FAILS",bad)
