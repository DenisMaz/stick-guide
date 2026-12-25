/* ---------- routing ---------- */
const TABS=[["home","Home"],["find","Find"],["locker","Locker"],["wish","Wishlist"],["learn","Learn"]];
let addMode=false;
const ROUTES=["home","find","locker","wish","learn","kick","curves","guide","sticks","me","compare","fit"];
let route="home",obStep=0,OB={};
function topBar(){const p=curP();return `<header class="top"><div class="wrap">${p&&p.name?`<button class="who" type="button" id="whob" aria-label="Player: ${esc(pname(p))}. Switch player"><span class="av">${esc(initials(p))}</span>${esc(p.name)} ${ic("down",16)}</button>`:`<span class="brand">Sticks Helper</span>`}<span class="sp"></span><span class="proto">PROTOTYPE</span><button class="tb" type="button" id="langb" aria-label="Language: ${LANG==="fr"?"Français":"English"}">${LANG==="fr"?"FR":"EN"}</button><button class="tb" type="button" id="meb" aria-label="Settings and players">${ic("gear",20)}</button></div></header>`}
function drawTabs(){const el=$("tabs");el.hidden=!S.ob;const grp={kick:"learn",curves:"learn",guide:"learn",sticks:"learn",me:"",compare:"find",fit:"home"};const cur=grp[route]??route;el.innerHTML=TABS.map(([r,l])=>`<button type="button" data-r="${r}" ${cur===r?'aria-current="page"':""}>${ic({home:"home",find:"find",locker:"locker",wish:"heart",learn:"learn"}[r],22)}${t(l)}</button>`).join("")}
function go(r){if(!ROUTES.includes(r))r="home";route=r;if(location.hash.slice(1)!==r)history.replaceState(null,"","#"+r);render();scrollTo(0,0)}
function render(){document.documentElement.lang=LANG==="fr"?"fr":"en";const a=$("app");
 if(!S.ob||addMode){a.innerHTML=obView();$("tabs").hidden=true;bindOb();return}
 const V={home:homeView,find:findView,locker:lockerView,wish:wishView,learn:learnView,kick:kickView,curves:curvesView,guide:guideView,sticks:sticksView,me:meView,compare:compareView,fit:fitView};
 a.onclick=null;a.oninput=null;a.innerHTML=topBar()+V[route]();drawTabs();renderCmpBar();
 if(route==="find")bindFind();if(route==="curves")bindCurves();if(route==="sticks")bindSticks();if(route==="me")bindMe();if(route==="compare")bindCompare()}
$("tabs").addEventListener("click",e=>{const b=e.target.closest("[data-r]");if(b)go(b.dataset.r)});
addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(ROUTES.includes(h)&&h!==route)go(h)});

/* ---------- onboarding: value, who, basics, game, plan ---------- */
const obDots=n=>`<div class="dots" aria-label="Step ${n} of 4">${[1,2,3,4].map(i=>`<i class="${i<=n?"on":""}"></i>`).join("")}</div>`;
const segH=(id,opts,val)=>`<div class="seg" role="group" id="${id}">${opts.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${val===v}">${t(l)}</button>`).join("")}</div>`;
function obView(){const s=obStep;
 if(s===0)return `<div class="wrap ob"><div style="display:flex;justify-content:flex-end;gap:8px"><button class="btn ghost" type="button" data-lang="${LANG==="fr"?"en":"fr"}" style="min-height:40px">${LANG==="fr"?"English":"Français"}</button></div>
 <div class="welcome"><span class="proto">PROTOTYPE</span><h1 style="margin-top:12px">${t("Your hockey sticks, sorted.")}</h1><p>${t("Players and hockey parents")}</p>
 <ul><li><i>1</i>${t("Find the right stick for each player, by typing or talking")}</li><li><i>2</i>${t("Track every stick, its warranty and receipt")}</li><li><i>3</i>${t("Know when a kid has outgrown their stick or flex")}</li></ul></div>
 <button class="cta" type="button" id="obgo">${t("Get started")} ${ic("arrow")}</button>
 <button class="btn ghost full" type="button" id="obskip" style="margin-top:10px">${t("Just browse sticks")}</button>
 <p class="mut sm" style="text-align:center;margin-top:14px">${t("Private by default. Only you see your profiles.")} ${t("No account needed to try it.")}</p></div>`;
 if(s===1)return `<div class="wrap ob">${obDots(1)}<h1>${t("Who are you setting up?")}</h1><p class="lead">${t("You can add more players any time.")}</p>
 <div class="opts">${[["me","Me, I play","Adult or teen player"],["kid","My kid","You manage their profile"],["both","Both","Start with yourself, then add your kid"]].map(([v,l,d])=>`<button type="button" class="opt" data-who="${v}" aria-pressed="${OB.who===v}"><div><b>${t(l)}</b><span>${t(d)}</span></div></button>`).join("")}</div>
 <h2 style="font-size:18px;margin:22px 2px 4px">${t("Where do you play?")}</h2><p class="mut sm" style="margin:0 2px 10px">${t("Used for prices, currency and stores. We never use GPS.")}</p>${(()=>{if(!OB.rc){OB.rc=RG().c;OB.rr=RG().r}return regionEd("o",OB.rc,OB.rr,"",false)})()}
 <div class="obnav"><button class="btn ghost" type="button" data-ob="0">${t("Back")}</button><button class="btn pri" style="flex:1" type="button" data-ob="2" ${OB.who?"":"disabled"}>${t("Next")}</button></div></div>`;
 if(s===2){const kid=OB.who==="kid"||isKid({by:OB.by});return `<div class="wrap ob">${obDots(2)}<h1>${t("Tell us about the player")}</h1>
 <label class="f">${t("Name or nickname")}<input class="fld" id="o_name" maxlength="40" value="${esc(OB.name||"")}" autocomplete="off"></label>
 <label class="f">${t("Birth year")}${selH("o_by",YEARO,OB.by)}</label>
 <label class="f" id="o_posl">${t("Position")}</label>${segH("o_pos",[["F","Forward"],["D","Defence"]],OB.pos)}
 <label class="f">${t("Shoots")}</label>${segH("o_hand",[["L","Left"],["R","Right"]],OB.hand)}
 <div id="o_kid" ${kid?"":"hidden"}><label class="ck"><input type="checkbox" id="o_guard" ${OB.guard?"checked":""}> <span>${t("I'm this player's parent or guardian.")}<br><span class="mut sm">${t("Players under 14 are set up by a parent or guardian. We only keep what's needed to pick a stick.")}</span></span></label></div>
 <div class="obnav"><button class="btn ghost" type="button" data-ob="1">${t("Back")}</button><button class="btn pri" style="flex:1" type="button" data-ob="3">${t("Next")}</button></div></div>`}
 if(s===3)return `<div class="wrap ob">${obDots(3)}<h1>${t("Size and game")}</h1><p class="lead">${t("Weight matters more than age for flex.")}</p>
 <div class="g2"><label class="f">${t("Weight (lb)")}${selH("o_wt",WTO,OB.wt)}</label><label class="f">${t("Height")}${selH("o_ht",HTO,OB.ht)}</label></div>
 <label class="f">${t("How do they score?")}</label><div class="opts">${[["quick","Quick release, in tight"],["all","A bit of everything"],["power","Heavy shot, one-timers"],["","Not sure yet"]].map(([v,l])=>`<button type="button" class="opt" data-shot="${v}" aria-pressed="${(OB.shot||"")===v}"><b>${t(l)}</b></button>`).join("")}</div>
 <label class="f">${t("Stick they use now (optional)")}<select class="fld" id="o_stick">${modelOptions(OB.stick)}<option value="other" ${OB.stick==="other"?"selected":""}>${t("Other or older stick")}</option></select></label>
 <button type="button" class="link" data-otog="1">${OB.stick==="other"?t("Pick from the list instead"):t("Older or other stick? Type it in")} →</button>${OB.stick==="other"?otherBlock("o",OB):""}
 ${OB.stick==="other"?"":`<div class="g2"><label class="f">${t("Flex")}${selH("o_fx",FLEXO,OB.fx)}</label><label class="f">${t("Curve")}${curveSel("o_cv",OB.cv)}</label></div>`}
 <div class="obnav"><button class="btn ghost" type="button" data-ob="2">${t("Back")}</button><button class="btn pri" style="flex:1" type="button" data-ob="4">${t("Next")}</button></div></div>`;
 /* step 4: mirror the answers back as a plan */
 const n=OB.name||t("Player");const sug=sugPlan(OB.wt,0,OB.shot,OB.cv);const key=[OB.wt,OB.shot,OB.cv].join("|");
 if(OB.pkey!==key||OB.pcat===undefined){OB.pkey=key;OB.pcat=sug.cat;OB.pfx=sug.fx;OB.pcv=sug.cv;OB.pk=sug.kick}
 const plan={cat:OB.pcat,fx:OB.pfx,cv:OB.pcv,kick:OB.pk};
 return `<div class="wrap ob">${obDots(4)}<h1>${t("{n}'s stick plan",{n:esc(n)})}</h1><p class="lead">${t("This is our suggestion. Change anything that doesn't fit; picks will follow your choices.")}</p>
 <div class="card">${planEd("o",plan,sug,OB.wt)}</div>
 ${OB.who==="both"?`<div class="alert blue">${ic("plus")}<div><b>${t("Add your kid next")}</b>${t("You'll find Add a player under the name at the top.")}</div></div>`:""}
 <button class="cta" type="button" id="obdone">${t("Show {n}'s picks",{n:esc(n)})} ${ic("arrow")}</button>
 <div class="obnav"><button class="btn ghost full" type="button" data-ob="3">${t("Back")}</button></div></div>`}
function modelOptions(sel){return `<option value="">${t("None / not sure")}</option>`+[...M].sort((a,b)=>nmOf(a).localeCompare(nmOf(b))).map(m=>`<option value="${esc(mkey(m))}" ${sel===mkey(m)?"selected":""}>${esc(nmOf(m))}</option>`).join("")}
function obRead(){document.querySelectorAll("#app [id^=o_]").forEach(el=>{if(el.tagName==="SELECT"||el.tagName==="INPUT"){const k=el.id.slice(2);if(el.type==="checkbox")OB.guard=el.checked;else OB[k]=el.value.trim()}});if(OB.stick==="other"){OB.cv=(OB.ocv||"").toUpperCase();OB.fx=OB.ofx||""}}
function bindOb(){const a=$("app");
 a.onclick=e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.otog){obRead();OB.stick=OB.stick==="other"?"":"other";render();if(OB.stick==="other")$("o_ob").focus();return}
  if(b.dataset.reset){obRead();delete OB.pcat;render();return}
  if(b.dataset.lang){LANG=b.dataset.lang;S.lang=LANG;saveS();render();return}
  if(b.id==="obgo"){obStep=1;render();return}
  if(b.id==="obskip"){S.ob=true;saveS();go("find");return}
  if(b.dataset.who){OB.who=b.dataset.who;render();return}
  if(b.dataset.shot!==undefined){obRead();OB.shot=b.dataset.shot;render();return}
  const sg=b.closest(".seg");if(sg){obRead();const k=sg.id.slice(2);if(k==="rc"&&OB.rc!==b.dataset.v)OB.rr="";OB[k]=b.dataset.v;render();return}
  if(b.dataset.ob){obRead();const n=+b.dataset.ob;if(n===0&&addMode){addMode=false;OB={};obStep=0;render();return}
   if(n===3&&obStep===2){if(!OB.name){toast(t("Add a name or nickname."));return}const kid=OB.who==="kid"||isKid({by:OB.by});if(kid&&!OB.guard){toast(t("A parent or guardian needs to set up a kid's profile."));return}}
   obStep=n;render();scrollTo(0,0);return}
  if(b.id==="obdone"){obRead();const p={id:uid(),name:OB.name,by:OB.by,pos:OB.pos||"",hand:OB.hand||"",wt:(OB.wt||"").replace(/\D/g,""),ht:OB.ht||"",shot:OB.shot||"",cv:OB.pcv||OB.cv||"",guard:!!OB.guard,plan:{cat:OB.pcat||"",fx:OB.pfx||"",cv:OB.pcv||"",kick:OB.pk||""},kid:OB.who==="kid",stats:{},growth:[]};
   if(p.wt||p.ht)p.growth.push({d:today(),wt:p.wt,ht:p.ht});
   if(OB.rc)S.region={c:OB.rc,r:OB.rc===RG().c||OB.rr?OB.rr||"":"",fsa:OB.rc===RG().c?RG().fsa||"":""};S.players.push(p);S.active=p.id;
   if(OB.stick==="other"&&(OB.ob||OB.on))S.locker.unshift({id:uid(),pid:p.id,mk:"",ob:OB.ob||"",on:OB.on||"",oy:OB.oy||"",ok:OB.ok||"",fx:(OB.ofx||"").replace(/\D/g,""),cv:(OB.ocv||"").toUpperCase(),st:"cur",size:sizeFor(p.wt)?.cat||"",wd:30});
   else if(OB.stick){const m=byKey[OB.stick];S.locker.unshift({id:uid(),pid:p.id,mk:OB.stick,fx:(OB.fx||"").replace(/\D/g,""),cv:OB.cv||"",st:"cur",size:m?(m.cats.includes("S")?"S":m.cats[0]):"",wd:30})}
   S.ob=true;addMode=false;OB={};obStep=0;saveS();go("home");return}};
 a.onchange=e=>{if(e.target.id==="o_stick"){obRead();render()}};
 a.oninput=e=>{if(e.target.id==="o_by"){const k=$("o_kid");if(k)k.hidden=!(OB.who==="kid"||isKid({by:e.target.value}))}}}
