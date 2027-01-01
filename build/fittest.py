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
    picks=["same","85","none","P28","none","snap","tight","close","chin","flat","comp","250-350"]
    for v in picks:
        pg.click(f"[data-fk=q][data-fv='{v}']"); pg.wait_for_timeout(200)
    txt=pg.inner_text("#fitw")
    print(txt[:400].replace("\n"," | "))
    for w in ["NET-FRONT FINISHER","ULTRA-LOW","85 NOW, TRY 75","P28 NOW, KEEP IT","P28","BLADE CHECK","TOP 5 TRIO STICKS"]:
        if w not in txt.upper(): fails.append("missing "+w)
    rows=pg.locator("#fitlist details.row").count(); print("rows",rows)
    if rows<3: fails.append("few rows")
    # ranked top 5, and any size at any age
    if pg.locator("#fitlist details.row").count()!=5 or pg.inner_text(".frank:nth-child(5) .fno")!="5": fails.append("top 5")
    if pg.locator("[data-fk=top]").count(): fails.append("top 3 toggle still there")
    pg.click("[data-fk=size][data-fv=I]"); t=pg.inner_text("#fitw")
    metas=pg.eval_on_selector_all("#fitlist .meta","e=>e.map(x=>x.textContent)"); print("int:",metas)
    if not metas or any("Int" not in m for m in metas) or "65" not in pg.inner_text(".fgrid"): fails.append("intermediate for an adult")
    if "stop at about 65" not in t: fails.append("no softer-flex note")
    pg.click("[data-fk=size][data-fv=S]")
    bad=pg.evaluate("""()=>{const out=[];for(const age of ['kid','teen','adult'])for(const wt of [60,110,200])for(const size of ['Y','J','I','S']){const r=__fit.fitCompute({wt,ht:'',pos:'',age,size},{bud:'any',shot:'snap'});const b=__fit.fitToB({},r);if(r.cat!==size||b.bud)out.push([age,wt,size])}return out}""")
    if bad: fails.append("size/any budget "+str(bad))
    # every question has to be able to change the recommendation
    dead=pg.evaluate("""()=>{const F=__fit,c={wt:170,ht:"5'10\\"",pos:'F',age:'adult',size:''};const key=a=>{const {why,note,now,style,...r}=F.fitCompute(c,a);return JSON.stringify(r)};
      let seed=7;const rnd=n=>(seed=seed*16807%2147483647)%n;const live=new Set();
      for(let i=0;i<300;i++){const a={};F.FITQ.forEach(q=>a[q.k]=q.o[rnd(q.o.length)][0]);F.FITQ.forEach(q=>q.o.forEach(([v])=>{if(key({...a,[q.k]:v})!==key(a))live.add(q.k)}))}
      return F.FITQ.map(q=>q.k).filter(k=>!live.has(k))}""")
    if dead: fails.append("questions with no effect "+str(dead))
    case=lambda c,a:pg.evaluate("([c,a])=>{const r=__fit.fitCompute(c,a);return [r.flex,r.kick,r.cv,r.reach,r.cut]}",[c,a])
    A={"wt":"180","ht":"6'0\"","pos":"F","age":"adult"}
    for c,a,want in [(A,{"curflex":"85","bend":"some","curcv":"P92","shot":"mix","reach":"chin"},[85,"hybrid","P92","chin",0]),
                     (A,{"curflex":"85","bend":"none","curcv":"P28","miss":"high","shot":"snap"},[75,"low","P92","chin",0]),
                     (A,{"curflex":"dk","level":"high","goal":"lift","curcv":"P92","shot":"wrist"},[90,"hybrid","P28","chin",0]),
                     ({**A,"pos":"D"},{"curflex":"85","bend":"lot","curcv":"P88","shot":"slap","goal":"power","reach":"above"},[95,"mid","P92","nose",1])]:
        got=case(c,a)
        if got!=want: fails.append(f"case {a}: {got} != {want}")
    # lane test: three demo sticks, no own stick, winner drives the picks
    pg.evaluate("localStorage.setItem('sfg3log',JSON.stringify({repo:'x/y',tok:'fake',dev:''}))"); pg.route("**/api.github.com/**",lambda r:r.abort())
    pg.reload(); pg.wait_for_timeout(300)
    if pg.locator("#lgo").count()!=1: fails.append("card lost on reload")
    pg.click("#lgo"); pg.click("#ldone")
    if "Pick the winner" not in pg.inner_text("#toast"): fails.append("no winner toast")
    pg.click("#ladd")
    def shots(i,v,hits,feel):
        for j,x in enumerate(v): pg.fill(f"[data-lr='{i}'][data-ls='{j}']",str(x))
        pg.select_option(f"[data-lr='{i}'][data-lf=hits]",str(hits)); pg.select_option(f"[data-lr='{i}'][data-lf=feel]",str(feel))
    if "own stick" in pg.inner_text("#fitw").lower(): fails.append("own stick still in lane test")
    for i,n in ((0,2),(1,0),(2,1)):
        v=pg.eval_on_selector_all(f"[data-lr='{i}'][data-lf=id] optgroup:first-of-type option","(os,n)=>os[n].value",n) 
        pg.select_option(f"[data-lr='{i}'][data-lf=id]",v)
        f=pg.eval_on_selector_all(f"[data-lr='{i}'][data-lf=flex] option","os=>os.map(o=>o.value).filter(Boolean)")
        pg.select_option(f"[data-lr='{i}'][data-lf=flex]",f[0])
    shots(0,[90,91,92,90,92],2,3)
    shots(1,[96,97,95,96,96],4,5); shots(2,[95,95,96,95,96],3,4)
    t=pg.inner_text("#lst1"); v=pg.inner_text("#lverd"); print(t,"|",v)
    if "96.0" not in t or "+5.0" not in t: fails.append("lane average")
    if "Best feel" not in v or "Fastest" in v or "Most accurate" in v: fails.append("verdict should only give clear leads: "+v)
    pg.reload(); pg.wait_for_timeout(300)
    if pg.input_value("[data-lr='1'][data-ls='0']")!="96": fails.append("lane lost on reload")
    if pg.evaluate("document.documentElement.scrollWidth")>390: fails.append("lane too wide")
    pg.select_option("#lwin","1"); pg.click("#ldone"); pg.wait_for_timeout(100)
    if "LANE TEST WINNER" not in pg.inner_text("#fitw").upper(): fails.append("no winner on card")
    if pg.locator("#fitlist details.row").count()<1: fails.append("no picks after lane")
    # what they bought
    pg.click("#fbsave"); pg.wait_for_timeout(100)
    if "Pick the stick" not in pg.inner_text("#toast"): fails.append("no buy toast")
    first=pg.eval_on_selector("#fbs optgroup option","o=>o.value")
    pg.select_option("#fbs",first); pg.wait_for_timeout(100)
    fl=pg.eval_on_selector_all("#fbf option","os=>os.map(o=>o.value).filter(Boolean)"); cv=pg.eval_on_selector_all("#fbc option","os=>os.map(o=>o.value).filter(Boolean)")
    print("flex opts",fl[:8],"curves",cv[:6])
    if fl: pg.select_option("#fbf",fl[0])
    if cv: pg.select_option("#fbc",cv[0])
    pg.fill("#fbr","R-1234"); pg.click("#fbsave"); pg.wait_for_timeout(150)
    t=pg.inner_text("#fitw")
    q=pg.evaluate("JSON.stringify(Object.entries(localStorage).filter(([k])=>!['sfg3fitlog','sfg3fit'].includes(k)))")
    if '\\"type\\":\\"fit\\"' not in q: fails.append("fit not queued for logs")
    if "R-1234" in q: fails.append("reference leaked into logs")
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
        pg.evaluate("""([c,a])=>{const r=__fit.fitCompute(c,a);if(!r.style||!r.kick||!["P28","P92","P90TM"].includes(r.cv)||!r.blade)throw new Error('bad '+JSON.stringify(a))}""",
          [{"wt":str(random.choice(range(40,261,5))),"ht":random.choice(["",'4\'2"','5\'1"','5\'7"','6\'2"']),"pos":random.choice(["F","D",""]),"age":random.choice(["kid","teen","adult"])},
           {q:random.choice(o) for q,o in pg.evaluate("Object.fromEntries(__fit.FITQ.map(q=>[q.k,q.o.map(x=>x[0]).concat([undefined])]))").items()}])
    # reload keeps the card
    pg.goto(URL+"#fit"); pg.wait_for_timeout(300)
    if "FIT CARD" not in pg.inner_text("#fitw").upper(): fails.append("card not kept on reload")
    pg.click("#fnew"); pg.wait_for_timeout(100)
    if pg.locator("#fwt").count()!=1: fails.append("new customer")
    if "PILOT RESULTS" not in pg.inner_text("#fitw").upper(): fails.append("no results summary")
    # follow-up is due 30 days after the sale, not before
    if pg.locator("[data-fu]").count(): fails.append("follow-up too early")
    pg.evaluate("(()=>{const l=JSON.parse(localStorage.getItem('sfg3fitlog'));l[0].soldAt=new Date(Date.now()-31*864e5).toISOString();localStorage.setItem('sfg3fitlog',JSON.stringify(l))})()")
    pg.reload(); pg.wait_for_timeout(300)
    if "R-1234" not in pg.inner_text("#fitw"): fails.append("follow-up not due")
    pg.select_option("[data-fu]","right"); pg.wait_for_timeout(100)
    l=pg.evaluate("JSON.parse(localStorage.getItem('sfg3fitlog'))")
    if l[0].get("follow",{}).get("answer")!="right" or pg.locator("[data-fu]").count(): fails.append("follow-up not saved")
    if l[0]["lane"]["winner"] is None or len(l[0]["lane"]["sticks"])!=3: fails.append("lane not in record")
    print("record keys",sorted(l[0])); print("JS errors",errs); b.close()
print("FAILS",len(fails),fails)
