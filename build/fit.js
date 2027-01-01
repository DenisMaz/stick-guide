/* ---------- Fit test (staff): customer basics + questionnaire -> Fit card + Trio matches ----------
   EDIT THE QUESTIONS IN FITQ AND THE LOGIC IN fitCompute(). Everything else is screens.
   Draft questions and player-style logic, to be corrected by Denis. */
const FITQ=[
 {k:"level",q:"What level do they play?",o:[["rec","House league or rec"],["comp","Competitive (A, AA, AAA)"],["high","Junior, college or higher"],["adult","Adult rec or beer league"]]},
 {k:"ice",q:"How often are they on the ice (or the floor)?",o:[["1","Once a week or less"],["2","2 or 3 times a week"],["4","4 times a week or more"]]},
 {k:"zone",q:"Where do most of their shots come from?",o:[["tight","In tight, around the net"],["slot","The slot, off the rush"],["point","The point or the blue line"],["all","All over"]]},
 {k:"shot",q:"Which shot do they use the most?",o:[["snap","Quick wristers and snapshots"],["wrist","Hard wristers from distance"],["slap","Slapshots and one-timers"],["mix","A bit of everything"]]},
 {k:"hands",q:"When they shoot, how far apart are their hands?",o:[["close","Close together, bottom hand high"],["mid","Medium"],["wide","Wide apart, bottom hand low"]]},
 {k:"bend",q:"On a hard wrister, does their stick bend?",o:[["lot","Yes, a lot. It feels whippy"],["some","A bit, it feels right"],["none","Barely. It feels like a board"],["dk","Not sure"]]},
 {k:"style",q:"What are they known for?",o:[["dangle","Dangles and toe drags"],["pass","Passing and setting up plays"],["shoot","Shooting and scoring"],["def","Defending and clearing the puck"]]},
 {k:"stance",q:"How do they skate with the puck?",o:[["low","Low, knees deeply bent"],["mid","Normal"],["up","Fairly upright"]]},
 {k:"contact",q:"With the puck in their stance, which part of the blade touches the ice?",o:[["heel","The heel (toe is up)"],["flat","The whole blade, flat"],["toe","The toe (heel is up)"],["dk","Not sure"]]},
 {k:"reach",q:"In skates, where does their current stick reach?",o:[["below","Below the chin"],["chin","The chin"],["nose","The nose"],["above","Above the nose"],["dk","Not sure"]]},
 {k:"lift",q:"What do they want from the blade?",o:[["lift","Lift the puck easily (more open)"],["control","Control and backhands (more closed)"],["dk","Not sure, the most common one"]]},
 {k:"grip",q:"Grip or smooth shaft?",o:[["grip","Grip (tacky)"],["clear","Smooth (no grip)"],["dk","No preference"]]},
 {k:"prio",q:"What matters most in the next stick?",o:[["light","Lightest and quickest feel"],["dur","Lasts longer"],["value","Best value for the money"],["bal","A good balance"]]},
 {k:"dislike",q:"What bugged them about their last stick?",o:[["stiff","Too stiff"],["whippy","Too whippy"],["long","Too long or short"],["broke","Broke too fast"],["none","Nothing really"]]},
 {k:"bud",q:"Budget for the next stick?",o:[["0-150","Under $150"],["150-250","$150 to $250"],["250-350","$250 to $350"],["350-9999","$350 and up"]]}
];
const FKN=k=>KN[k]||k, FCAT=c=>CATN[c]||c;
const fHtIn=s=>{const m=String(s||"").match(/(\d)'\s*(\d{1,2})/);return m?(+m[1])*12+(+m[2]):null};
const fSize=wt=>{const w=+wt;if(!(w>20&&w<400))return null;const b=w/2;return {cat:b<=32?"Y":b<=52?"J":b<=66?"I":"S"}};
function fitCompute(c,a){const wt=+c.wt||0,pos=c.pos||"",kid=c.age==="kid";const r={why:[]};
 /* player style */
 r.style=a.style==="def"?(a.zone==="point"||a.shot==="slap"?"Stay-at-home D":"Two-way D"):pos==="D"&&(a.zone==="point"||a.shot==="slap")?"Offensive D":a.style==="dangle"?"Dangler":a.style==="pass"?"Playmaker":(a.shot==="slap"||a.zone==="point")?"Power shooter":a.zone==="tight"||a.shot==="snap"?"Sniper":"Two-way player";
 /* kick */
 let k=a.shot==="slap"||a.zone==="point"?"mid":a.shot==="snap"||a.zone==="tight"?"low":"hybrid";
 if(a.hands==="close"&&k==="mid")k="lowmid";if(a.hands==="wide"&&k==="low")k="lowmid";
 if(a.shot==="snap"&&a.zone==="tight"&&a.hands!=="wide")k=kid?"low":"ultra";
 if((kid||wt&&wt<100)&&k==="mid")k="lowmid";
 r.kick=k;r.why.push(`${FKN(k)} kick: ${(KC.find(x=>x[0]===k)||[,,,""])[3]}`);
 /* length */
 const reach=a.style==="dangle"||a.stance==="low"?"chin":a.style==="def"||a.zone==="point"?"nose":"chin";r.reach=reach;
 let cut=0;if(a.reach==="above")cut=reach==="nose"?1:2;else if(a.reach==="nose"&&reach==="chin")cut=1;else if(a.reach==="below"&&reach==="nose")cut=-1;
 r.cut=cut;r.lenTip=cut>0?`about ${cut}" shorter than their current stick`:cut<0?"a bit longer than their current stick (add an extension)":"same length as now";
 /* flex */
 let f=wt?wt/2:null;if(f!=null){if(a.level==="rec"||a.level==="adult")f-=10;else if(a.level==="comp")f-=5;
  if(a.bend==="none"||a.dislike==="stiff")f-=10;if(a.bend==="lot"||a.dislike==="whippy")f+=10;if(kid)f-=5;
  f=f*(1+.03*Math.max(0,cut));f=Math.max(20,Math.min(110,Math.round(f/5)*5))}
 const hi=fHtIn(c.ht),sz=wt?fSize(wt):null;let cat=hi?(hi<52?"Y":hi<60?"J":hi<66?"I":"S"):(sz?sz.cat:"");
 const RNG={Y:[20,35],J:[30,50],I:[45,65],S:[60,110]};
 if(f!=null&&cat){const [lo,up]=RNG[cat];if(f<lo){r.note=`${f} flex isn't made in ${FCAT(cat)}; ${lo} is the softest. A ${FCAT(cat==="S"?"I":cat==="I"?"J":"Y")} stick with an extension is the other option.`;f=lo}else if(f>up)f=up}
 r.flex=f;r.cat=cat;
 if(f!=null)r.why.push(`${f} flex, after the cut: ${a.bend==="none"||a.dislike==="stiff"?"softer than their weight suggests, because their stick barely bends":a.bend==="lot"||a.dislike==="whippy"?"a bit stiffer, because their stick feels whippy":"about half their weight, then a little softer"}`);
 /* blade on the ice: lie numbers are rarely printed on sticks now, so no lie number, only a lane check */
 const lo=a.stance==="low"||a.contact==="heel",up=a.stance==="up"||a.contact==="toe";r.blade=lo&&!up?"heel":up&&!lo?"toe":"flat";
 r.why.push(r.blade==="heel"?"Blade: they skate low, so the toe may lift. In the lane, check the blade sits flat in their stance; if only the heel touches, compare the same curve in another brand, or a slightly shorter cut.":r.blade==="toe"?"Blade: they stand tall, so the heel may lift. In the lane, check the blade sits flat in their stance; if only the toe touches, compare the same curve in another brand, or leave it a bit longer.":"Blade: in the lane, check the blade sits flat in their stance with a puck.");
 /* curve: only the families stores actually stock (P28 and P92 are most of the wall; P90TM is third) */
 const cv=a.lift==="lift"||a.style==="dangle"?"P28":"P92";r.cv=cv;
 r.why.push(cv==="P28"?"P28 curve family (CCM P28, Warrior W28, Sherwood PP28, TRUE T28): open toe curve for quick lifts and toe drags. The most stocked curve.":"P92 curve family (CCM P29, Warrior W03, Sherwood PP92, TRUE T92): the all-round mid curve, easy backhands and control. Also worth a try: P90TM.");
 r.grip=a.grip==="clear"?"Smooth":a.grip==="grip"?"Grip":"Either";
 r.bud=a.bud||"";r.lvl=a.level==="high"?"elite":a.level==="comp"?"comp":"rec";r.prio=a.prio;return r}
function fitToB(c,r){const o=blank();o.strict=false;if(r.cat)o.cat=r.cat;if(r.flex)o.flex=`${r.flex-5}-${r.flex+5}`;o.kick=r.kick;
 if(r.cv){const p=parse(r.cv);if(p.cc!=null&&p.cc!==""){o.cc=p.cc;o.cn=p.cn;o.cb=p.cb}}
 if(r.bud)o.bud=r.bud;o.lvl=r.lvl;if(c.pos==="F"||c.pos==="D")o.pos=c.pos;return o}

/* ---------- screens ---------- */
let FT={step:-1,c:{wt:"",ht:"",pos:"",age:""},a:{},r:null};
try{const s=JSON.parse(localStorage.getItem("sfg3fit")||"null");if(s&&s.c)FT=Object.assign(FT,s)}catch(e){}
const fitSave=()=>{try{localStorage.setItem("sfg3fit",JSON.stringify(FT))}catch(e){}};
const fitEl=document.getElementById("fitw");
const fOpt=(name,v,l,on)=>`<button type="button" class="fopt" data-fk="${name}" data-fv="${esc(v)}" aria-pressed="${on}">${esc(l)}</button>`;
const WTS=[];for(let w=40;w<=260;w+=5)WTS.push(w);
const HTS=[];for(let i=42;i<=80;i++)HTS.push(`${Math.floor(i/12)}'${i%12}"`);
function fitBasics(){const c=FT.c;const sel=(id,arr,val,unit,ph)=>`<select class="fld" id="${id}"><option value="">${ph}</option>${arr.map(x=>`<option value="${esc(x)}"${String(x)===String(val)?" selected":""}>${esc(x)}${unit}</option>`).join("")}</select>`;
 return `<h2 class="t">Fit test</h2><p class="note" style="margin-top:-4px">Ask the customer ${FITQ.length} quick questions. You get their player style, flex, kick, curve and length, plus the Trio sticks that fit.</p>
 <label class="flab" for="fwt">Weight</label>${sel("fwt",WTS,c.wt," lb","Pick a weight")}
 <label class="flab" for="fht">Height</label>${sel("fht",HTS,c.ht,"","Pick a height (optional)")}
 <div class="flab">Position</div><div class="fopts frow">${[["F","Forward"],["D","Defence"],["","Not sure"]].map(([v,l])=>fOpt("pos",v,l,c.pos===v)).join("")}</div>
 <div class="flab">Age</div><div class="fopts frow">${[["kid","Under 13"],["teen","13 to 17"],["adult","Adult"]].map(([v,l])=>fOpt("age",v,l,c.age===v)).join("")}</div>
 <div class="acts" style="margin-top:18px"><button class="btn red" type="button" id="fstart">Start the questions</button></div>
 ${FT.r?`<div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="flast">See the last Fit card</button></div>`:""}${fitLogHtml()}`}
function fitQuestion(){const q=FITQ[FT.step],n=FT.step+1;
 return `<div class="fdots" style="grid-template-columns:repeat(${FITQ.length},1fr)" aria-label="Question ${n} of ${FITQ.length}">${FITQ.map((_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</div>
 <p class="note" style="margin:8px 0 0">Fit test · ${n}/${FITQ.length}</p><h2 class="t" style="margin-top:4px">${esc(q.q)}</h2>
 <div class="fopts">${q.o.map(([v,l])=>fOpt("q",v,l,FT.a[q.k]===v)).join("")}</div>
 <div class="acts" style="margin-top:14px"><button class="btn ghost" type="button" id="fback">Back</button><button class="btn ghost" type="button" id="fskip">Skip</button></div>`}
function fitMatches(){const keep=[B,live,P];B=fitToB(FT.c,FT.r);live={};P=B;let res;try{res=results()}finally{[B,live,P]=keep}return (res.exact.length>=3?res.exact:res.all).slice(0,5)}
function fitResult(){const r=FT.r;const L=fitMatches();const kc=KCOL[r.kick]||"#000";
 return `<h2 class="t">Fit card</h2><p class="note" style="margin-top:-4px">Plays like a</p><div class="fstyle">${esc(r.style)}</div>
 <div class="fgrid"><div><b>${r.flex||"–"}</b><span>Flex</span></div><div><b style="color:${kc}">${esc(FKN(r.kick))}</b><span>Kick</span></div><div><b>${esc(r.cv)}</b><span>Curve</span></div><div><b>${r.blade==="flat"?"Flat":r.blade==="heel"?"Toe up?":"Heel up?"}</b><span>Blade check</span></div><div><b>${r.reach==="nose"?"Nose":"Chin"}</b><span>Length in skates</span></div><div><b>${r.cat?CATS[r.cat]:"–"}</b><span>Size</span></div></div>
 <h3 class="t" style="margin-top:16px">Why</h3><ul class="fwhy">${r.why.map(x=>`<li>${esc(x)}</li>`).join("")}${r.note?`<li>${esc(r.note)}</li>`:""}<li>Length: top of the stick at the ${r.reach==="nose"?"nose":"chin"} in skates, ${esc(r.lenTip)}.</li>${r.grip!=="Either"?`<li>Shaft: ${r.grip==="Grip"?"grip":"smooth (no grip)"}.</li>`:""}</ul>
 <h3 class="t" style="margin-top:16px">Trio sticks that fit</h3><div id="fitlist">${L.length?L.map(x=>rowCard(x,true)).join(""):`<p class="note">No stick matches all of it. Open it in Find to loosen the filters.</p>`}</div>
 <div class="acts" style="margin-top:14px"><button class="btn red" type="button" id="ffind">Open in Find</button></div>
 ${fitBuyHtml(L)}
 <div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="fredo">Redo the questions</button><button class="btn ghost" type="button" id="fnew">New customer</button></div>
 <p class="note" style="margin-top:12px">Check the exact hand, flex and curve in the POS before promising.</p>`}
/* ---------- what they bought: saved locally (sfg3fitlog) and sent with the GitHub logs ---------- */
let FL=[];try{FL=JSON.parse(localStorage.getItem("sfg3fitlog")||"[]")}catch(e){}
const flSave=()=>{try{localStorage.setItem("sfg3fitlog",JSON.stringify(FL.slice(-500)))}catch(e){}};
const mName=m=>`${m.b} ${m.m}`;
function fitBuyHtml(L){const bu=FT.buy;
 if(bu&&!FT.buyEdit)return `<h3 class="t" style="margin-top:20px">What they bought</h3><div class="fbuy"><b>${bu.none?"Didn't buy":esc(bu.stick)}</b>${bu.none?"":`<span>${[bu.flex&&bu.flex+" flex",bu.cv].filter(Boolean).map(esc).join(" · ")}</span>`}<span class="${bu.inTop?"g":"o"}">${bu.none?"":bu.inTop?`Pick #${bu.inTop} of the Fit card`:"Not in the Fit card's picks"}</span></div>
 <div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="fbedit">Change</button></div>`;
 const top=new Set(L.map(x=>x.m.id));const rest=M.filter(m=>!top.has(m.id)).sort((a,b)=>mName(a).localeCompare(mName(b)));
 const opt=m=>`<option value="${m.id}"${bu&&bu.id===m.id?" selected":""}>${esc(mName(m))}</option>`;
 return `<h3 class="t" style="margin-top:20px">What did they buy?</h3><p class="note" style="margin-top:-4px">Saves the result beside the Fit card, so we can compare what it picked with what sold.</p>
 <label class="flab" for="fbs">Stick</label><select class="fld" id="fbs"><option value="">Pick the stick</option><option value="none">They didn't buy</option><optgroup label="Fit card picks">${L.map(x=>opt(x.m)).join("")}</optgroup><optgroup label="All sticks">${rest.map(opt).join("")}</optgroup><option value="other">Other (not listed)</option></select>
 <div id="fbx">${fitBuyExtra(bu&&bu.id)}</div>
 <div class="acts" style="margin-top:12px"><button class="btn" type="button" id="fbsave">Save what they bought</button></div>`}
function fitBuyExtra(id){if(!id||id==="none")return "";const m=M.find(x=>x.id===id);const cat=FT.r&&FT.r.cat;
 const fx=m?[...new Set((cat&&m.fx&&m.fx[cat])||Object.values(m.fx||{}).flat())].sort((a,b)=>a-b):[];const fxs=fx.length?fx:[20,25,30,35,40,45,50,55,60,65,70,75,77,80,85,87,90,95,100,102,110];
 const cvs=m&&m.cv&&m.cv.length?m.cv:["P28","P92","P29","P90TM","P88","W28","W03","PP28","PP92","T28","T92"];const bu=FT.buy||{};
 return `${id==="other"?`<label class="flab" for="fbo">Which stick</label><input class="fld" id="fbo" type="text" placeholder="Brand and model" value="${esc(bu.other||"")}">`:""}
 <div class="fbrow"><div><label class="flab" for="fbf">Flex</label><select class="fld" id="fbf"><option value="">–</option>${fxs.map(f=>`<option${String(bu.flex)===String(f)?" selected":""}>${f}</option>`).join("")}</select></div>
 <div><label class="flab" for="fbc">Curve</label><select class="fld" id="fbc"><option value="">–</option>${cvs.map(c=>`<option${bu.cv===c?" selected":""}>${esc(c)}</option>`).join("")}</select></div></div>`}
function fitBuySave(){const id=document.getElementById("fbs").value;if(!id){toast("Pick the stick, or “They didn't buy”.");return}
 const L=fitMatches(),r=FT.r,g=x=>{const e=document.getElementById(x);return e?e.value:""};
 const m=M.find(x=>x.id===id),other=g("fbo").trim();if(id==="other"&&!other){toast("Type the brand and model.");return}
 const idx=m?L.findIndex(x=>x.m.id===id):-1,flex=+g("fbf")||null,cv=g("fbc")||null;
 const grp=c=>{const i=CEQ.findIndex(q=>q.includes(c));return i<0?c:i};
 FT.buy={id,none:id==="none",stick:m?mName(m):id==="other"?other:"",other,flex,cv,inTop:idx>=0?idx+1:0};FT.buyEdit=false;
 const rec={ts:new Date().toISOString(),customer:FT.c,answers:FT.a,fit:{style:r.style,flex:r.flex,kick:r.kick,curve:r.cv,size:r.cat,blade:r.blade,length:r.reach},picks:L.map(x=>mName(x.m)),
  bought:FT.buy.none?null:{stick:FT.buy.stick,flex,curve:cv,kick:m?m.k:null,price:m?priceOf(m):null,pick:FT.buy.inTop||null},
  match:FT.buy.none?null:{kick:m?m.k===r.kick:null,curve:cv?grp(cv)===grp(r.cv):null,flexDiff:flex&&r.flex?flex-r.flex:null}};
 if(FT.logAt!=null&&FL[FT.logAt]&&FL[FT.logAt].fitId===FT.fitId)FL[FT.logAt]=Object.assign(rec,{fitId:FT.fitId});else{rec.fitId=FT.fitId;FL.push(rec);FT.logAt=FL.length-1}
 flSave();fitSave();logEvt(Object.assign({type:"fit"},rec));toast("Saved.");renderFit()}
function fitLogHtml(){if(!FL.length)return "";const b=FL.filter(x=>x.bought),n=b.length;const pc=(f,k)=>{const h=k?b.filter(x=>x.match[k]!=null):b;return h.length?Math.round(100*h.filter(f).length/h.length)+"%":"–"};
 const fd=b.map(x=>x.match&&x.match.flexDiff).filter(x=>x!=null);const avg=fd.length?(fd.reduce((a,c)=>a+c,0)/fd.length).toFixed(0):"–";
 return `<h3 class="t" style="margin-top:22px">Fit results so far</h3><div class="fgrid"><div><b>${FL.length}</b><span>Fit tests</span></div><div><b>${pc(x=>x.bought.pick)}</b><span>Bought a pick</span></div><div><b>${pc(x=>x.match.kick,"kick")}</b><span>Same kick</span></div><div><b>${pc(x=>x.match.curve,"curve")}</b><span>Same curve</span></div><div><b>${avg==="–"?avg:(avg>0?"+":"")+avg}</b><span>Flex vs Fit</span></div><div><b>${FL.length-n}</b><span>Didn't buy</span></div></div>
 <div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="flshare">Share results</button></div>`}
function renderFit(){fitEl.innerHTML=FT.step<0?fitBasics():FT.step>=FITQ.length&&FT.r?fitResult():(FT.step=Math.min(FT.step,FITQ.length-1),fitQuestion())}
function fitNext(){FT.step++;if(FT.step>=FITQ.length){FT.step=FITQ.length;FT.r=fitCompute(FT.c,FT.a);FT.fitId=Date.now();FT.buy=null;FT.buyEdit=false;FT.logAt=null}fitSave();renderFit();scrollTo(0,0)}
fitEl.addEventListener("change",e=>{if(e.target.id==="fbs"){document.getElementById("fbx").innerHTML=fitBuyExtra(e.target.value);return}if(e.target.id==="fwt")FT.c.wt=e.target.value;if(e.target.id==="fht")FT.c.ht=e.target.value;fitSave()});
fitEl.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.fk==="pos"||b.dataset.fk==="age"){FT.c[b.dataset.fk]=b.dataset.fv;fitSave();renderFit();return}
 if(b.dataset.fk==="q"){FT.a[FITQ[FT.step].k]=b.dataset.fv;fitEl.querySelectorAll("[data-fk=q]").forEach(x=>x.setAttribute("aria-pressed",x===b));setTimeout(fitNext,120);return}
 if(b.id==="fstart"){if(!FT.c.wt){toast("Pick their weight first.");return}FT.step=0;FT.a={};FT.r=null;fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="fbsave"){fitBuySave();return}
 if(b.id==="fbedit"){FT.buyEdit=true;renderFit();return}
 if(b.id==="flshare"){const txt=JSON.stringify(FL,null,1);(navigator.share?navigator.share({title:"Stick Finder fit results",text:txt}):navigator.clipboard.writeText(txt).then(()=>toast("Copied."))).catch(()=>{});return}
 if(b.id==="flast"){FT.step=FITQ.length;renderFit();return}
 if(b.id==="fskip"){fitNext();return}
 if(b.id==="fback"){FT.step--;fitSave();renderFit();return}
 if(b.id==="fredo"){FT.step=0;FT.a={};FT.r=null;fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="fnew"){FT={step:-1,c:{wt:"",ht:"",pos:"",age:""},a:{},r:null};fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="ffind"){B=fitToB(FT.c,FT.r);if(FT.c.wt){B.wt=String(FT.c.wt);if(FT.r.cut>0)B.cut=String(FT.r.cut)}live={};shown=10;save();logH("");renderAll();show("find");return}
});
renderFit();
window.__fit={FITQ,fitCompute,fitToB};
