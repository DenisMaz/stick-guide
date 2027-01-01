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
    pg.click("[data-fk=pos][data-fv=F]"); pg.click("[data-fk=age][data-fv=adult]"); pg.click("[data-fk=surf][data-fv=ball]")
    if pg.get_attribute("[data-fk=surf][data-fv=ball]","aria-pressed")!="true": fails.append("surface not picked")
    pg.click("#fstart")
    n=pg.evaluate("FITQ.length") if False else 16
    picks=["comp","4","tight","snap","close","snap","some","score","mid","flat","chin","quick","grip","light","none","250-350"]
    for v in picks:
        pg.click(f"[data-fk=q][data-fv='{v}']"); pg.wait_for_timeout(200)
    txt=pg.inner_text("#fitw")
    print(txt[:400].replace("\n"," | "))
    for w in ["SHOOTER","ULTRA-LOW","P28","BLADE CHECK","TOP 5 TRIO STICKS"]:
        if w not in txt.upper(): fails.append("missing "+w)
    rows=pg.locator("#fitlist details.row").count(); print("rows",rows)
    if rows<3: fails.append("few rows")
    # ranked top 5, and any size at any age
    if pg.locator("#fitlist details.row").count()!=5 or pg.inner_text(".frank:nth-child(5) .fno")!="5": fails.append("top 5")
    if pg.locator("[data-fk=top]").count(): fails.append("top 3 toggle still there")
    if pg.locator("#fsz").count() or "PILOT" in txt.upper(): fails.append("size or pilot still on the customer screens")
    sf=pg.input_value("[data-ed=flex]"); pg.select_option("[data-ed=size]","I"); t=pg.inner_text("#fitw")
    metas=pg.eval_on_selector_all("#fitlist .meta","e=>e.map(x=>x.textContent)"); print("int:",metas)
    if not metas or any("Int" not in m for m in metas) or pg.input_value("[data-ed=flex]")!="65": fails.append("intermediate for an adult")
    pg.select_option("[data-ed=flex]","55"); pg.select_option("[data-ed=cv]","P92"); t=pg.inner_text(".fgrid")
    if "55" not in t or "P92" not in t or "changed by you" not in pg.inner_text(".fwhy"): fails.append("edit flex/curve "+t)
    pg.reload(); pg.wait_for_timeout(300)
    if pg.input_value("[data-ed=flex]")!="55": fails.append("edits lost on reload")
    pg.click("#fereset")
    if pg.input_value("[data-ed=flex]")!=sf or pg.input_value("[data-ed=size]")!="S": fails.append("reset")
    print(pg.evaluate("""()=>{const q=__fit.FITQ.find(q=>q.k==='style');return q.od.length+'/'+q.o.length}"""))
    # any budget spans price ranges; a stick they liked comes first; fixed budget stays in range
    A={"level":"adult","ice":"2","zone":"slot","shot":"snap","hands":"mid","load":"dk","bend":"some","style":"score","stance":"mid","contact":"flat","reach":"chin","want":"same","curflex":"55","curcv":"P28","prio":"bal","dislike":"none","bud":"any"}
    C={"wt":"150","ht":"5'8\"","pos":"F","age":"adult"}
    run="""([c,a])=>{const old=JSON.stringify([c]);const r=__fit.setFT({c,a});return [r.cat,r.flex,r.kick,r.cv,__fit.fitMatches().map(x=>[x.m.m,x.m.pn])]}"""
    # technique outweighs play style: every style gives the same kick when hands and load agree
    for h,l,ok in (("wide","lean",{"mid"}),("close","lean",{"mid"}),("close","snap",{"low","ultra","duo"}),("wide","snap",{"low","ultra","duo"})):
        ks={pg.evaluate(run,[C,{**A,"hands":h,"load":l,"style":v}])[2] for v in ("play","score","net","carry","home","two")}; print(h,l,ks)
        if not ks<=ok: fails.append("style beat technique "+str(ks))
    # never more than 10 flex away from the stick they use, unless they're sizing up
    far=pg.evaluate("""([c,A])=>{const o=[];for(const wt of ['110','155','240'])for(const cf of ['55','77','87','100'])for(const bend of ['none','lot','some','dk'])for(const want of ['same','quick','hard','lift','new'])for(const level of ['adult','high']){const r=__fit.fitCompute({...c,wt},{...A,curflex:cf,bend,want,level});if(r.cat==='S'&&r.flex===65||r.cat==='I'&&r.flex===45)continue;if(Math.abs(r.flex-cf)>10)o.push([wt,cf,bend,want,level,r.flex])}return o}""",[C,A])
    if far: fails.append("flex jump "+str(far[:3]))
    # kids: flex from height; women's models only when asked for
    x=pg.evaluate("""([c,A])=>{const r=__fit.setFT({c:{...c,wt:'75',ht:`4'8"`,age:'kid'},a:{...A,want:'up',curflex:'40'}});return [r.flex,__fit.fitMatches().some(x=>/women/.test(x.m.m))]}""",[C,A]); print("kid up:",x)
    if x[0]!=50 or x[1]: fails.append("kid sizing up "+str(x))
    kh=pg.evaluate("""A=>[[`3'8"`,45],[`4'0"`,55],[`4'3"`,65],[`4'7"`,80],[`4'0"`,75],[`4'7"`,120],[`5'1"`,100]].map(([ht,wt])=>{const r=__fit.fitCompute({wt:String(wt),ht,pos:'F',age:'kid'},{...A,curflex:'',want:'same'});return r.cat+r.flex})""",A); print("kids by height:",kh)
    if kh!=["Y20","Y30","J40","J50","J40","I55","I55"]: fails.append("kid height "+str(kh))
    # Denis's store rules: adults without a known flex stay Senior; P92 unless they shoot quick, play net front or carry
    dr=pg.evaluate("""A=>[{shot:'snap',style:'two'},{shot:'wrist',style:'score'}].map(x=>{const r=__fit.fitCompute({wt:'150',ht:`5'6"`,pos:'F',age:'adult',surf:'ball'},{...A,curflex:'',curcv:'',bend:'none',...x});return r.cat+r.flex+r.cv})""",A); print("store rules:",dr)
    if dr!=["S65P28","S65P92"]: fails.append("store rules "+str(dr))
    saved=pg.evaluate("localStorage.getItem('sfg3fit')")
    e=pg.evaluate("__fit.M.find(m=>/E40/.test(m.m)).id"); x=pg.evaluate(run,[C,{**A,"liked":e}]); print(x)
    if x[:4]!=["I",55,"mid","P28"] or "E40" not in x[4][0][0]: fails.append("Denis's stick: "+str(x))
    for a in (A,{**A,"level":"comp"},{**A,"shot":"slap","style":"two"}):
        pr=[q[1] for q in pg.evaluate(run,[C,a])[4]]
        if len({0 if v<150 else 1 if v<250 else 2 if v<350 else 3 for v in pr})<3: fails.append("any budget not spread "+str(pr))
    pr=[q[1] for q in pg.evaluate(run,[C,{**A,"bud":"150-250"}])[4]]; print("150-250:",pr)
    if sum(150<=v<=250 for v in pr)<4: fails.append("budget ignored "+str(pr))
    # every question can change the result (grip is only a note on the card)
    dead=pg.evaluate("""([c,A])=>__fit.FITQ.filter(q=>{const o=(q.o||[]).map(x=>x[0]);const ctx=[A,{...A,bud:'150-250',bend:'dk',want:'quick',curflex:'',curcv:''},{...A,level:'comp',bud:'250-350',bend:'dk',reach:'nose',stance:'up'}];
      return !ctx.some(a=>new Set(o.map(v=>{const r=__fit.setFT({c,a:{...a,[q.k]:v}});return JSON.stringify([r.flex,r.kick,r.cv,r.cut,r.reach,r.blade,__fit.fitMatches().map(x=>x.m.id)])})).size>1)}).map(q=>q.k)""",[C,A]); print("no effect:",dead)
    if set(dead)-{"grip"}: fails.append("dead questions "+str(dead))
    pg.evaluate("s=>localStorage.setItem('sfg3fit',s)",saved); pg.reload(); pg.wait_for_timeout(300)
    bad=pg.evaluate("""()=>{const out=[];for(const age of ['kid','teen','adult'])for(const wt of [60,110,200])for(const size of ['Y','J','I','S']){const r=__fit.fitCompute({wt,ht:'',pos:'',age,size},{bud:'any',shot:'snap'});const b=__fit.fitToB({},r);if(r.cat!==size||b.bud||b.lvl)out.push([age,wt,size])}return out}""")
    if bad: fails.append("size/any budget "+str(bad))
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
    pg.select_option("#fbw","looks"); pg.fill("#fbr","R-1234"); pg.click("#fbsave"); pg.wait_for_timeout(150)
    t=pg.inner_text("#fitw")
    q=pg.evaluate("JSON.stringify(Object.entries(localStorage).filter(([k])=>!['sfg3fitlog','sfg3fit'].includes(k)))")
    if '\\"type\\":\\"fit\\"' not in q: fails.append("fit not queued for logs")
    if '\\"reason\\":\\"looks\\"' not in q: fails.append("reason not logged")
    if "R-1234" in q: fails.append("reference leaked into logs")
    if "Pick #1" not in t: fails.append("no pick #1")
    log=pg.evaluate("JSON.parse(localStorage.getItem('sfg3fitlog'))"); print("log",len(log),log[-1]["bought"],log[-1]["match"])
    pg.click("#fbedit"); pg.select_option("#fbs","none"); pg.select_option("#fbw","price"); pg.click("#fbsave"); pg.wait_for_timeout(150)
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
        pg.evaluate("""([c,a])=>{const r=__fit.fitCompute(c,a);if(!r.style||!r.kick||!["P28","P92","P90TM"].includes(r.cv)||!__fit.setFT({c,a})||!__fit.fitMatches().length||!r.blade)throw new Error('bad '+JSON.stringify(a))}""",
          [{"wt":str(random.choice(range(40,261,5))),"ht":random.choice(["",'4\'2"','5\'1"','5\'7"','6\'2"']),"pos":random.choice(["F","D",""]),"age":random.choice(["kid","teen","adult"])},
           {q:random.choice(o) for q,o in pg.evaluate("Object.fromEntries(__fit.FITQ.map(q=>[q.k,q.o.concat(q.od||[]).map(x=>x[0]).concat([undefined])]))").items()}])
    # reload keeps the card
    pg.goto(URL+"#fit"); pg.wait_for_timeout(300)
    if "FIT CARD" not in pg.inner_text("#fitw").upper(): fails.append("card not kept on reload")
    pg.click("#fnew"); pg.wait_for_timeout(100)
    if pg.locator("#fwt").count()!=1: fails.append("new customer")
    if "PILOT" in pg.inner_text("#fitw").upper(): fails.append("pilot results on the customer screen")
    if pg.locator("[data-v=ask],[data-v=pilot],#ask,#pilot").count(): fails.append("guide or pilot page still there")
    # a fitting saved while logging was off goes out once a token is there, and only once
    pg.evaluate("(()=>{const l=JSON.parse(localStorage.getItem('sfg3fitlog'));l.forEach(x=>delete x.queued);localStorage.setItem('sfg3fitlog',JSON.stringify(l));localStorage.setItem('sfg3q','[]')})()")
    for k in (1,2):
        pg.goto(URL+"#settings"); pg.reload(); pg.wait_for_timeout(300)
        n=pg.evaluate("JSON.parse(localStorage.getItem('sfg3q')).filter(e=>e.type==='fit').length"); print("queued after load",k,n)
        if n!=1: fails.append(f"resend {k}: {n}")
    # follow-up is due 30 days after the sale, not before
    if pg.locator("[data-fu]").count(): fails.append("follow-up too early")
    pg.evaluate("(()=>{const l=JSON.parse(localStorage.getItem('sfg3fitlog'));l[0].soldAt=new Date(Date.now()-31*864e5).toISOString();localStorage.setItem('sfg3fitlog',JSON.stringify(l))})()")
    pg.reload(); pg.wait_for_timeout(300)
    if "R-1234" not in pg.inner_text("#followw"): fails.append("follow-up not due")
    pg.select_option("[data-fu]","right"); pg.wait_for_timeout(100)
    l=pg.evaluate("JSON.parse(localStorage.getItem('sfg3fitlog'))")
    if l[0].get("follow",{}).get("answer")!="right" or pg.locator("[data-fu]").count(): fails.append("follow-up not saved")
    if l[0]["lane"]["winner"] is None or len(l[0]["lane"]["sticks"])!=3: fails.append("lane not in record")
    print("record keys",sorted(l[0])); print("JS errors",errs); b.close()
print("FAILS",len(fails),fails)
