/* ---------- Fit test (staff): customer basics + questionnaire -> Fit card + Trio matches ----------
   EDIT THE QUESTIONS IN FITQ AND THE LOGIC IN fitCompute(). Everything else is screens.
   Draft questions and player-style logic, to be corrected by Denis. */
/* Modelled on a golf fitting interview: current equipment, typical miss, goal. Every question must change the result (fittest.py checks). */
const FITQ=[
 {k:"goal",q:"What should the next stick do better?",o:[["quick","Get shots off quicker"],["power","Shoot harder"],["lift","Lift the puck more easily"],["control","Handle the puck and use the backhand"],["same","Nothing, they like their stick"]]},
 {k:"curflex",q:"What flex is their current stick?",g:1,o:[...[20,30,40,45,50,55,60,65,70,75,77,80,85,87,90,95,100,105].map(f=>[String(f),String(f)]),["dk","Not sure"]]},
 {k:"bend",q:"On a hard wrister, how does that stick feel?",o:[["lot","Whippy, it bends too much"],["some","Right"],["none","Like a board, it barely bends"],["dk","Not sure"]]},
 {k:"curcv",q:"What curve do they use now?",o:[["P92","P92 type (P29, W03, PP92, T92)"],["P28","P28 type (W28, PP28, T28)"],["P90TM","P90TM type (W9T, T90T)"],["P88","P88 type (W88, PP88, T88)"],["dk","Not sure or something else"]]},
 {k:"miss",q:"When a shot goes wrong, what usually happens?",o:[["high","It goes too high"],["low","It stays too low"],["weak","It comes off weak or slow"],["none","No clear pattern"]]},
 {k:"shot",q:"Which shot do they use the most?",o:[["snap","Quick wristers and snapshots"],["wrist","Hard wristers from distance"],["slap","Slapshots and one-timers"],["mix","A bit of everything"]]},
 {k:"zone",q:"Where do most of their shots come from?",o:[["tight","In tight, around the net"],["slot","The slot, off the rush"],["point","The point or the blue line"],["all","All over"]]},
 {k:"hands",q:"When they shoot, how far apart are their hands?",o:[["close","Close together, bottom hand high"],["mid","Medium"],["wide","Wide apart, bottom hand low"]]},
 {k:"reach",q:"On skates, where does their current stick reach?",o:[["below","Below the chin"],["chin","The chin"],["nose","The nose"],["above","Above the nose"],["dk","Not sure"]]},
 {k:"contact",q:"In their stance, how does the blade sit?",o:[["flat","Flat"],["heel","On the heel (toe is up)"],["toe","On the toe (heel is up)"],["dk","Not sure"]]},
 {k:"level",q:"What level do they play?",o:[["rec","House league or rec"],["comp","Competitive (A, AA, AAA)"],["high","Junior, college or higher"],["adult","Adult rec or beer league"]]},
 {k:"bud",q:"Budget for the next stick?",o:[["0-150","Under $150"],["150-250","$150 to $250"],["250-350","$250 to $350"],["350-9999","$350 and up"],["any","Any budget"]]}
];
const FKN=k=>KN[k]||k, FCAT=c=>CATN[c]||c;
const fHtIn=s=>{const m=String(s||"").match(/(\d)'\s*(\d{1,2})/);return m?(+m[1])*12+(+m[2]):null};
const fSize=wt=>{const w=+wt;if(!(w>20&&w<400))return null;const b=w/2;return {cat:b<=32?"Y":b<=52?"J":b<=66?"I":"S"}};
function fitCompute(c,a){const wt=+c.wt||0,pos=c.pos||"",kid=c.age==="kid";const r={why:[]};
 /* player type: a plain description of how they shoot */
 const point=a.zone==="point"||a.shot==="slap";
 r.style=point?"Point shooter":a.zone==="tight"?"Net-front finisher":a.shot==="snap"?"Quick-release shooter":a.goal==="control"?"Puck handler":a.shot==="wrist"?"Distance shooter":"All-round player";
 /* kick: shot, place and hands first, then the goal moves it one step */
 let k=point?"mid":a.shot==="snap"||a.zone==="tight"?"low":"hybrid";
 if(a.hands==="close"&&k==="mid")k="lowmid";if(a.hands==="wide"&&k==="low")k="lowmid";
 if(a.shot==="snap"&&a.zone==="tight"&&a.hands!=="wide")k=kid?"low":"ultra";
 if(a.goal==="quick")k={mid:"lowmid",hybrid:"low",lowmid:"low"}[k]||k;
 if(a.goal==="power")k={ultra:"low",low:"lowmid",lowmid:"mid",hybrid:"mid"}[k]||k;
 if((kid||wt&&wt<100)&&k==="mid")k="lowmid";
 r.kick=k;r.why.push(`${FKN(k)} kick: ${(KC.find(x=>x[0]===k)||[,,,""])[3]}`);
 /* length */
 const reach=a.goal!=="control"&&(pos==="D"||point)?"nose":"chin";r.reach=reach;
 let cut=0;if(a.reach==="above")cut=reach==="nose"?1:2;else if(a.reach==="nose"&&reach==="chin")cut=1;else if(a.reach==="below"||a.reach==="chin"&&reach==="nose")cut=-1;
 r.cut=cut;r.lenTip=cut>0?`about ${cut}" shorter than their current stick`:cut<0?"a bit longer than their current stick":a.reach&&a.reach!=="dk"?"same length as now":"measure it before cutting";
 /* flex: start from the stick they know, and use body weight when they don't know its flex */
 const cur=+a.curflex||null,step=a.bend==="none"?-10:a.bend==="lot"?10:a.miss==="weak"&&a.bend!=="some"?-5:0;
 let byW=wt?wt/2-(a.level==="comp"?5:a.level==="high"?0:10)-(kid?5:0)+(a.shot==="slap"?5:0):null,f=cur?cur+step:byW!=null?byW+step:null;
 if(cur&&byW!=null&&a.bend!=="some"&&!step)f=(cur+byW)/2;
 if(f!=null)f=Math.max(20,Math.min(110,Math.round(f/5)*5));
 const hi=fHtIn(c.ht),sz=wt?fSize(wt):null;let cat=c.size?c.size:hi?(hi<52?"Y":hi<60?"J":hi<66?"I":"S"):(sz?sz.cat:"");
 const RNG={Y:[20,35],J:[30,50],I:[45,65],S:[65,105]},notes=[];
 if(f!=null&&cat){const [lo,up]=RNG[cat];if(f<lo){if(cat!=="Y")notes.push(`${f} flex isn't made in ${FCAT(cat)}; ${lo} is the softest. ${cat==="S"?"An":"A"} ${FCAT(cat==="S"?"I":cat==="I"?"J":"Y")} stick with an extension is the other option.`);f=lo}else if(f>up){if(cat!=="S")notes.push(`${FCAT(cat)} sticks stop at about ${up} flex. Their answers point to ${f}, so this will feel softer.`);f=up}}
 if(cur&&byW!=null&&Math.abs(cur-byW)>15)notes.push(`Their current flex is far from the usual ${Math.max(20,Math.round(byW/5)*5)} for their weight and level. Try one closer to it in the lane.`);
 r.note=notes.join(" ");r.flex=f;r.cat=cat;
 const feel=a.bend==="none"?"softer, because their stick barely bends":a.bend==="lot"?"stiffer, because their stick bends too much":step?"a bit softer, because shots come off weak":"";
 if(f!=null)r.why.push(`${f} flex: ${cur?(feel?`${feel} (now ${cur})`:a.bend==="some"?`close to the ${cur} that feels right to them`:`between their current ${cur} and the usual flex for their weight`):`based on half their weight and their level${a.shot==="slap"?", a bit stiffer for slapshots":""}${feel?`, then ${feel}`:""}`}.${cut>0?" Cutting makes it stiffer, so check the flex at the cut line.":""}`);
 /* blade on the ice: lie numbers are rarely printed on sticks now, so no lie number, only a lane check */
 r.blade=a.contact==="heel"||a.contact==="toe"?a.contact:"flat";
 r.why.push(r.blade==="heel"?"Blade: the toe lifts on their current stick. In the lane, compare the same curve in another brand, or a slightly shorter cut.":r.blade==="toe"?"Blade: the heel lifts on their current stick. In the lane, compare the same curve in another brand, or leave it a bit longer.":"Blade: in the lane, check the blade sits flat in their stance with a puck.");
 /* curve: keep what they know unless the goal or the miss gives a reason to change; only families stores stock */
 const own=["P28","P92","P90TM"].includes(a.curcv)?a.curcv:"P92";
 const cv=a.miss==="high"||a.goal==="control"?(own==="P28"?"P92":own):a.goal==="lift"||a.miss==="low"?"P28":own;r.cv=cv;
 const cwhy=a.miss==="high"&&own==="P28"?"less open than their P28, so shots stay lower":a.goal==="control"&&own==="P28"?"less toe curve than their P28, for backhands and handling":cv==="P28"&&own!=="P28"?"more open, so the puck lifts more easily":a.curcv===cv?"the curve they already use":a.curcv==="P88"?"easier to find than their P88":"the usual starting point";
 r.why.push(`${cv} curve: ${cwhy}. ${{P28:"Same as W28, PP28 and T28.",P92:"Same as P29, W03, PP92 and T92.",P90TM:"Same as W9T and T90T."}[cv]}`);
 r.now={flex:cur,cv:a.curcv&&a.curcv!=="dk"?a.curcv:null};
 r.bud=a.bud==="any"?"":a.bud||"";r.lvl=a.level==="high"?"elite":a.level==="comp"?"comp":"rec";return r}
function fitToB(c,r){const o=blank();o.strict=false;if(r.cat)o.cat=r.cat;if(r.flex)o.flex=`${r.flex-5}-${r.flex+5}`;o.kick=r.kick;
 if(r.cv){const p=parse(r.cv);if(p.cc!=null&&p.cc!==""){o.cc=p.cc;o.cn=p.cn;o.cb=p.cb}}
 if(r.bud)o.bud=r.bud;o.lvl=r.lvl;if(c.pos==="F"||c.pos==="D")o.pos=c.pos;return o}

/* ---------- screens ---------- */
let FT={step:-1,c:{wt:"",ht:"",pos:"",age:"",size:""},a:{},r:null};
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
 <label class="flab" for="fsz">Stick size</label><select class="fld" id="fsz"><option value="">Suggest from height and weight</option>${["Y","J","I","S"].map(k=>`<option value="${k}"${c.size===k?" selected":""}>${FCAT(k)}</option>`).join("")}</select>
 <div class="acts" style="margin-top:18px"><button class="btn red" type="button" id="fstart">Start the questions</button></div>
 ${FT.r?`<div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="flast">See the last Fit card</button></div>`:""}${fitLogHtml()}`}
function fitQuestion(){const q=FITQ[FT.step],n=FT.step+1;
 return `<div class="fdots" style="grid-template-columns:repeat(${FITQ.length},1fr)" aria-label="Question ${n} of ${FITQ.length}">${FITQ.map((_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</div>
 <p class="note" style="margin:8px 0 0">Fit test · ${n}/${FITQ.length}</p><h2 class="t" style="margin-top:4px">${esc(q.q)}</h2>
 <div class="fopts${q.g?" f4":""}">${q.o.map(([v,l])=>fOpt("q",v,l,FT.a[q.k]===v)).join("")}</div>
 <div class="acts" style="margin-top:14px"><button class="btn ghost" type="button" id="fback">Back</button><button class="btn ghost" type="button" id="fskip">Skip</button></div>`}
function fitRaw(){const keep=[B,live,P];B=fitToB(FT.c,fitFinal());live={};P=B;let res;try{res=results()}finally{[B,live,P]=keep}return [...res.exact,...res.all.filter(x=>!res.exact.some(y=>y.m===x.m))]}
/* ranked best first; only sticks sold in the chosen size */
function fitMatches(){const cat=FT.r.cat,all=fitRaw(),ok=cat?all.filter(x=>x.m.cats.includes(cat)):all;return ok.slice(0,5)}
const rankCard=(x,i)=>`<div class="frank"><span class="fno" aria-label="Rank ${i+1}">${i+1}</span>${rowCard(x,true)}</div>`;
function fitResult(){const r=FT.r;const L=fitMatches();const kc=KCOL[r.kick]||"#000";
 return `<h2 class="t">Fit card</h2><p class="note" style="margin-top:-4px">Plays like a</p><div class="fstyle">${esc(r.style)}</div>
 <div class="fgrid"><div><b>${r.flex||"–"}</b><span>Flex</span></div><div><b style="color:${kc}">${esc(FKN(r.kick))}</b><span>Kick</span></div><div><b>${esc(r.cv)}</b><span>Curve</span></div><div><b>${r.blade==="flat"?"Flat":r.blade==="heel"?"Toe up?":"Heel up?"}</b><span>Blade check</span></div><div><b>${r.reach==="nose"?"Nose":"Chin"}</b><span>Length in skates</span></div><div><b>${r.cat?CATS[r.cat]:"–"}</b><span>Size</span></div></div>
 ${r.now&&(r.now.flex||r.now.cv)?`<div class="fbuy" style="margin-top:12px"><b>From their current stick</b>${r.now.flex?`<span>Flex: ${r.now.flex} now, ${Math.abs(r.now.flex-r.flex)<=3?"keep it":`try ${r.flex}`}</span>`:""}${r.now.cv?`<span>Curve: ${r.now.cv} now, ${r.now.cv===r.cv?"keep it":`try ${r.cv}`}</span>`:""}</div>`:""}
 <h3 class="t" style="margin-top:16px">Why</h3><ul class="fwhy">${r.why.map(x=>`<li>${esc(x)}</li>`).join("")}${r.note?`<li>${esc(r.note)}</li>`:""}<li>Length: top of the stick at the ${r.reach==="nose"?"nose":"chin"} in skates, ${esc(r.lenTip)}.</li></ul>
 ${laneCard()}
 ${FT.buy&&!FT.buyEdit?"":`<div class="flab">Stick size</div><div class="fopts f4">${["Y","J","I","S"].map(k=>fOpt("size",k,FCAT(k),r.cat===k)).join("")}</div>`}
 <h3 class="t" style="margin-top:20px">Top 5 Trio sticks</h3><div id="fitlist">${L.length?L.map(rankCard).join(""):`<p class="note">No stick matches all of it. Open it in Find to loosen the filters.</p>`}</div>
 <div class="acts" style="margin-top:14px"><button class="btn red" type="button" id="ffind">Open in Find</button></div>
 ${fitBuyHtml(L)}
 <div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="fredo">Redo the questions</button><button class="btn ghost" type="button" id="fnew">New customer</button></div>
 <p class="note" style="margin-top:12px">Check the exact hand, flex and curve in the POS before promising.</p>`}
/* ---------- what they bought: saved locally (sfg3fitlog) and sent with the GitHub logs ---------- */
let FL=[];try{FL=JSON.parse(localStorage.getItem("sfg3fitlog")||"[]")}catch(e){}
const flSave=()=>{try{localStorage.setItem("sfg3fitlog",JSON.stringify(FL.slice(-500)))}catch(e){}};
const mName=m=>`${m.b} ${m.m}`;
function fitBuyHtml(L){const bu=FT.buy;
 if(bu&&!FT.buyEdit)return `<h3 class="t" style="margin-top:20px">What they bought</h3><div class="fbuy"><b>${bu.none?"Didn't buy":esc(bu.stick)}</b>${bu.none?"":`<span>${[bu.flex&&bu.flex+" flex",bu.cv].filter(Boolean).map(esc).join(" · ")}</span>`}<span class="${bu.inTop?"g":"o"}">${bu.none?"":bu.inTop?`Pick #${bu.inTop} of the Fit card`:"Not in the Fit card's top 5"}</span></div>
 <div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="fbedit">Change</button></div>`;
 const top=new Set(L.map(x=>x.m.id));const rest=M.filter(m=>!top.has(m.id)).sort((a,b)=>mName(a).localeCompare(mName(b)));
 const opt=m=>`<option value="${m.id}"${bu&&bu.id===m.id?" selected":""}>${esc(mName(m))}</option>`;
 return `<h3 class="t" style="margin-top:20px">What did they buy?</h3><p class="note" style="margin-top:-4px">Saves the result beside the Fit card, so we can compare what it picked with what sold.</p>
 <label class="flab" for="fbs">Stick</label><select class="fld" id="fbs"><option value="">Pick the stick</option><option value="none">They didn't buy</option><optgroup label="Fit card picks">${L.map(x=>opt(x.m)).join("")}</optgroup><optgroup label="All sticks">${rest.map(opt).join("")}</optgroup><option value="other">Other (not listed)</option></select>
 <div id="fbx">${fitBuyExtra(bu&&bu.id)}</div>
 <label class="flab" for="fbr">Reference for the 30-day follow-up</label><input class="fld" id="fbr" type="text" maxlength="40" autocomplete="off" placeholder="Receipt number or initials" value="${esc((fRec()||{}).ref||"")}"><p class="note" style="margin:4px 0 0">Stays on this phone. It isn't sent with the logs.</p>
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
 const old=fRec()||{};const now=new Date().toISOString();
 const x=fitRecord({picks:L.map(q=>mName(q.m)),ref:g("fbr").trim()||undefined,soldAt:old.soldAt||now,mins:old.mins||(FT.t0?Math.max(1,Math.round((Date.now()-FT.t0)/6e4)):null),
  bought:FT.buy.none?null:{stick:FT.buy.stick,flex,curve:cv,kick:m?m.k:null,price:m?priceOf(m):null,pick:FT.buy.inTop||null},
  match:FT.buy.none?null:{kick:m&&m.k!=="unknown"?m.k===r.kick:null,curve:cv?grp(cv)===grp(r.cv):null,flexDiff:flex&&r.flex?flex-r.flex:null}});
 fitSave();fLog(x);toast("Saved.");renderFit()}
/* ---------- Lane test: own stick first, then test sticks, 5 shots each ---------- */
const LKICK=[["ultra","Ultra-low"],["low","Low"],["duo","Dual-zone low"],["lowmid","Low-mid"],["hybrid","Hybrid"],["adaptive","Adaptive"],["mid","Mid"]];
const LCV=["P28","P92","P29","P90TM","P88","W28","W03","PP28","PP92","T28","T92"];
const lRow=(own,o)=>Object.assign({own,id:"",name:"",flex:"",cv:"",kick:"",feel:"",hits:"",shots:["","","","",""]},o||{});
const lStat=x=>{const v=x.shots.map(Number).filter(n=>n>0);return {n:v.length,avg:v.length?v.reduce((a,b)=>a+b,0)/v.length:null}};
const lName=(x,i)=>x.own?(x.name||"Their own stick"):(x.name||`Test stick ${i}`);
const laneRows=()=>(FT.lane&&FT.lane.rows)||[];
/* Two sticks within 2 km/h, 1 target hit or 0 feel points are treated as equal. */
function laneLead(rows){const full=rows.map((x,i)=>({x,i,s:lStat(x)})).filter(r=>r.s.n>=3);if(full.length<2)return null;
 const lead=(f,gap)=>{const v=full.filter(r=>f(r)!=null).sort((a,b)=>f(b)-f(a));return v.length===full.length&&f(v[0])-f(v[1])>=gap?v[0].i:null};
 return {speed:lead(r=>r.s.avg,2),hits:lead(r=>r.x.hits===""?null:+r.x.hits,2),feel:lead(r=>r.x.feel===""?null:+r.x.feel,1)}}
function laneVerdict(rows){const l=laneLead(rows);if(!l)return "Enter at least 3 shots on two sticks to compare them.";
 const nm=i=>lName(rows[i],i),t=[["speed","Fastest"],["hits","Most accurate"],["feel","Best feel"]].filter(([k])=>l[k]!=null).map(([k,w])=>`${w}: ${nm(l[k])}`);
 return t.length?`${t.join(" · ")}.${t.length<3?" The rest is too close to call.":""}`:"Too close to call. Go with the one they liked best."}
const laneStatTxt=(x,rows)=>{const s=lStat(x),o=rows[0],b=o&&o.own&&x!==o?lStat(o):null;if(!s.n)return "No shots yet";
 return `Average ${s.avg.toFixed(1)} km/h (${s.n} shot${s.n>1?"s":""})${b&&b.n>=3&&s.n>=3?` · ${s.avg-b.avg>=0?"+":""}${(s.avg-b.avg).toFixed(1)} vs their own`:""}`};
function laneRowHtml(x,i,rows){const m=M.find(q=>q.id===x.id),sel=(f,v,opts,ph)=>`<select class="fld" data-lr="${i}" data-lf="${f}" aria-label="${ph}, ${esc(lName(x,i))}"><option value="">${ph}</option>${opts.map(o=>{const [a,b]=Array.isArray(o)?o:[o,o];return `<option value="${esc(a)}"${String(a)===String(v)?" selected":""}>${esc(b)}</option>`}).join("")}</select>`;
 const cat=FT.r&&FT.r.cat,fx=m?[...new Set((cat&&m.fx&&m.fx[cat])||Object.values(m.fx||{}).flat())].sort((a,b)=>a-b):[];const fxs=fx.length?fx:[20,25,30,35,40,45,50,55,60,65,70,75,77,80,85,87,90,95,100,102,110];
 const cvs=m&&m.cv&&m.cv.length?m.cv:LCV;const top=FT.r?fitMatches().map(q=>q.m):[];const rest=M.filter(q=>!top.includes(q)).sort((a,b)=>mName(a).localeCompare(mName(b)));const op=q=>`<option value="${q.id}"${q.id===x.id?" selected":""}>${esc(mName(q))}</option>`;
 return `<div class="lrow"><div class="lhd"><b>${x.own?"1. Their own stick":`${i+1}. Test stick ${i}`}</b>${x.own?"":`<button type="button" class="lx" data-ldel="${i}">Remove</button>`}</div>
 ${x.own?`<input class="fld" type="text" data-lr="${i}" data-lf="name" value="${esc(x.name)}" placeholder="Brand and model (optional)" aria-label="Their own stick, brand and model">`:`<select class="fld" data-lr="${i}" data-lf="id" aria-label="Test stick ${i} model"><option value="">Pick the demo stick</option><optgroup label="Fit card picks">${top.map(op).join("")}</optgroup><optgroup label="All sticks">${rest.map(op).join("")}</optgroup></select>`}
 <div class="l3">${sel("flex",x.flex,fxs,"Flex")}${sel("cv",x.cv,cvs,"Curve")}${x.own||!m||m.k==="unknown"?sel("kick",x.kick,LKICK,"Kick"):`<span class="lk">${esc(FKN(m.k))} kick</span>`}</div>
 <div class="flab">Shot speed (km/h)</div><div class="l5">${x.shots.map((s,j)=>`<input class="fld" type="number" inputmode="decimal" min="1" max="200" data-lr="${i}" data-ls="${j}" value="${esc(s)}" aria-label="${esc(lName(x,i))}, shot ${j+1}">`).join("")}</div>
 <div class="l2"><div><div class="flab">Target hits</div>${sel("hits",x.hits,[0,1,2,3,4,5],"–")}</div><div><div class="flab">Feel</div>${sel("feel",x.feel,[[5,"5 Love it"],[4,"4 Good"],[3,"3 OK"],[2,"2 Not great"],[1,"1 No"]],"–")}</div></div>
 <p class="note lst" id="lst${i}">${laneStatTxt(x,rows)}</p></div>`}
function laneHtml(){const rows=laneRows(),r=FT.r,w=FT.lane.win;
 return `<h2 class="t">Lane test</h2><p class="note" style="margin-top:-4px">5 shots per stick. Ask how it feels before you tell them the speed.</p>
 <ol class="lplan"><li>Their own stick first.</li><li>Two flexes near ${r.flex||"the Fit flex"}, same kick and curve.</li><li>Two kicks at the better flex, starting with ${esc(FKN(r.kick).toLowerCase())}.</li><li>Shoot the winner and their own stick once more.</li></ol>
 <p class="note">Change one thing at a time. Test at the length they'll play, because cutting makes a stick stiffer.</p>
 ${rows.map((x,i)=>laneRowHtml(x,i,rows)).join("")}
 <div class="acts" style="margin-top:10px"><button class="btn ghost" type="button" id="ladd">Add a test stick</button></div>
 <div class="fbuy" style="margin-top:14px"><b>Result</b><span id="lverd">${esc(laneVerdict(rows))}</span></div>
 <label class="flab" for="lwin">Which stick won?</label><select class="fld" id="lwin"><option value="">Pick the winner</option>${rows.map((x,i)=>`<option value="${i}"${String(w)===String(i)?" selected":""}>${esc(i+1+". "+lName(x,i))}</option>`).join("")}</select>
 <div class="acts" style="margin-top:12px"><button class="btn red" type="button" id="ldone">Save and show the Fit card</button></div>
 <div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="lback">Back without a winner</button></div>`}
/* The winner's specs replace the questionnaire's for the stick matches; the questionnaire result is kept for comparison. */
function laneSpecs(){const l=FT.lane;if(!l||l.win==null||l.win==="")return null;const x=l.rows[l.win];if(!x)return null;const m=M.find(q=>q.id===x.id);const k=m&&m.k!=="unknown"?m.k:x.kick;
 return {name:lName(x,+l.win),own:x.own,flex:+x.flex||null,kick:k||null,cv:x.cv||null}}
const fitFinal=()=>{const s=laneSpecs(),r=FT.r;return s?Object.assign({},r,{flex:s.flex||r.flex,kick:s.kick||r.kick,cv:s.cv||r.cv}):r};
function laneCard(){const s=laneSpecs();if(!s)return `<h3 class="t" style="margin-top:20px">Lane test</h3><p class="note" style="margin-top:-4px">Check the Fit card on the lane, starting with their own stick.</p><div class="acts"><button class="btn red" type="button" id="lgo">${laneRows().some(x=>lStat(x).n)?"Continue the lane test":"Start the lane test"}</button></div>`;
 return `<h3 class="t" style="margin-top:20px">Lane test winner</h3><div class="fbuy"><b>${esc(s.name)}</b><span>${[s.flex&&s.flex+" flex",s.kick&&FKN(s.kick)+" kick",s.cv].filter(Boolean).map(esc).join(" · ")||"No specs entered"}</span><span>${s.own?"Their own stick won, so the picks below match its specs.":"The picks below use these specs."}</span></div><div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="lgo">Edit the lane test</button></div>`}
const laneLog=()=>{const l=FT.lane;if(!l||!l.rows.some(x=>lStat(x).n))return null;const s=laneSpecs();
 return {sticks:l.rows.map((x,i)=>{const t=lStat(x),m=M.find(q=>q.id===x.id);return {stick:lName(x,i),own:x.own,flex:+x.flex||null,curve:x.cv||null,kick:m&&m.k!=="unknown"?m.k:x.kick||null,shots:x.shots.map(Number).filter(n=>n>0),avg:t.avg&&+t.avg.toFixed(1),hits:x.hits===""?null:+x.hits,feel:x.feel===""?null:+x.feel}}),winner:s?{stick:s.name,own:s.own,flex:s.flex,kick:s.kick,curve:s.cv}:null}};

/* ---------- Session record, 30-day follow-up and pilot numbers ---------- */
const fRec=()=>FL.find(x=>x.fitId===FT.fitId);
function fitRecord(extra){let x=fRec();if(!x){x={fitId:FT.fitId};FL.push(x)}const r=FT.r;
 Object.assign(x,{ts:x.ts||new Date().toISOString(),customer:FT.c,answers:FT.a,fit:{style:r.style,flex:r.flex,kick:r.kick,curve:r.cv,size:r.cat,blade:r.blade,length:r.reach},lane:laneLog()},extra||{});flSave();return x}
/* the reference stays on this phone: it is never logged or shared */
const fPublic=x=>{const {ref,...o}=x;return o};
const fLog=x=>logEvt(Object.assign({type:"fit"},fPublic(x)));
const FUD=30,fDue=x=>x.bought&&!x.follow&&Date.now()-Date.parse(x.soldAt||x.ts)>=FUD*864e5;
const FUO=[["right","Happy with it"],["stiff","Too stiff"],["whippy","Too whippy"],["other","Unhappy, other reason"],["none","Couldn't reach them"]];
function followHtml(){const d=FL.filter(fDue);if(!d.length)return "";
 return `<h3 class="t" style="margin-top:22px">30-day follow-ups (${d.length})</h3><p class="note" style="margin-top:-4px">Ask how the stick feels now.</p>${d.slice(0,20).map(x=>`<div class="lrow"><b>${esc(x.ref||"No reference")}</b><span class="note" style="display:block">${esc(x.bought.stick)}${x.bought.flex?` · ${x.bought.flex} flex`:""} · ${new Date(x.soldAt||x.ts).toLocaleDateString("en-CA")}</span><select class="fld" data-fu="${x.fitId}" aria-label="Follow-up for ${esc(x.ref||x.bought.stick)}"><option value="">Their answer</option>${FUO.map(([v,l])=>`<option value="${v}">${l}</option>`).join("")}</select></div>`).join("")}`}
function fitLogHtml(){if(!FL.length)return "";const done=FL.filter(x=>x.bought!==undefined),b=done.filter(x=>x.bought),pc=(a,f)=>a.length?Math.round(100*a.filter(f).length/a.length)+"%":"–";
 const mins=done.map(x=>x.mins).filter(x=>x>0),fu=b.filter(x=>x.follow&&x.follow.answer!=="none"),fd=b.map(x=>x.match&&x.match.flexDiff).filter(x=>x!=null),avg=fd.length?Math.round(fd.reduce((a,c)=>a+c,0)/fd.length):null;
 const k=b.filter(x=>x.match&&x.match.kick!=null),c=b.filter(x=>x.match&&x.match.curve!=null),cell=(v,l)=>`<div><b>${v}</b><span>${l}</span></div>`;
 return `${followHtml()}<h3 class="t" style="margin-top:22px">Pilot results</h3><div class="fgrid">${cell(`${FL.length}/30`,"Fittings")}${cell(FL.filter(x=>x.lane&&x.lane.winner).length,"Lane tests")}${cell(mins.length?Math.round(mins.reduce((a,q)=>a+q,0)/mins.length)+" min":"–","Avg session")}${cell(pc(done,x=>x.bought),"Bought a stick")}${cell(pc(b,x=>x.bought.pick),"Bought a pick")}${cell(pc(fu,x=>x.follow.answer==="right"),"Happy at 30 days")}${cell(pc(k,x=>x.match.kick),"Same kick as Fit")}${cell(pc(c,x=>x.match.curve),"Same curve as Fit")}${cell(avg==null?"–":(avg>0?"+":"")+avg,"Flex vs Fit")}</div>
 <p class="note">${FL.length-done.length?`${FL.length-done.length} without a purchase answer. `:""}Saved on this phone.</p><div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="flshare">Share results</button></div>`}
function renderFit(){fitEl.innerHTML=FT.laneOpen&&FT.r&&FT.step>=FITQ.length?laneHtml():FT.step<0?fitBasics():FT.step>=FITQ.length&&FT.r?fitResult():(FT.step=Math.min(FT.step,FITQ.length-1),fitQuestion())}
function fitNext(){FT.step++;if(FT.step>=FITQ.length){FT.step=FITQ.length;FT.r=fitCompute(FT.c,FT.a);FT.fitId=Date.now();FT.buy=null;FT.buyEdit=false;FT.lane=null;FT.laneOpen=false;fitRecord()}fitSave();renderFit();scrollTo(0,0)}
const laneIn=e=>{const t=e.target,i=t.dataset.lr;if(i==null)return false;const rows=laneRows(),x=rows[i];if(!x)return true;
 if(t.dataset.ls!=null)x.shots[t.dataset.ls]=t.value;else x[t.dataset.lf]=t.value;
 if(t.dataset.lf==="id"){const m=M.find(q=>q.id===x.id);x.name=m?mName(m):"";x.flex="";x.cv="";x.kick="";fitSave();renderFit();return true}
 rows.forEach((q,j)=>{const el=document.getElementById("lst"+j);if(el)el.textContent=laneStatTxt(q,rows)});const v=document.getElementById("lverd");if(v)v.textContent=laneVerdict(rows);fitSave();return true};
fitEl.addEventListener("input",laneIn);
fitEl.addEventListener("change",e=>{if(e.target.dataset.lr!=null){if(e.target.tagName!=="SELECT")laneIn(e);return}
 if(e.target.id==="lwin"){FT.lane.win=e.target.value;fitSave();return}
 if(e.target.dataset.fu){const x=FL.find(q=>String(q.fitId)===e.target.dataset.fu);if(x&&e.target.value){x.follow={ts:new Date().toISOString(),answer:e.target.value};flSave();fLog(x);toast("Follow-up saved.");renderFit()}return}
if(e.target.id==="fbs"){document.getElementById("fbx").innerHTML=fitBuyExtra(e.target.value);return}if(e.target.id==="fwt")FT.c.wt=e.target.value;if(e.target.id==="fsz")FT.c.size=e.target.value;if(e.target.id==="fht")FT.c.ht=e.target.value;fitSave()});
fitEl.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.fk==="size"){FT.c.size=b.dataset.fv;FT.r=fitCompute(FT.c,FT.a);fitRecord();fitSave();renderFit();return}
 if(b.dataset.fk==="pos"||b.dataset.fk==="age"){FT.c[b.dataset.fk]=b.dataset.fv;fitSave();renderFit();return}
 if(b.dataset.fk==="q"){FT.a[FITQ[FT.step].k]=b.dataset.fv;fitEl.querySelectorAll("[data-fk=q]").forEach(x=>x.setAttribute("aria-pressed",x===b));setTimeout(fitNext,120);return}
 if(b.id==="fstart"){if(!FT.c.wt){toast("Pick their weight first.");return}FT.step=0;FT.a={};FT.r=null;FT.t0=Date.now();fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="lgo"){if(!FT.lane)FT.lane={rows:[lRow(true),lRow(false)],win:""};FT.laneOpen=true;fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="ladd"){FT.lane.rows.push(lRow(false));fitSave();renderFit();return}
 if(b.dataset.ldel){const i=+b.dataset.ldel;FT.lane.rows.splice(i,1);FT.lane.win="";fitSave();renderFit();return}
 if(b.id==="lback"){FT.lane.win="";FT.laneOpen=false;fitRecord();fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="ldone"){const w=FT.lane.win;if(w===""||w==null){toast("Pick the winner first.");return}if(!lStat(FT.lane.rows[w]).n){toast("Enter at least one shot for the winner.");return}FT.laneOpen=false;fitRecord();fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="fbsave"){fitBuySave();return}
 if(b.id==="fbedit"){FT.buyEdit=true;renderFit();return}
 if(b.id==="flshare"){const txt=JSON.stringify(FL.map(fPublic),null,1);(navigator.share?navigator.share({title:"Stick Finder fit results",text:txt}):navigator.clipboard.writeText(txt).then(()=>toast("Copied."))).catch(()=>{});return}
 if(b.id==="flast"){FT.step=FITQ.length;FT.laneOpen=false;renderFit();return}
 if(b.id==="fskip"){fitNext();return}
 if(b.id==="fback"){FT.step--;fitSave();renderFit();return}
 if(b.id==="fredo"){FT.step=0;FT.a={};FT.r=null;fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="fnew"){FT={step:-1,c:{wt:"",ht:"",pos:"",age:"",size:""},a:{},r:null};fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="ffind"){B=fitToB(FT.c,fitFinal());if(FT.c.wt)B.wt=String(FT.c.wt);live={};shown=10;save();logH("");renderAll();show("find");return}
});
renderFit();
window.__fit={laneLead,laneRows,FITQ,fitCompute,fitToB};
