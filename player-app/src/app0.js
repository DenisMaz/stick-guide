/* ---------- dropdowns and the editable stick plan ---------- */
const CY=new Date().getFullYear();
const YEARO=Array.from({length:CY-4-1950+1},(_,i)=>{const y=CY-4-i;return [String(y),String(y)]});
const WTO=Array.from({length:53},(_,i)=>{const w=40+i*5;return [String(w),`${w} lb`]});
const HTO=Array.from({length:45},(_,i)=>{const h=36+i;const s=`${Math.floor(h/12)}'${h%12}"`;return [s,`${s} (${Math.round(h*2.54)} cm)`]});
const FLEXO=[20,25,30,35,40,45,50,55,60,65,70,75,77,80,82,85,87,90,95,100,102,105,110].map(f=>[String(f),String(f)]);
const CUTO=[0,1,2,3,4,5,6].map(c=>[String(c),c?`${c}"`:t("Not cut")]);
const WDO=[30,45,60,90,180,365].map(d=>[String(d),`${d} ${t("days")}`]);
const CURVG=[["Bauer",["P92","P28","P88","P90TM","P02","P14","P31"]],["CCM",["P29","P28","P88","P40","P90TM","P46"]],["Warrior",["W03","W28","W88","W90TM","W02","W14","W71"]],["TRUE",["T92","T28","T88","T90T","HCS","T27"]],["Sherwood",["PP92","PP28","PP88","PP90MX","PP14"]]];
function selH(id,opts,val,ph){val=val==null?"":String(val);let has=!val;const o=a=>a.map(([v,l])=>{const on=v===val&&!has;if(on)has=true;return `<option value="${esc(v)}" ${on?"selected":""}>${esc(l)}</option>`}).join("");
 const body=o(opts);return `<select class="fld" id="${id}"><option value="">${esc(ph||t("Choose"))}</option>${!has?`<option value="${esc(val)}" selected>${esc(val)}</option>`:""}${body}</select>`}
function curveSel(id,val){val=(val||"").toUpperCase();let done=!val;const g=CURVG.map(([b,cs])=>`<optgroup label="${b}">${cs.map(c=>{const on=!done&&c===val;if(on)done=true;return `<option value="${c}" ${on?"selected":""}>${c}</option>`}).join("")}</optgroup>`).join("");
 return `<select class="fld" id="${id}"><option value="">${t("Not sure")}</option>${!done?`<option value="${esc(val)}" selected>${esc(val)}</option>`:""}${g}</select>`}
function sugPlan(wt,cut,shot,cv){const sz=sizeFor(wt,cut);let fx="";if(sz){const opts=((sz.lo+sz.hi)/2);fx=String(FLEXO.map(x=>+x[0]).reduce((a,b)=>Math.abs(b-opts)<Math.abs(a-opts)?b:a))}
 return {cat:sz?sz.cat:"",fx,cv:(cv||"P92").toUpperCase(),kick:shot&&SHOTFIT[shot]?SHOTFIT[shot][0]:""}}
const planOf=p=>p.plan&&p.plan.cat!==undefined?p.plan:sugPlan(p.wt,p.cut,p.shot,p.cv);
const samePlan=(a,b)=>a&&b&&a.cat===b.cat&&String(a.fx)===String(b.fx)&&(a.cv||"")===(b.cv||"")&&(a.kick||"")===(b.kick||"");
function planEd(pr,plan,sug,wt){const sz=sizeFor(wt,0);const edited=!samePlan(plan,sug);
 return `<label class="f">${t("Size")}</label>${segH(pr+"_pcat",[["Y","Yth"],["J","Jr"],["I","Int"],["S","Sr"]],plan.cat)+(plan.cat?`<p class="mut sm" style="margin:6px 2px 0">${catName(plan.cat)}</p>`:"")}
 <div class="g2"><label class="f">${t("Flex")}${selH(pr+"_pfx",FLEXO,plan.fx)}</label><label class="f">${t("Curve")}${curveSel(pr+"_pcv",plan.cv)}</label></div>
 <label class="f">${t("Kick")}${selH(pr+"_pk",KC.filter(k=>KP[k[0]]).map(k=>[k[0],k[1]]),plan.kick,t("Any kick"))}</label>
 <p class="mut sm" style="margin:10px 0 0">${sz?t("Suggested for {w} lb: {c}, {lo}–{hi} flex.",{w:esc(wt),c:catName(sz.cat),lo:sz.lo,hi:sz.hi})+" ":""}${sug.kick?t("Kick suggested from their shot.")+" ":""}${edited?`<button type="button" class="link" data-reset="${pr}">${t("Use the suggestion")}</button>`:`<span class="tag g">${t("Suggested")}</span>`}</p>`}
Object.assign(FR,{"Not cut":"Pas coupé","Choose":"Choisir","Not sure":"Je ne sais pas","Any kick":"N'importe quelle flexion","Suggested for {w} lb: {c}, {lo}–{hi} flex.":"Suggéré pour {w} lb : {c}, flex {lo}–{hi}.","Kick suggested from their shot.":"Flexion suggérée selon son tir.","Use the suggestion":"Revenir à la suggestion","Suggested":"Suggéré","Stick plan":"Plan bâton","This is our suggestion. Change anything that doesn't fit; picks will follow your choices.":"Voici notre suggestion. Changez ce qui ne convient pas; les choix suivront.","Kick":"Flexion","Cut":"Coupé"});

/* ---------- region: country + province/state, for currency and stores (no GPS) ---------- */
const PROV={CA:[["AB","Alberta"],["BC","British Columbia"],["MB","Manitoba"],["NB","New Brunswick"],["NL","Newfoundland and Labrador"],["NS","Nova Scotia"],["NT","Northwest Territories"],["NU","Nunavut"],["ON","Ontario"],["PE","Prince Edward Island"],["QC","Québec"],["SK","Saskatchewan"],["YT","Yukon"]],
 US:[["AL","Alabama"],["AK","Alaska"],["AZ","Arizona"],["AR","Arkansas"],["CA","California"],["CO","Colorado"],["CT","Connecticut"],["DE","Delaware"],["DC","District of Columbia"],["FL","Florida"],["GA","Georgia"],["HI","Hawaii"],["ID","Idaho"],["IL","Illinois"],["IN","Indiana"],["IA","Iowa"],["KS","Kansas"],["KY","Kentucky"],["LA","Louisiana"],["ME","Maine"],["MD","Maryland"],["MA","Massachusetts"],["MI","Michigan"],["MN","Minnesota"],["MS","Mississippi"],["MO","Missouri"],["MT","Montana"],["NE","Nebraska"],["NV","Nevada"],["NH","New Hampshire"],["NJ","New Jersey"],["NM","New Mexico"],["NY","New York"],["NC","North Carolina"],["ND","North Dakota"],["OH","Ohio"],["OK","Oklahoma"],["OR","Oregon"],["PA","Pennsylvania"],["RI","Rhode Island"],["SC","South Carolina"],["SD","South Dakota"],["TN","Tennessee"],["TX","Texas"],["UT","Utah"],["VT","Vermont"],["VA","Virginia"],["WA","Washington"],["WV","West Virginia"],["WI","Wisconsin"],["WY","Wyoming"]]};
function guessRegion(){let tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}const lang=(navigator.language||"").toLowerCase();
 const CAZ={"America/Toronto":"ON","America/Montreal":"QC","America/Vancouver":"BC","America/Edmonton":"AB","America/Winnipeg":"MB","America/Regina":"SK","America/Halifax":"NS","America/Moncton":"NB","America/St_Johns":"NL","America/Whitehorse":"YT","America/Yellowknife":"NT","America/Iqaluit":"NU"};
 if(lang==="fr-ca")return {c:"CA",r:"QC",fsa:""};if(CAZ[tz])return {c:"CA",r:CAZ[tz],fsa:""};
 if(/^America\/(New_York|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Detroit|Boise|Indiana)/.test(tz)||lang==="en-us")return {c:"US",r:"",fsa:""};return {c:"CA",r:"",fsa:""}}
if(!S.region||!S.region.c)S.region=guessRegion();
const RG=()=>S.region||{c:"CA"};
const CUR=()=>RG().c==="US"?"USD":"CAD";
const USDF=.8; /* typical US retail vs Canadian retail for the same stick */
const toLocal=n=>RG().c==="US"?Math.round(n*USDF/10)*10:n;
function fmtMoney(n){try{return new Intl.NumberFormat(LANG==="fr"?"fr-CA":RG().c==="US"?"en-US":"en-CA",{style:"currency",currency:CUR(),maximumFractionDigits:0}).format(Math.round(n))}catch(e){return "$"+Math.round(n)}}
const ptx=m=>{const bo=typeof bestOffer==="function"&&PRICES.items.length?bestOffer(m):null;if(bo)return `${t("from")} ${fmtCur(bo.price,bo.cur)}`;const s=String(m.pt||"").replace(/\$(\d+)(?:([–-])(\d+))?/g,(a,n,dash,n2)=>"$"+toLocal(+n)+(n2?dash+toLocal(+n2):""));return `${s} ${CUR()}`};
const budTxt=b=>{const[lo,hi]=b.split("-").map(Number);const f=n=>fmtMoney(toLocal(n));return hi>=9999?`${f(lo)}+`:lo<=0?`${t("Under")} ${f(hi)}`:`${f(lo)}–${f(hi)}`};
const STORES={CA:[["Sport Chek","sportchek.ca"],["Pro Hockey Life","prohockeylife.com"],["Sports Experts","sportsexperts.ca"],["Hockey Experts","hockeyexperts.com"],["Source for Sports","sourceforsports.ca"]],
 US:[["Pure Hockey","purehockey.com"],["Ice Warehouse","icewarehouse.com"],["Hockey Monkey","hockeymonkey.com"],["Dick's Sporting Goods","dickssportinggoods.com"]]};
const qName=m=>`${m.b} ${m.m.replace(/\s*\([^)]*\)/g,"")} hockey stick`;
function openBuy(m){const r=RG();const st=STORES[r.c]||STORES.CA;const gl=r.c==="US"?"us":"ca";
 openSheet(t("Where to buy"),`<p class="mut" style="margin-top:0">${esc(nmOf(m))} · ${t("usually")} ${esc(ptx(m))}</p>
 <a class="btn pri full" href="https://www.google.com/search?tbm=shop&gl=${gl}&q=${encodeURIComponent(qName(m))}" target="_blank" rel="noopener">${t("Compare prices online")}</a>
 <div class="sec"><h2>${t("Stores in {c}",{c:r.c==="US"?t("the US"):t("Canada")})}</h2></div>
 <div class="res" style="margin-top:0">${st.map(([n,d])=>`<div><span>${esc(n)}</span><a href="https://www.google.com/search?q=${encodeURIComponent("site:"+d+" "+qName(m))}" target="_blank" rel="noopener">${t("Search")} →</a></div>`).join("")}</div>
 ${r.fsa?`<a class="btn ghost full" style="margin-top:12px" href="https://www.google.com/maps/search/${encodeURIComponent("hockey store near "+r.fsa)}" target="_blank" rel="noopener">${t("Hockey stores near {z}",{z:esc(r.fsa)})}</a>`:""}
 <p class="mut sm" style="margin-top:12px">${t("Prices are typical ranges in {c}, not live prices. Stores are listed in no particular order; we don't get paid for this list yet.",{c:CUR()})}</p>
 <button class="link" type="button" data-go="me">${t("Change region")}</button>`)}
const regionEd=(pr,c,r,fsa,withZip)=>`${segH(pr+"_rc",[["CA","Canada"],["US","United States"]],c)}
 <label class="f">${c==="US"?t("State"):t("Province or territory")}${selH(pr+"_rr",(PROV[c]||[]).map(([v,l])=>[v,l]),r)}</label>
 ${withZip?`<label class="f">${t("First 3 characters of your postal or ZIP code (optional)")}<input class="fld" id="${pr}_fsa" maxlength="3" autocomplete="off" value="${esc(fsa||"")}" placeholder="${c==="US"?"021":"H7T"}" style="text-transform:uppercase"></label><p class="mut sm" style="margin:6px 0 0">${t("Only used to show stores near you. We never use GPS.")}</p>`:""}`;
Object.assign(FR,{"Where do you play?":"Où jouez-vous?","Used for prices, currency and stores. We never use GPS.":"Sert pour les prix, la devise et les magasins. On n'utilise jamais le GPS.","Region":"Région","State":"État","Province or territory":"Province ou territoire","First 3 characters of your postal or ZIP code (optional)":"3 premiers caractères du code postal (optionnel)","Only used to show stores near you. We never use GPS.":"Sert seulement à montrer les magasins près de chez vous. On n'utilise jamais le GPS.","Compare prices online":"Comparer les prix en ligne","Stores in {c}":"Magasins au {c}","Canada":"Canada","the US":"É.-U.","United States":"États-Unis","Search":"Chercher","Hockey stores near {z}":"Magasins de hockey près de {z}","Prices are typical ranges in {c}, not live prices. Stores are listed in no particular order; we don't get paid for this list yet.":"Les prix sont des fourchettes typiques en {c}, pas des prix en direct. Les magasins ne sont pas classés; nous ne sommes pas payés pour cette liste.","Change region":"Changer de région","usually":"habituellement","Under":"Moins de","Your region is kept on your account, not on a kid's profile.":"Votre région est gardée sur votre compte, pas sur le profil d'un enfant."});

/* ---------- older or other stick, typed in ---------- */
const otherBlock=(pr,x)=>`<div class="card flat" style="background:var(--card2);margin:10px 0 0;padding:12px 14px"><p class="sm mut" style="margin:0 0 4px">${t("Type what you know. Everything is optional except the brand or model.")}</p>
 <div class="g2"><label class="f">${t("Brand")}<input class="fld" id="${pr}_ob" maxlength="30" value="${esc(x.ob||"")}" placeholder="Easton, Bauer…"></label><label class="f">${t("Year")}<input class="fld" id="${pr}_oy" maxlength="9" inputmode="numeric" value="${esc(x.oy||"")}" placeholder="2019"></label></div>
 <label class="f">${t("Model")}<input class="fld" id="${pr}_on" maxlength="50" value="${esc(x.on||"")}" placeholder="Synergy HTX, Vapor 1X…"></label>
 <label class="f">${t("Kick")}${selH(pr+"_ok",KC.filter(k=>KP[k[0]]).map(k=>[k[0],k[1]]),x.ok,t("Not sure"))}</label>
 <div class="g2"><label class="f">${t("Flex")}<input class="fld" id="${pr}_ofx" maxlength="3" inputmode="numeric" value="${esc(x.ofx||x.fx||"")}" placeholder="65"></label><label class="f">${t("Curve")}<input class="fld" id="${pr}_ocv" maxlength="12" value="${esc(x.ocv||x.cv||"")}" placeholder="P92, Drury…" style="text-transform:uppercase"></label></div></div>`;
Object.assign(FR,{"Older or other stick? Type it in":"Bâton plus ancien ou autre? Écrivez-le","Type what you know. Everything is optional except the brand or model.":"Écrivez ce que vous savez. Tout est optionnel sauf la marque ou le modèle.","Brand":"Marque","Year":"Année","Add the brand or model.":"Ajoutez la marque ou le modèle.","Pick from the list instead":"Choisir dans la liste plutôt"});

/* ---------- "Available at": stores for the player's country, listed inline ---------- */
function availHtml(m,dark){const r=RG();const st=STORES[r.c]||STORES.CA;const gl=r.c==="US"?"us":"ca";const of=offersFor(m);
 const row=([n,d])=>{const o=of[d];if(o&&o.url){const pr=o.price?`<b>${fmtCur(o.price,o.cur)}</b>${o.was&&o.was>o.price?` <s class="mut">${fmtCur(o.was,o.cur)}</s>`:""}`:"";const sk=o.stock==="out"?`<span class="tag r">${t("Out of stock")}</span>`:o.stock==="in"?`<span class="tag g">${t("In stock")}</span>`:"";
   return `<a href="${esc(o.url)}" target="_blank" rel="noopener"><span>${esc(n)} ${sk}</span><span class="go">${pr||t("See price")} ↗</span></a>`}
  return `<a href="https://www.google.com/search?q=${encodeURIComponent("site:"+d+" "+qName(m))}" target="_blank" rel="noopener"><span>${esc(n)}</span><span class="go">${t("See price")} ↗</span></a>`};
 const stamp=PRICES.updated&&Object.keys(of).length?`<p class="mut sm" style="margin:0;padding:6px 14px 10px">${t("Prices checked {d}",{d:fmtD(PRICES.updated)})}</p>`:"";
 return `<div class="avail${dark?" dk":""}"><h4>${t("Available at")}</h4>${st.map(row).join("")}
 <a href="https://www.google.com/search?tbm=shop&gl=${gl}&q=${encodeURIComponent(qName(m))}" target="_blank" rel="noopener"><span>${t("Other stores")}</span><span class="go">${t("Compare prices")} ↗</span></a>
 ${r.fsa?`<a href="https://www.google.com/maps/search/${encodeURIComponent("hockey store near "+r.fsa)}" target="_blank" rel="noopener"><span>${t("Hockey stores near {z}",{z:esc(r.fsa)})}</span><span class="go">${t("Map")} ↗</span></a>`:""}${stamp}</div>`}
Object.assign(FR,{"Available at":"Offert chez","See price":"Voir le prix","Other stores":"Autres magasins","Compare prices":"Comparer les prix","Map":"Carte"});

Object.assign(FR,{"1 picked. Add 1 or 2 more sticks.":"1 choisi. Ajoutez 1 ou 2 autres bâtons.","{n} sticks picked":"{n} bâtons choisis","Comparing":"Comparé","You can compare up to 3 sticks. Remove one first.":"Vous pouvez comparer jusqu'à 3 bâtons. Retirez-en un d'abord.","Added. Pick 1 or 2 more sticks, then tap Compare at the bottom.":"Ajouté. Choisissez 1 ou 2 autres bâtons, puis touchez Comparer en bas.","usually costs the least":"coûte habituellement le moins cher","All of them come in {n}'s size and flex.":"Tous existent dans la grandeur et le flex de {n}.","Only {s} come(s) in {n}'s size and flex.":"Seulement {s} existe(nt) dans la grandeur et le flex de {n}.","None come in {n}'s size and flex.":"Aucun n'existe dans la grandeur et le flex de {n}.","Same kick ({k}), so they'll feel alike when shooting.":"Même flexion ({k}) : ils se ressembleront au tir.","kick not verified":"flexion non vérifiée","Side by side. Green means it matches {n}'s stick plan.":"Côte à côte. En vert : ce qui correspond au plan bâton de {n}.","Side by side.":"Côte à côte.","Quick take":"En bref","Usual price":"Prix habituel","Yes":"Oui","No":"Non","Model year":"Année du modèle","More specs":"Plus de détails"});
Object.assign(FR,{"Not in":"Pas en","flex not listed":"flex non indiqué"});
Object.assign(FR,{"Compare sticks":"Comparer des bâtons","Compare saved sticks":"Comparer les bâtons sauvegardés","{n}'s sticks":"Bâtons de {n}","Choose a stick":"Choisir un bâton","Stick {n}":"Bâton {n}","Stick 3 (optional)":"Bâton 3 (optionnel)","Pick 2 or 3 sticks to see them side by side.":"Choisissez 2 ou 3 bâtons pour les voir côte à côte.","Pick at least 2 sticks":"Choisissez au moins 2 bâtons","Tip: the list starts with the player's own sticks and wishlist.":"Astuce : la liste commence par les bâtons du joueur et ses souhaits."});
Object.assign(FR,{"#1 is the one {n} wants most. Use the arrows to reorder.":"Le n° 1 est celui que {n} veut le plus. Utilisez les flèches pour changer l'ordre.","Move up":"Monter","Move down":"Descendre"});
Object.assign(FR,{"Price and stores":"Prix et magasins"});

/* ---------- seasons: player-defined, several a year, archivable ---------- */
const STYPES=[["ice","Ice hockey, regular season"],["spring","Spring or summer hockey"],["beer","Beer league / adult rec"],["dek","Dek or ball hockey"],["inline","Inline or roller hockey"],["pond","Outdoor or pond hockey"],["tourn","Tournament"],["camp","Camp or clinic"],["other","Other"]];
const iso=x=>`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`;
const plusDays=(d,n)=>{const x=dParse(d);x.setDate(x.getDate()+n);return iso(x)};
const sznName=d=>{const x=dParse(d),m=x.getMonth(),y=x.getFullYear();return m===11?`${t("Winter")} ${y+1}`:m<=1?`${t("Winter")} ${y}`:m<=4?`${t("Spring")} ${y}`:m<=7?`${t("Summer")} ${y}`:`${t("Fall")} ${y}`};
function presetFor(type){const d=today(),x=dParse(d),y=x.getFullYear(),m=x.getMonth();
 if(type==="ice"){const sy=m>=7?y:y-1;return {name:`${t("Ice hockey")} ${sy}-${String(sy+1).slice(2)}`,start:`${sy}-09-01`,end:`${sy+1}-04-30`}}
 if(type==="spring"){const sy=(m>7)?y+1:y;return {name:`${t("Spring/summer hockey")} ${sy}`,start:`${sy}-04-15`,end:`${sy}-08-15`}}
 if(type==="beer")return {name:`${t("Beer league")}, ${sznName(d)}`,start:d,end:plusDays(d,7*14)};
 if(type==="dek")return {name:`${t("Dek hockey")}, ${sznName(d)}`,start:d,end:plusDays(d,7*16)};
 if(type==="inline")return {name:`${t("Inline hockey")}, ${sznName(d)}`,start:d,end:plusDays(d,7*16)};
 if(type==="pond")return {name:`${t("Outdoor hockey")}, ${sznName(d)}`,start:d,end:`${m>=3?y+1:y}-03-15`};
 if(type==="tourn")return {name:t("Tournament"),start:d,end:plusDays(d,2)};
 if(type==="camp")return {name:t("Camp or clinic"),start:d,end:plusDays(d,5)};
 return {name:"",start:d,end:""}}
function seasonsOf(p){if(!p)return [];if(!p.seasons){const s=season();p.seasons=[{id:uid(),name:t("Season")+" "+s.label,type:"ice",start:s.start,end:s.end,gp:(p.stats||{}).gp||"",g:(p.stats||{}).g||"",a:(p.stats||{}).a||"",arch:false}]}return p.seasons}
const activeSeasons=p=>seasonsOf(p).filter(s=>!s.arch).sort((a,b)=>String(b.start).localeCompare(String(a.start)));
const archSeasons=p=>seasonsOf(p).filter(s=>s.arch).sort((a,b)=>String(b.start).localeCompare(String(a.start)));
const addMonths=(d,n)=>{const x=dParse(d);x.setMonth(x.getMonth()+n);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`};
const N100=Array.from({length:151},(_,i)=>[String(i),String(i)]);
const sPts=s=>(+s.g||0)+(+s.a||0);
function seasonsCard(p){const A=activeSeasons(p),Z=archSeasons(p);const tn=v=>t((STYPES.find(x=>x[0]===v)||[,v==="ball"?"Dek or ball hockey":""])[1]);
 return `<div class="card"><div class="sec" style="margin:0 0 4px"><h2 style="font-size:18px">${t("Seasons")}</h2><button type="button" id="s_new">+ ${t("New season")}</button></div>
 <p class="mut sm" style="margin:0 0 6px">${t("Ice, beer league or ball hockey: add a season for each, even several in a year.")}</p>
 <div id="s_form" hidden class="card flat" style="background:var(--card2);padding:12px 14px">
  <label class="f">${t("Type")}${selH("s_type",STYPES.map(([v,l])=>[v,t(l)]),"ice")}</label>
  ${(()=>{const pr=presetFor("ice");return `<label class="f">${t("Name")}<input class="fld" id="s_name" maxlength="40" value="${esc(pr.name)}"></label>
  <div class="g2"><label class="f">${t("Starts")}<input class="fld" type="date" id="s_start" value="${pr.start}"></label><label class="f">${t("Ends")}<input class="fld" type="date" id="s_end" value="${pr.end}"></label></div>`})()}
  <p class="mut sm" style="margin:6px 0 0">${t("Dates fill in for the type you pick. Change them to match your league, or clear the end date if it has none.")}</p>
  <button class="btn pri full" type="button" id="s_add" style="margin-top:12px">${t("Start this season")}</button></div>
 ${A.map(s=>`<div style="border-top:1px solid var(--line);padding-top:10px;margin-top:10px"><b>${esc(s.name)}</b> <span class="tag">${esc(tn(s.type))}</span>${s.end&&s.end<today()?` <span class="tag r">${t("Ended")}</span>`:""}<div class="mut sm">${fmtD(s.start)} – ${s.end?fmtD(s.end):t("no end date")}</div>
  <div class="g4"><label class="f">${t("Games")}${selH("s_gp_"+s.id,N100,s.gp||"0")}</label><label class="f">${t("Goals")}${selH("s_g_"+s.id,N100,s.g||"0")}</label><label class="f">${t("Assists")}${selH("s_a_"+s.id,N100,s.a||"0")}</label><div class="f" style="text-align:center"><span>${t("Points")}</span><b style="display:block;font-size:22px;margin-top:8px" id="s_pts_${s.id}">${sPts(s)}</b></div></div>
  <button type="button" class="link" data-sarch="${s.id}">${t("Archive this season")}</button></div>`).join("")||`<p class="mut">${t("No active season.")}</p>`}
 ${Z.length?`<h2 style="font-size:16px;margin-top:16px">${t("Past seasons")}</h2><div class="res">${Z.map(s=>`<div><span><b>${esc(s.name)}</b><br><span class="mut sm">${esc(tn(s.type))} · ${fmtD(s.start)} – ${s.end?fmtD(s.end):"…"}</span><br><button type="button" class="link" data-srest="${s.id}" style="font-size:13px;padding:2px 0">${t("Restore")}</button></span><b style="text-align:right">${+s.gp||0} ${t("GP")}<br>${+s.g||0}–${+s.a||0}–${sPts(s)}</b></div>`).join("")}</div>`:""}</div>`}
Object.assign(FR,{"Seasons":"Saisons","New season":"Nouvelle saison","Ice, beer league or ball hockey: add a season for each, even several in a year.":"Glace, ligue de garage ou dek hockey : ajoutez une saison pour chacune, même plusieurs par année.","Name":"Nom","e.g. Spring beer league":"ex. Ligue de garage printemps","Type":"Type","Ice hockey":"Hockey sur glace","Beer league":"Ligue de garage","Ball hockey":"Dek hockey","Other":"Autre","Starts":"Début","Ends":"Fin","Start this season":"Commencer cette saison","Archive this season":"Archiver cette saison","No active season.":"Aucune saison active.","Past seasons":"Saisons passées","GP":"PJ","Restore":"Restaurer","Add a season name.":"Ajoutez un nom de saison.","Season archived.":"Saison archivée.","Season":"Saison"});
Object.assign(FR,{"other season(s)":"autre(s) saison(s)"});
Object.assign(FR,{"Ice hockey, regular season":"Hockey sur glace, saison régulière","Spring or summer hockey":"Hockey de printemps ou d'été","Beer league / adult rec":"Ligue de garage / adulte","Dek or ball hockey":"Dek hockey","Inline or roller hockey":"Hockey roller","Outdoor or pond hockey":"Hockey extérieur","Tournament":"Tournoi","Camp or clinic":"Camp ou stage","Winter":"Hiver","Spring":"Printemps","Summer":"Été","Fall":"Automne","Spring/summer hockey":"Hockey printemps-été","Dek hockey":"Dek hockey","Inline hockey":"Hockey roller","Outdoor hockey":"Hockey extérieur","Dates fill in for the type you pick. Change them to match your league, or clear the end date if it has none.":"Les dates se remplissent selon le type choisi. Ajustez-les à votre ligue, ou effacez la date de fin s'il n'y en a pas.","Ended":"Terminée","no end date":"sans date de fin"});

/* ---------- real prices and product links, collected monthly (prices.json, injected at build) ---------- */
const PRICES=(typeof PRICEDATA!=="undefined"&&PRICEDATA)||{updated:"",items:[]};
const priceIdx={};PRICES.items.forEach(x=>{(priceIdx[x.mk]=priceIdx[x.mk]||{})[x.store]=x});
const offersFor=m=>priceIdx[mkey(m)]||{};
const bestOffer=m=>{const o=Object.values(offersFor(m)).filter(x=>x.price&&x.stock!=="out"&&x.cur===CUR());return o.sort((a,b)=>a.price-b.price)[0]||null};
const fmtCur=(n,cur)=>{try{return new Intl.NumberFormat(LANG==="fr"?"fr-CA":"en-CA",{style:"currency",currency:cur||CUR(),maximumFractionDigits:2,minimumFractionDigits:0}).format(n)}catch(e){return "$"+n}};
Object.assign(FR,{"In stock":"En stock","Out of stock":"Rupture de stock","Prices checked {d}":"Prix vérifiés le {d}","from":"à partir de"});
