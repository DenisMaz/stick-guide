# Fit test flow: basics -> 15 answers -> Fit card with Trio matches -> Open in Find.
import random
from playwright.sync_api import sync_playwright
URL="file:///home/claude/out/stick-tool/index.html"
fails=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(URL+"#fit"); pg.wait_for_timeout(300)
    pg.click("#fstart"); 
    if "Pick their weight" not in pg.inner_text("#toast"): fails.append("no weight toast")
    pg.select_option("#fwt","170"); pg.select_option("#fht",'5\'10"')
    pg.click("[data-fk=pos][data-fv=F]"); pg.click("[data-fk=age][data-fv=adult]")
    pg.click("#fstart")
    n=pg.evaluate("FITQ.length") if False else 15
    picks=["comp","4","tight","snap","close","some","shoot","mid","flat","chin","lift","grip","light","none","250-350"]
    for v in picks:
        pg.click(f"[data-fk=q][data-fv='{v}']"); pg.wait_for_timeout(200)
    txt=pg.inner_text("#fitw")
    print(txt[:400].replace("\n"," | "))
    for w in ["SNIPER","ULTRA-LOW","P28","BLADE CHECK","TRIO STICKS THAT FIT"]:
        if w not in txt.upper(): fails.append("missing "+w)
    rows=pg.locator("#fitlist details.row").count(); print("rows",rows)
    if rows<3: fails.append("few rows")
    # what they bought
    pg.click("#fbsave"); pg.wait_for_timeout(100)
    if "Pick the stick" not in pg.inner_text("#toast"): fails.append("no buy toast")
    first=pg.eval_on_selector("#fbs optgroup option","o=>o.value")
    pg.select_option("#fbs",first); pg.wait_for_timeout(100)
    fl=pg.eval_on_selector_all("#fbf option","os=>os.map(o=>o.value).filter(Boolean)"); cv=pg.eval_on_selector_all("#fbc option","os=>os.map(o=>o.value).filter(Boolean)")
    print("flex opts",fl[:8],"curves",cv[:6])
    if fl: pg.select_option("#fbf",fl[0])
    if cv: pg.select_option("#fbc",cv[0])
    pg.click("#fbsave"); pg.wait_for_timeout(150)
    t=pg.inner_text("#fitw")
    if "Pick #1" not in t: fails.append("no pick #1")
    log=pg.evaluate("JSON.parse(localStorage.getItem('sfg3fitlog'))"); print("log",len(log),log[-1]["bought"],log[-1]["match"])
    pg.click("#fbedit"); pg.select_option("#fbs","none"); pg.click("#fbsave"); pg.wait_for_timeout(150)
    log=pg.evaluate("JSON.parse(localStorage.getItem('sfg3fitlog'))")
    if len(log)!=1 or log[0]["bought"] is not None: fails.append("change should replace entry")
    if "Didn't buy" not in pg.inner_text("#fitw"): fails.append("didn't buy not shown")
    pg.click("#fbedit"); pg.select_option("#fbs","other"); pg.fill("#fbo","Bauer Nexus Sync"); pg.click("#fbsave"); pg.wait_for_timeout(150)
    if "Bauer Nexus Sync" not in pg.inner_text("#fitw"): fails.append("other not shown")
    pg.click("#ffind"); pg.wait_for_timeout(300)
    if pg.evaluate("location.hash")!="#find": fails.append("not in find")
    chips=pg.inner_text("#chips"); print("chips:",chips.replace("\n"," | "))
    # random answers never crash and always give a card
    for i in range(150):
        pg.evaluate("""([c,a])=>{const r=__fit.fitCompute(c,a);if(!r.style||!r.kick||!["P28","P92"].includes(r.cv)||!r.blade)throw new Error('bad '+JSON.stringify(a))}""",
          [{"wt":str(random.choice(range(40,261,5))),"ht":random.choice(["",'4\'2"','5\'1"','5\'7"','6\'2"']),"pos":random.choice(["F","D",""]),"age":random.choice(["kid","teen","adult"])},
           {q:random.choice(o) for q,o in pg.evaluate("Object.fromEntries(__fit.FITQ.map(q=>[q.k,q.o.map(x=>x[0]).concat([undefined])]))").items()}])
    # reload keeps the card
    pg.goto(URL+"#fit"); pg.wait_for_timeout(300)
    if "FIT CARD" not in pg.inner_text("#fitw").upper(): fails.append("card not kept on reload")
    pg.click("#fnew"); pg.wait_for_timeout(100)
    if pg.locator("#fwt").count()!=1: fails.append("new customer")
    if "FIT RESULTS SO FAR" not in pg.inner_text("#fitw").upper(): fails.append("no results summary")
    print("JS errors",errs); b.close()
print("FAILS",len(fails),fails)
