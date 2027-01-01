/* ---------- Fit test (staff): customer basics + questionnaire -> Fit card + Trio matches ----------
   EDIT THE QUESTIONS IN FITQ AND THE LOGIC IN fitCompute(). Everything else is screens.
   Draft questions and player-style logic, to be corrected by Denis. */
const FITQ=[
 {k:"level",q:"What level do they play?",o:[["rec","House league or rec"],["comp","Competitive (A, AA, AAA)"],["high","Junior, college or higher"],["adult","Adult rec or beer league"]]},
 {k:"ice",q:"How often are they on the ice (or the floor)?",o:[["1","Once a week or less"],["2","2 or 3 times a week"],["4","4 times a week or more"]]},
 {k:"zone",q:"Where do most of their shots come from?",o:[["tight","In tight, around the net"],["slot","The slot, off the rush"],["point","The point or the blue line"],["all","All over"]]},
 {k:"shot",q:"Which shot do they use the most?",o:[["snap","Quick wristers and snapshots"],["wrist","Hard wristers from distance"],["slap","Slapshots and one-timers"],["mix","A bit of everything"]]},
 {k:"hands",q:"When they shoot, how far apart are their hands?",o:[["close","Close together, bottom hand high"],["mid","Medium"],["wide","Wide apart, bottom hand low"]]},
 {k:"load",q:"How do they put power into the shot?",o:[["lean","Lean on it: pull the puck in, body weight on the stick"],["snap","Snap it: mostly hands and wrists"],["sweep","Sweep it: long pull from behind"],["dk","Not sure"]]},
 {k:"bend",q:"On a hard wrister, does their stick bend?",o:[["lot","Yes, a lot. It feels whippy"],["some","A bit, it feels right"],["none","Barely. It feels like a board"],["dk","Not sure"]]},
 /* play style: the choices follow the position picked on the first screen */
 {k:"style",q:"How do they play?",o:[["play","Playmaker: sets up teammates"],["score","Shooter: shoots and scores"],["net","Net front: tips, rebounds, battles"],["carry","Puck carrier: dangles and rushes"],["home","Stay home: defends first"],["two","Two-way: a bit of everything"]],
  od:[["mover","Puck mover: first pass and rushes"],["pshot","Point shooter: shoots from the blue line"],["home","Stay home: defends, blocks and clears"],["two","Two-way: a bit of everything"]]},
 {k:"stance",q:"How do they skate with the puck?",o:[["low","Low, knees deeply bent"],["mid","Normal"],["up","Fairly upright"]]},
 {k:"contact",q:"With the puck in their stance, which part of the blade touches the ice?",o:[["heel","The heel (toe is up)"],["flat","The whole blade, flat"],["toe","The toe (heel is up)"],["dk","Not sure"]]},
 {k:"reach",q:"In skates, where does their current stick reach?",o:[["below","Below the chin"],["chin","The chin"],["nose","The nose"],["above","Above the nose"],["dk","Not sure"]]},
 /* golf fitters start from the clubs the player knows, then ask what the new ones should do that those don't */
 {k:"want",now:1,q:"What do they use now, and what are they after?",o:[["same","Same feel, new stick"],["up","Sizing up"],["quick","Quicker release"],["hard","Harder shot"],["lift","More lift"],["new","Try something new"]]},
 {k:"grip",q:"Grip or smooth shaft?",o:[["grip","Grip (tacky)"],["clear","Smooth (no grip)"],["dk","No preference"]]},
 {k:"prio",q:"What matters most in the next stick?",o:[["light","Lightest and quickest feel"],["dur","Lasts longer"],["value","Best value for the money"],["bal","A good balance"]]},
 {k:"dislike",q:"What bugged them about their last stick?",o:[["stiff","Too stiff"],["whippy","Too whippy"],["long","Too long or short"],["broke","Broke too fast"],["none","Nothing really"]]},
 {k:"bud",q:"Budget for the next stick?",o:[["0-150","Under $150"],["150-250","$150 to $250"],["250-350","$250 to $350"],["350-9999","$350 and up"],["any","Any budget"]]}
];
const FKN=k=>KN[k]||k, FCAT=c=>CATN[c]||c;
const fHtIn=s=>{const m=String(s||"").match(/(\d)'\s*(\d{1,2})/);return m?(+m[1])*12+(+m[2]):null};
const fSize=wt=>{const w=+wt;if(!(w>20&&w<400))return null;const b=w/2;return {cat:b<=32?"Y":b<=52?"J":b<=66?"I":"S"}};
const STY={play:"Playmaker",score:"Shooter",net:"Net-front player",carry:"Puck carrier",home:"Stay-at-home player",two:"Two-way player",mover:"Puck-moving D",pshot:"Point shooter"};
const fqo=q=>q.od&&FT.c.pos==="D"?q.od:q.o;
/* Kick: each answer pulls towards a point on a line from ultra-low (0) to mid (3). [target, weight] */
const KX={ultra:0,low:.5,duo:1,lowmid:1.5,hybrid:2,adaptive:2,mid:3};
/* Technique (hands, load) leads. Play style is only a tie-breaker: a sensor study predicted each player's best kick from hand motion
   (pmc.ncbi.nlm.nih.gov/articles/PMC9105185), and the bend point follows the bottom hand (twu.tennis-warehouse.com hockeykickpoint).
   How they load the stick leads. Hand height alone only nudges: a higher bottom hand bends the shaft higher up (mid), a lower one lower down.
   These directions are working rules, to be checked against lane tests and sales. */
const KV={hands:{close:[2.5,1],wide:[1,1]},load:{lean:[3,4],snap:[.5,4],sweep:[2,1.5]},shot:{snap:[.25,2],wrist:[2,1.5],slap:[3,2],mix:[2,1.5]},
 zone:{tight:[0,1],slot:[1,.5],point:[3,1],all:[2,.5]},style:{play:[1.5,.5],score:[.5,1],net:[0,.5],carry:[.5,.5],two:[2,.5],home:[3,1],mover:[2,.5],pshot:[3,1]},want:{quick:[.5,1],hard:[3,1]}};
function kickScores(a,noMid,noUltra){const v=Object.entries(KV).map(([q,t])=>t[a[q]]).filter(Boolean);const lk=M.find(m=>m.id===a.liked);
 if(lk&&KX[lk.k]!=null&&a.want!=="new")v.push([KX[lk.k],a.want==="same"||!a.want?8:3]);if(!v.length)v.push([2,1]);
 const o={};for(const [k,x] of Object.entries(KX)){if(k==="mid"&&noMid||k==="ultra"&&noUltra)continue;o[k]=v.reduce((t,[c,w])=>t+w*Math.max(0,1-Math.abs(x-c)/2),0)}
 const mx=Math.max(...Object.values(o))||1;for(const k in o)o[k]/=mx;return o}
/* Kids: flex follows height, 20 to 50 (Denis, store floor). Much heavier than usual for their height = one step up.
   Steps are a draft from retail charts plus his first answers; he confirms them in the sales questionnaire. [under this height in inches, flex, usual lb] */
const KIDH=[[46,20,45],[50,30,54],[54,40,66],[60,50,84],[99,55,105]];
const kidFlex=(hi,wt)=>{const i=KIDH.findIndex(x=>hi<x[0]),big=i<4&&wt>=KIDH[i][2]*1.25;return {f:KIDH[big?i+1:i][1],big}};
const RNG={Y:[20,35],J:[30,50],I:[45,65],S:[65,95]};
function fitCompute(c,a){const wt=+c.wt||0,pos=c.pos||"",kid=c.age==="kid",r={why:[]},hi=fHtIn(c.ht),notes=[];
 r.style=STY[a.style]||(a.shot==="slap"||a.zone==="point"?"Power shooter":a.zone==="tight"?"Net-front player":"All-round player");
 const small=kid||wt&&wt<100;r.ks=kickScores(a,small,kid);
 r.kick=["low","hybrid","lowmid","mid","ultra","duo","adaptive"].reduce((b,k)=>(r.ks[k]||0)>(r.ks[b]||0)+1e-6?k:b,"low");
 const lk=M.find(m=>m.id===a.liked),tech=[["hands",{close:"bottom hand high",wide:"bottom hand low"}],["load",{lean:"leans on the stick",snap:"snaps it with the hands",sweep:"long sweep"}]].filter(([q])=>{const t=KV[q][a[q]];return t&&Math.abs(KX[r.kick]-t[0])<=1}).map(([q,w])=>w[a[q]]);
 r.why.push(`${FKN(r.kick)} kick: ${lk&&lk.k===r.kick&&a.want!=="new"?`same as the ${lk.b} ${lk.m} they like`:`${(KC.find(x=>x[0]===r.kick)||[,,,""])[3]}${tech.length?` Mostly from their technique: ${tech.join(", ")}.`:""}`}`);
 const nx=Object.keys(r.ks).filter(k=>Math.abs(KX[k]-KX[r.kick])>=.9).sort((x,y)=>r.ks[y]-r.ks[x])[0];
 if(nx&&r.ks[nx]>=.75)r.why.push(`Kick is a close call: ${FKN(nx)} fits almost as well. Let them shoot both and trust the feel.`);
 /* length */
 const reach=a.style==="carry"||a.stance==="low"?"chin":["home","pshot"].includes(a.style)||a.zone==="point"?"nose":"chin";r.reach=reach;
 let cut=0;if(a.reach==="above")cut=reach==="nose"?1:2;else if(a.reach==="nose"&&reach==="chin")cut=1;else if(a.reach==="below"||a.reach==="chin"&&reach==="nose")cut=-1;
 r.cut=cut;r.lenTip=cut>0?`about ${cut}" shorter than their current stick`:cut<0?"a bit longer than their current stick":a.reach&&a.reach!=="dk"?"same length as now":"measure it before cutting";
 /* flex: half their weight, then softer or stiffer by level, age, shot. A flex they know and like comes first. */
 const quick=a.shot==="snap"||["net","carry"].includes(a.style),heavy=a.shot==="slap"||["home","pshot"].includes(a.style);
 const soft=a.bend==="none"||a.dislike==="stiff",stiff=a.bend==="lot"||a.dislike==="whippy";
 const byW=wt?wt/2*(a.level==="high"?.96:a.level==="comp"?.93:a.level?.87:.93)*(kid?.93:1)*(heavy&&!quick?1.05:quick&&!heavy?.94:1)*(a.hands==="close"?.93:1):null;
 const adj=soft&&!stiff?.87:stiff&&!soft?1.13:1,cur=+a.curflex||null;let f=null,fw="";
 if(cur&&a.want==="up"){f=Math.max(cur+5,byW?Math.min(byW,cur+15):0);fw=`sizing up from their ${cur}`}
 else if(cur&&a.want==="same"){f=cur*adj;fw=adj===1?`the ${cur} they already like`:`a bit ${adj<1?"softer":"stiffer"} than their ${cur}`}
 else if(cur){f=adj!==1||a.bend==="some"||!byW?cur*adj:(cur+byW)/2;fw=adj!==1?`${adj<1?"softer":"stiffer"} than their ${cur}, because it feels ${adj<1?"too stiff":"too whippy"}`:a.bend==="some"||!byW?`their ${cur} bends right`:`between their ${cur} and the usual flex for their weight`;
  if(a.want==="quick"&&adj===1){f-=5;fw+=", a little softer for a quicker release"}}
 else if(byW){f=byW*adj;fw=`from their weight, level and shot${a.hands==="close"?", a bit softer because hands close together make a stick feel stiffer":""}${adj!==1?`, then ${adj<1?"softer, because their stick barely bends":"stiffer, because their stick feels whippy"}`:""}`}
 const kf=kid&&hi?kidFlex(hi,wt):null;
 if(kf){f=kf.f;fw=`from their height${kf.big?", one step up because they're bigger than most kids that tall":""}`;if(cur&&soft&&a.want!=="up"&&f>cur){f=cur;fw=`their height points to ${kf.f}, but their ${cur} already feels stiff`}}
 /* never stiffer than both the stick they use and half their weight: the 100-player run pushed growing kids and some adults too stiff */
 if(f!=null&&cur&&wt&&!kf)f=Math.min(f,Math.max(cur,wt/2*1.05));
 /* 15 flex away from what they play cost speed and accuracy in a 2026 study of 30 juniors (mdpi.com/2673-7078/6/4/99), so move at most 10 at once */
 if(f!=null)f=Math.max(20,Math.min(110,Math.round(f/5)*5));
 if(f!=null&&cur&&a.want!=="up"&&Math.abs(f-cur)>10){f=Math.round((cur+(f>cur?10:-10))/5)*5;if(Math.abs(f-cur)>10)f+=f>cur?-5:5;notes.push("Moved 10 flex at most from what they use now. A bigger jump can cost speed and accuracy.")}
 /* size: kids by height. Grown players by flex, because under 65 is only made in Intermediate. */
 const grown=!kid&&(hi?hi>=64:c.age==="adult"||wt>=125),sz=wt?fSize(wt):null;
 r.sug=grown?(f==null?"S":f<65?"I":"S"):kf?(f<40&&hi<50?"Y":f>50?"I":"J"):hi?(hi<52?"Y":hi<60?"J":hi<66?"I":"S"):sz?sz.cat:"";
 /* Denis rarely sells adults an Intermediate: without a current flex that points there, stay in Senior and start at 65 */
 if(c.age==="adult"&&r.sug==="I"&&!cur&&f>=50){r.sug="S";f=65;fw+=". Under 65 is only made in Intermediate, which suits small hands or someone who wants it softer"}
 const cat=r.cat=c.size||r.sug;
 if(f!=null&&cat){const [lo,up]=RNG[cat],want=f;f=Math.max(lo,Math.min(up,f));
  if(want<f&&cat!=="Y")notes.push(`${FCAT(cat)} sticks start at about ${lo} flex. Their answers point to ${want}, so look at ${FCAT(cat==="S"?"I":cat==="I"?"J":"Y")} too.`);
  if(want>f&&cat!=="S")notes.push(`${FCAT(cat)} sticks stop at about ${up} flex. Their answers point to ${want}, so this will feel softer.`)}
 if(cat==="S"&&f>87)notes.push("Most Senior sticks stop at 85 or 87, so few models come this stiff.");
 if(grown&&cat==="I")notes.push("Intermediate sticks are shorter and thinner than Senior. Check the length on skates and how it feels in their hands.");
 r.flex=f;if(f!=null)r.why.push(`${f} flex: ${fw}.${cut>0?" Cutting makes it stiffer, so check the flex at the cut line.":""}`);
 /* blade on the ice: lie numbers are rarely printed on sticks now, so no lie number, only a lane check */
 const lo=a.stance==="low"||a.contact==="heel",up=a.stance==="up"||a.contact==="toe";r.blade=lo&&!up?"heel":up&&!lo?"toe":"flat";
 r.why.push(r.blade==="heel"?"Blade: the toe may lift. In the lane, check the blade sits flat in their stance; if only the heel touches, compare the same curve in another brand, or a slightly shorter cut.":r.blade==="toe"?"Blade: the heel may lift. In the lane, check the blade sits flat in their stance; if only the toe touches, compare the same curve in another brand, or leave it a bit longer.":"Blade: in the lane, check the blade sits flat in their stance with a puck.");
 /* curve: start from the one they use; only the families stores actually stock */
 const base=!kid&&(["net","carry"].includes(a.style)||a.shot==="snap")?"P28":"P92",own=["P28","P92","P90TM"].includes(a.curcv)?a.curcv:null;
 const cv=a.want==="lift"?"P28":a.want==="new"&&own?(own==="P28"?"P92":"P28"):own||base;r.cv=cv;
 const cw=a.want==="lift"?"more open toe, so the puck lifts more easily":a.want==="new"&&own?`a real change from their ${own}`:own?"the curve they already use":cv==="P28"?"open toe for quick lifts and toe drags":"all-round mid curve for passing, backhands and control";
 r.why.push(`${cv} curve: ${cw}. ${{P28:"Same as W28, PP28 and T28.",P92:"Same as P29, W03, PP92 and T92.",P90TM:"Same as W9T and T90T."}[cv]}`);
 r.grip=a.grip==="clear"?"Smooth":a.grip==="grip"?"Grip":"Either";r.note=notes.join(" ");
 r.bud=a.bud==="any"?"":a.bud||"";r.any=!r.bud;r.lvl=a.level==="high"||a.level==="comp"&&a.ice==="4"?"elite":a.level==="comp"||a.ice==="4"?"comp":"rec";r.prio=a.prio;r.liked=a.want==="new"?"":a.liked||"";return r}
function fitToB(c,r){const o=blank();o.strict=false;if(r.cat)o.cat=r.cat;if(r.flex)o.flex=`${r.flex-5}-${r.flex+5}`;o.kick=r.kick;
 if(r.cv){const p=parse(r.cv);if(p.cc!=null&&p.cc!==""){o.cc=p.cc;o.cn=p.cn;o.cb=p.cb}}
 if(r.bud){o.bud=r.bud;o.lvl=r.lvl}if(c.pos==="F"||c.pos==="D")o.pos=c.pos;return o}

/* ---------- screens ---------- */
let FT={step:-1,c:{wt:"",ht:"",pos:"",age:""},a:{},r:null};
try{const s=JSON.parse(localStorage.getItem("sfg3fit")||"null");if(s&&s.c){delete s.c.size;if(s.r&&!s.r.ks){s.r=null;s.step=-1;s.laneOpen=false}FT=Object.assign(FT,s)}}catch(e){}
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
 <div class="flab">Plays on</div><div class="fopts frow">${[["ice","Ice"],["ball","Ball or dek"],["both","Both"]].map(([v,l])=>fOpt("surf",v,l,(c.surf||"ice")===v)).join("")}</div>
 <div class="flab">Age</div><div class="fopts frow">${[["kid","Under 13"],["teen","13 to 17"],["adult","Adult"]].map(([v,l])=>fOpt("age",v,l,c.age===v)).join("")}</div>
 <div class="acts" style="margin-top:18px"><button class="btn red" type="button" id="fstart">Start the questions</button></div>
 ${FT.r?`<div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="flast">See the last Fit card</button></div>`:""}`}
/* question 11: what they use now (from memory, all optional), then what they are after */
const NOWCV=[["P28","P28 (W28, PP28, T28)"],["P92","P92 (P29, W03, PP92, T92)"],["P90TM","P90TM (W9T, T90T)"],["P88","P88 (W88, PP88, T88)"]];
function nowHtml(){const a=FT.a,sl=(k,l,ph,o)=>`<div><label class="flab" for="fn-${k}">${l}</label><select class="fld" id="fn-${k}" data-now="${k}"><option value="">${ph}</option>${o.map(([v,t])=>`<option value="${esc(v)}"${String(a[k]||"")===String(v)?" selected":""}>${esc(t)}</option>`).join("")}</select></div>`;
 return `<div class="fbrow">${sl("curflex","Flex now","Not sure",[20,30,35,40,45,50,55,60,65,70,75,77,80,85,87,90,95,100,105].map(x=>[x,x]))}${sl("curcv","Curve now","Not sure",NOWCV)}</div>${sl("liked","A stick they really liked","None, or not listed",M.slice().sort((x,y)=>mName(x).localeCompare(mName(y))).map(m=>[m.id,mName(m)]))}<div class="flab">What are they after?</div>`}
function fitQuestion(){const q=FITQ[FT.step],n=FT.step+1;
 return `<div class="fdots" style="grid-template-columns:repeat(${FITQ.length},1fr)" aria-label="Question ${n} of ${FITQ.length}">${FITQ.map((_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</div>
 <p class="note" style="margin:8px 0 0">Fit test · ${n}/${FITQ.length}</p><h2 class="t" style="margin-top:4px">${esc(q.q)}</h2>
 ${["hands","load"].includes(q.k)?`<p class="note" style="margin:-4px 0 8px">Better to watch than ask: give them a few pucks and a demo stick first.</p>`:""}${q.now?nowHtml():""}<div class="fopts${q.now?" f2":""}">${fqo(q).map(([v,l])=>fOpt("q",v,l,FT.a[q.k]===v)).join("")}</div>
 <div class="acts" style="margin-top:14px"><button class="btn ghost" type="button" id="fback">Back</button><button class="btn ghost" type="button" id="fskip">Skip</button></div>`}
/* Fit ranking: size is a must, then flex, curve, kick, budget, and what matters most to them */
const cvGrp=c=>{const i=CEQ.findIndex(q=>q.includes(c));return i<0?c:i};
function fitPts(m,r){const fx=(m.fx&&m.fx[r.cat])||[],gap=r.flex&&fx.length?Math.min(...fx.map(f=>Math.abs(f-r.flex))):null;let t=0;
 t+=3*(gap==null?.3:gap<=5?1-gap*.02:Math.max(0,.9-(gap-5)*.12));
 t+=3*(!m.cv||!m.cv.length?.3:m.cv.some(c=>cvGrp(c)===cvGrp(r.cv))?1:0);
 t+=3*(m.k==="unknown"?.2:r.ks[m.k]||0);
 if(r.bud){const [lo,hi]=r.bud.split("-").map(Number),p=m.pn;t+=4*(p==null?.4:p>hi?Math.max(0,.6-(p-hi)/150):p<lo?Math.max(.3,.8-(lo-p)/200):1)}
 const tr=tierRank(m.tier);if(r.bud)t+=Math.max(0,1-Math.abs(tr-LVL[r.lvl])/1.75);
 if(r.prio==="light")t+=.5*(tr-1)/2;if(r.prio==="value")t+=m.sc==="clear"?.5:0;if(r.prio==="dur")t+=tr>=1.5&&tr<=2.5?.5:0;
 if(r.liked&&m.id===r.liked)t+=2;return t}
const BANDS=[[350,1e5],[250,350],[150,250],[0,150]];
function fitMatches(){const r=fitFinal();const keep=[B,live,P];B=fitToB(FT.c,r);live={};P=B;let L;
 try{L=M.filter(m=>(!r.cat||m.cats.includes(r.cat))&&(!/women|barbie/i.test(m.m)||m.id===r.liked)).map(m=>({m,s:score(m),f:fitPts(m,r)})).sort((a,b)=>b.f-a.f||rank(a.m)-rank(b.m)||(b.m.pn||0)-(a.m.pn||0))}finally{[B,live,P]=keep}
 if(!r.any)return L.slice(0,5);
 /* any budget: the best fit in each price range, then the best of the rest from a brand not shown yet */
 const pick=[];BANDS.forEach(([lo,hi])=>{const x=L.find(q=>!pick.includes(q)&&q.m.pn>=lo&&q.m.pn<hi);if(x&&x.f>=L[0].f-3)pick.push(x)});
 const rest=L.filter(x=>!pick.includes(x));while(pick.length<5&&rest.length){const top=rest[0].f;let i=rest.findIndex(x=>x.f>=top-.5&&!pick.some(p=>p.m.b===x.m.b));pick.push(rest.splice(Math.max(0,i),1)[0])}
 return pick.sort((a,b)=>b.f-a.f)}
const rankCard=(x,i)=>`<div class="frank"><span class="fno" aria-label="Rank ${i+1}">${i+1}</span>${rowCard(x,true)}</div>`;
/* staff can change size, flex and curve; the suggestion is kept and logged next to the change */
const edSel=(k,l,o,v,sug)=>`<div><label class="flab" for="fe-${k}">${l}</label><select class="fld" id="fe-${k}" data-ed="${k}">${o.map(([x,t])=>`<option value="${esc(x)}"${String(x)===String(v)?" selected":""}>${esc(t)}${String(x)===String(sug)?" ✓":""}</option>`).join("")}</select></div>`;
function editHtml(r){const fx=[...new Set(M.flatMap(m=>(m.fx&&m.fx[r.cat])||[]).concat(r.flex||[]))].sort((a,b)=>a-b),e=FT.ed||{};
 return `<h3 class="t" style="margin-top:16px">Adjust</h3><div class="l3">${edSel("size","Size",["Y","J","I","S"].map(k=>[k,FCAT(k)]),r.cat,FT.r.cat)}${edSel("flex","Flex",fx.map(f=>[f,f]),r.flex,r.sflex)}${edSel("cv","Curve",["P28","P92","P90TM","P88"].map(c=>[c,c]),r.cv,FT.r.cv)}</div>
 <p class="note" style="margin:6px 0 0">✓ is the suggestion. The sticks below follow your changes.${Object.values(e).some(Boolean)?' <button type="button" class="lx" id="fereset">Back to the suggestion</button>':""}</p>`}
function fitResult(){const r=fitFinal();const L=fitMatches();const kc=KCOL[r.kick]||"#000";
 return `<h2 class="t">Fit card</h2><p class="note" style="margin-top:-4px">Plays like a</p><div class="fstyle">${esc(r.style)}</div>
 <div class="fgrid"><div><b>${r.flex||"–"}</b><span>Flex</span></div><div><b style="color:${kc}">${esc(FKN(r.kick))}</b><span>Kick</span></div><div><b>${esc(r.cv)}</b><span>Curve</span></div><div><b>${r.blade==="flat"?"Flat":r.blade==="heel"?"Toe up?":"Heel up?"}</b><span>Blade check</span></div><div><b>${r.reach==="nose"?"Nose":"Chin"}</b><span>Length in skates</span></div><div><b>${r.cat?CATS[r.cat]:"–"}</b><span>Size</span></div></div>
 ${FT.buy&&!FT.buyEdit?"":editHtml(r)}
 <h3 class="t" style="margin-top:16px">Why</h3><ul class="fwhy">${r.why.map(x=>`<li>${esc(x)}</li>`).join("")}${r.note?`<li>${esc(r.note)}</li>`:""}<li>Length: top of the stick at the ${r.reach==="nose"?"nose":"chin"} in skates, ${esc(r.lenTip)}.</li>${r.grip!=="Either"?`<li>Shaft: ${r.grip==="Grip"?"grip":"smooth (no grip)"}.</li>`:""}</ul>
 ${laneCard()}
 <h3 class="t" style="margin-top:20px">Top 5 Trio sticks</h3>${r.any?`<p class="note" style="margin-top:-4px">Any budget: a mix of price ranges, best fit first.</p>`:""}<div id="fitlist">${L.length?L.map(rankCard).join(""):`<p class="note">No stick matches all of it. Open it in Find to loosen the filters.</p>`}</div>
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
/* looks, feel and what others use sell sticks too: record what decided it, so a miss by the Fit card can be told apart from a taste choice */
const WHYB=[["fit","The fitting: flex, kick or curve"],["feel","How it felt in their hands"],["looks","Looks or colour"],["others","What friends, teammates or pros use"],["brand","Loyal to the brand or model"],["price","Price or a deal"],["stock","What was in stock"],["other","Something else"]],
 WHYN=[["price","Price"],["stock","Not in stock"],["think","Wants to think or ask someone"],["online","Will look online or elsewhere"],["fit","Nothing felt right"],["other","Something else"]];
const whyHtml=id=>`<label class="flab" for="fbw">${id==="none"?"Why not?":"What decided it?"}</label><select class="fld" id="fbw"><option value="">Not sure</option>${(id==="none"?WHYN:WHYB).map(([v,l])=>`<option value="${v}"${FT.buy&&(FT.buy.none===(id==="none"))&&FT.buy.why===v?" selected":""}>${l}</option>`).join("")}</select>`;
function fitBuyExtra(id){if(!id)return "";if(id==="none")return whyHtml(id);const m=M.find(x=>x.id===id);const cat=FT.r&&fitFinal().cat;
 const fx=m?[...new Set((cat&&m.fx&&m.fx[cat])||Object.values(m.fx||{}).flat())].sort((a,b)=>a-b):[];const fxs=fx.length?fx:[20,25,30,35,40,45,50,55,60,65,70,75,77,80,85,87,90,95,100,102,110];
 const cvs=m&&m.cv&&m.cv.length?m.cv:["P28","P92","P29","P90TM","P88","W28","W03","PP28","PP92","T28","T92"];const bu=FT.buy||{};
 return `${id==="other"?`<label class="flab" for="fbo">Which stick</label><input class="fld" id="fbo" type="text" placeholder="Brand and model" value="${esc(bu.other||"")}">`:""}
 <div class="fbrow"><div><label class="flab" for="fbf">Flex</label><select class="fld" id="fbf"><option value="">–</option>${fxs.map(f=>`<option${String(bu.flex)===String(f)?" selected":""}>${f}</option>`).join("")}</select></div>
 <div><label class="flab" for="fbc">Curve</label><select class="fld" id="fbc"><option value="">–</option>${cvs.map(c=>`<option${bu.cv===c?" selected":""}>${esc(c)}</option>`).join("")}</select></div></div>${whyHtml(id)}`}
function fitBuySave(){const id=document.getElementById("fbs").value;if(!id){toast("Pick the stick, or “They didn't buy”.");return}
 const L=fitMatches(),r=FT.r,g=x=>{const e=document.getElementById(x);return e?e.value:""};
 const m=M.find(x=>x.id===id),other=g("fbo").trim();if(id==="other"&&!other){toast("Type the brand and model.");return}
 const idx=m?L.findIndex(x=>x.m.id===id):-1,flex=+g("fbf")||null,cv=g("fbc")||null;
 const grp=c=>{const i=CEQ.findIndex(q=>q.includes(c));return i<0?c:i};
 FT.buy={id,none:id==="none",stick:m?mName(m):id==="other"?other:"",other,flex,cv,why:g("fbw"),inTop:idx>=0?idx+1:0};FT.buyEdit=false;
 const old=fRec()||{};const now=new Date().toISOString();
 const x=fitRecord({picks:L.map(q=>mName(q.m)),ref:g("fbr").trim()||undefined,soldAt:old.soldAt||now,mins:old.mins||(FT.t0?Math.max(1,Math.round((Date.now()-FT.t0)/6e4)):null),
  reason:FT.buy.why||null,bought:FT.buy.none?null:{stick:FT.buy.stick,flex,curve:cv,kick:m?m.k:null,price:m?priceOf(m):null,pick:FT.buy.inTop||null},
  match:FT.buy.none?null:{kick:m&&m.k!=="unknown"?m.k===r.kick:null,curve:cv?grp(cv)===grp(r.cv):null,flexDiff:flex&&r.flex?flex-r.flex:null}});
 fitSave();fLog(x);toast("Saved.");renderFit()}
/* ---------- Lane test: demo sticks only, 5 shots each. Customers do not bring their own stick, so stick 1 is the reference ---------- */
const LKICK=[["ultra","Ultra-low"],["low","Low"],["duo","Dual-zone low"],["lowmid","Low-mid"],["hybrid","Hybrid"],["adaptive","Adaptive"],["mid","Mid"]];
const LCV=["P28","P92","P29","P90TM","P88","W28","W03","PP28","PP92","T28","T92"];
const lRow=()=>({id:"",name:"",flex:"",cv:"",kick:"",feel:"",hits:"",shots:["","","","",""]});
if(FT.lane&&FT.lane.rows.some(x=>x.own)){FT.lane.rows=FT.lane.rows.filter(x=>!x.own);FT.lane.win=""}
const lStat=x=>{const v=x.shots.map(Number).filter(n=>n>0);return {n:v.length,avg:v.length?v.reduce((a,b)=>a+b,0)/v.length:null}};
const lName=(x,i)=>x.name||`Test stick ${i+1}`;
const laneRows=()=>(FT.lane&&FT.lane.rows)||[];
/* Two sticks within 2 km/h, 1 target hit or 0 feel points are treated as equal. */
function laneLead(rows){const full=rows.map((x,i)=>({x,i,s:lStat(x)})).filter(r=>r.s.n>=3);if(full.length<2)return null;
 const lead=(f,gap)=>{const v=full.filter(r=>f(r)!=null).sort((a,b)=>f(b)-f(a));return v.length===full.length&&f(v[0])-f(v[1])>=gap?v[0].i:null};
 return {speed:lead(r=>r.s.avg,2),hits:lead(r=>r.x.hits===""?null:+r.x.hits,2),feel:lead(r=>r.x.feel===""?null:+r.x.feel,1)}}
function laneVerdict(rows){const l=laneLead(rows);if(!l)return "Enter at least 3 shots on two sticks to compare them.";
 const nm=i=>lName(rows[i],i),t=[["speed","Fastest"],["hits","Most accurate"],["feel","Best feel"]].filter(([k])=>l[k]!=null).map(([k,w])=>`${w}: ${nm(l[k])}`);
 return t.length?`${t.join(" · ")}.${t.length<3?" The rest is too close to call.":""}`:"Too close to call. Go with the one they liked best."}
const laneStatTxt=(x,rows)=>{const s=lStat(x),o=rows[0],b=o&&x!==o?lStat(o):null;if(!s.n)return "No shots yet";
 return `Average ${s.avg.toFixed(1)} km/h (${s.n} shot${s.n>1?"s":""})${b&&b.n>=3&&s.n>=3?` · ${s.avg-b.avg>=0?"+":""}${(s.avg-b.avg).toFixed(1)} vs stick 1`:""}`};
function laneRowHtml(x,i,rows){const m=M.find(q=>q.id===x.id),sel=(f,v,opts,ph)=>`<select class="fld" data-lr="${i}" data-lf="${f}" aria-label="${ph}, ${esc(lName(x,i))}"><option value="">${ph}</option>${opts.map(o=>{const [a,b]=Array.isArray(o)?o:[o,o];return `<option value="${esc(a)}"${String(a)===String(v)?" selected":""}>${esc(b)}</option>`}).join("")}</select>`;
 const cat=FT.r&&fitFinal().cat,fx=m?[...new Set((cat&&m.fx&&m.fx[cat])||Object.values(m.fx||{}).flat())].sort((a,b)=>a-b):[];const fxs=fx.length?fx:[20,25,30,35,40,45,50,55,60,65,70,75,77,80,85,87,90,95,100,102,110];
 const cvs=m&&m.cv&&m.cv.length?m.cv:LCV;const top=FT.r?fitMatches().map(q=>q.m):[];const rest=M.filter(q=>!top.includes(q)).sort((a,b)=>mName(a).localeCompare(mName(b)));const op=q=>`<option value="${q.id}"${q.id===x.id?" selected":""}>${esc(mName(q))}</option>`;
 return `<div class="lrow"><div class="lhd"><b>Test stick ${i+1}${i?"":" (reference)"}</b>${rows.length<2?"":`<button type="button" class="lx" data-ldel="${i}">Remove</button>`}</div>
 <select class="fld" data-lr="${i}" data-lf="id" aria-label="Test stick ${i+1} model"><option value="">Pick the demo stick</option><optgroup label="Fit card picks">${top.map(op).join("")}</optgroup><optgroup label="All sticks">${rest.map(op).join("")}</optgroup></select>
 <div class="l3">${sel("flex",x.flex,fxs,"Flex")}${sel("cv",x.cv,cvs,"Curve")}${!m||m.k==="unknown"?sel("kick",x.kick,LKICK,"Kick"):`<span class="lk">${esc(FKN(m.k))} kick</span>`}</div>
 <div class="flab">Shot speed (km/h)</div><div class="l5">${x.shots.map((s,j)=>`<input class="fld" type="number" inputmode="decimal" min="1" max="200" data-lr="${i}" data-ls="${j}" value="${esc(s)}" aria-label="${esc(lName(x,i))}, shot ${j+1}">`).join("")}</div>
 <div class="l2"><div><div class="flab">Target hits</div>${sel("hits",x.hits,[0,1,2,3,4,5],"–")}</div><div><div class="flab">Feel</div>${sel("feel",x.feel,[[5,"5 Love it"],[4,"4 Good"],[3,"3 OK"],[2,"2 Not great"],[1,"1 No"]],"–")}</div></div>
 <p class="note lst" id="lst${i}">${laneStatTxt(x,rows)}</p></div>`}
function laneHtml(){const rows=laneRows(),r=fitFinal(),w=FT.lane.win;
 return `<h2 class="t">Lane test</h2><p class="note" style="margin-top:-4px">5 shots per stick. Ask how it feels before you tell them the speed.</p>
 <ol class="lplan"><li>Start with the demo stick closest to the Fit card (${r.flex||"?"} flex, ${esc(FKN(r.kick).toLowerCase())} kick, ${esc(r.cv)}).</li><li>Try one flex softer or stiffer, with the same kick and curve.</li><li>Try another kick at the better flex.</li><li>Shoot the winner and stick 1 once more.</li></ol>
 <p class="note">Change one thing at a time. Test at the length they'll play, because cutting makes a stick stiffer.</p>
 ${rows.map((x,i)=>laneRowHtml(x,i,rows)).join("")}
 <div class="acts" style="margin-top:10px"><button class="btn ghost" type="button" id="ladd">Add a test stick</button></div>
 <div class="fbuy" style="margin-top:14px"><b>Result</b><span id="lverd">${esc(laneVerdict(rows))}</span></div>
 <label class="flab" for="lwin">Which stick won?</label><select class="fld" id="lwin"><option value="">Pick the winner</option>${rows.map((x,i)=>`<option value="${i}"${String(w)===String(i)?" selected":""}>${esc(i+1+". "+lName(x,i))}</option>`).join("")}</select>
 <div class="acts" style="margin-top:12px"><button class="btn red" type="button" id="ldone">Save and show the Fit card</button></div>
 <div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="lback">Back without a winner</button></div>`}
/* The winner's specs replace the questionnaire's for the stick matches; the questionnaire result is kept for comparison. */
function laneSpecs(){const l=FT.lane;if(!l||l.win==null||l.win==="")return null;const x=l.rows[l.win];if(!x)return null;const m=M.find(q=>q.id===x.id);const k=m&&m.k!=="unknown"?m.k:x.kick;
 return {name:lName(x,+l.win),flex:+x.flex||null,kick:k||null,cv:x.cv||null}}
const fitFinal=()=>{const s=laneSpecs(),e=FT.ed||{};const r=e.size&&e.size!==FT.r.cat?fitCompute(Object.assign({},FT.c,{size:e.size}),FT.a):Object.assign({},FT.r);r.sflex=r.flex;
 if(e.flex)r.flex=+e.flex;if(e.cv)r.cv=e.cv;
 if(s&&s.kick){r.kick=s.kick;r.ks=Object.fromEntries(Object.entries(KX).map(([k,x])=>[k,k===s.kick?1:Math.max(0,.9-Math.abs(x-KX[s.kick])/2)]))}
 if(r.flex!==r.sflex||r.cv!==FT.r.cv||s)r.why=r.why.map(w=>/^\d+ flex:/.test(w)&&r.flex!==r.sflex?`${r.flex} flex: ${s&&s.flex===r.flex?"from the lane test":"changed by you"} (suggested ${r.sflex}).`:/ curve:/.test(w)&&r.cv!==FT.r.cv?`${r.cv} curve: ${s&&s.cv===r.cv?"from the lane test":"changed by you"} (suggested ${FT.r.cv}).`:/ kick:/.test(w)&&s&&s.kick&&s.kick!==FT.r.kick?`${FKN(s.kick)} kick: from the lane test (suggested ${FKN(FT.r.kick).toLowerCase()}).`:w);
 return r};
const fitFinalBase=()=>{const e=FT.ed;FT.ed={size:e&&e.size};const r=fitFinal();FT.ed=e;return {flex:r.sflex}};
function laneCard(){const s=laneSpecs();if(!s)return `<h3 class="t" style="margin-top:20px">Lane test</h3><p class="note" style="margin-top:-4px">Check the Fit card on the lane, using demo sticks.</p><div class="acts"><button class="btn red" type="button" id="lgo">${laneRows().some(x=>lStat(x).n)?"Continue the lane test":"Start the lane test"}</button></div>`;
 return `<h3 class="t" style="margin-top:20px">Lane test winner</h3><div class="fbuy"><b>${esc(s.name)}</b><span>${[s.flex&&s.flex+" flex",s.kick&&FKN(s.kick)+" kick",s.cv].filter(Boolean).map(esc).join(" · ")||"No specs entered"}</span><span>The picks below use these specs.</span></div><div class="acts" style="margin-top:8px"><button class="btn ghost" type="button" id="lgo">Edit the lane test</button></div>`}
const laneLog=()=>{const l=FT.lane;if(!l||!l.rows.some(x=>lStat(x).n))return null;const s=laneSpecs();
 return {sticks:l.rows.map((x,i)=>{const t=lStat(x),m=M.find(q=>q.id===x.id);return {stick:lName(x,i),flex:+x.flex||null,curve:x.cv||null,kick:m&&m.k!=="unknown"?m.k:x.kick||null,shots:x.shots.map(Number).filter(n=>n>0),avg:t.avg&&+t.avg.toFixed(1),hits:x.hits===""?null:+x.hits,feel:x.feel===""?null:+x.feel}}),winner:s?{stick:s.name,flex:s.flex,kick:s.kick,curve:s.cv}:null}};

/* ---------- Session record, 30-day follow-up and pilot numbers ---------- */
const fRec=()=>FL.find(x=>x.fitId===FT.fitId);
function fitRecord(extra){let x=fRec();if(!x){x={fitId:FT.fitId};FL.push(x)}const r=FT.r;
 Object.assign(x,{ts:x.ts||new Date().toISOString(),customer:FT.c,answers:FT.a,fit:{style:r.style,flex:r.flex,kick:r.kick,curve:r.cv,size:r.cat,blade:r.blade,length:r.reach},edited:FT.ed&&Object.values(FT.ed).some(Boolean)?FT.ed:null,lane:laneLog()},extra||{});flSave();return x}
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
const pilotEl=document.getElementById("pilotw");
function renderPilot(){pilotEl.innerHTML=fitLogHtml()||`<h2 class="t">Pilot results</h2><p class="note">Nothing yet. Finished Fit tests show up here.</p>`}
function renderFit(){renderPilot();fitEl.innerHTML=FT.laneOpen&&FT.r&&FT.step>=FITQ.length?laneHtml():FT.step<0?fitBasics():FT.step>=FITQ.length&&FT.r?fitResult():(FT.step=Math.min(FT.step,FITQ.length-1),fitQuestion())}
function fitNext(){FT.step++;if(FT.step>=FITQ.length){FT.step=FITQ.length;FT.r=fitCompute(FT.c,FT.a);FT.fitId=Date.now();FT.buy=null;FT.buyEdit=false;FT.lane=null;FT.ed={};FT.laneOpen=false;fitRecord()}fitSave();renderFit();scrollTo(0,0)}
const laneIn=e=>{const t=e.target,i=t.dataset.lr;if(i==null)return false;const rows=laneRows(),x=rows[i];if(!x)return true;
 if(t.dataset.ls!=null)x.shots[t.dataset.ls]=t.value;else x[t.dataset.lf]=t.value;
 if(t.dataset.lf==="id"){const m=M.find(q=>q.id===x.id);x.name=m?mName(m):"";x.flex="";x.cv="";x.kick="";fitSave();renderFit();return true}
 rows.forEach((q,j)=>{const el=document.getElementById("lst"+j);if(el)el.textContent=laneStatTxt(q,rows)});const v=document.getElementById("lverd");if(v)v.textContent=laneVerdict(rows);fitSave();return true};
fitEl.addEventListener("input",laneIn);
fitEl.addEventListener("change",e=>{if(e.target.dataset.lr!=null){if(e.target.tagName!=="SELECT")laneIn(e);return}
 if(e.target.dataset.now){FT.a[e.target.dataset.now]=e.target.value;if(e.target.dataset.now==="liked"){const m=M.find(q=>q.id===e.target.value);if(m){const all=[...new Set((m.cv||[]).map(cvGrp))];if(!FT.a.curcv&&all.length===1)FT.a.curcv=["P28","P92","P90TM","P88"].find(c=>cvGrp(c)===all[0])||""}}fitSave();renderFit();return}
 if(e.target.dataset.ed){const k=e.target.dataset.ed,v=e.target.value;FT.ed=FT.ed||{};if(k==="size"){FT.ed.size=v===FT.r.cat?"":v;FT.ed.flex=""}else FT.ed[k]=String(v)===String(k==="cv"?FT.r.cv:fitFinalBase().flex)?"":v;fitRecord();fitSave();renderFit();return}
 if(e.target.id==="lwin"){FT.lane.win=e.target.value;fitSave();return}
if(e.target.id==="fbs"){document.getElementById("fbx").innerHTML=fitBuyExtra(e.target.value);return}if(e.target.id==="fwt")FT.c.wt=e.target.value;if(e.target.id==="fht")FT.c.ht=e.target.value;fitSave()});
fitEl.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.id==="fereset"){FT.ed={};fitRecord();fitSave();renderFit();return}
 if(["pos","age","surf"].includes(b.dataset.fk)){FT.c[b.dataset.fk]=b.dataset.fv;if(b.dataset.fk==="pos")delete FT.a.style;fitSave();renderFit();return}
 if(b.dataset.fk==="q"){FT.a[FITQ[FT.step].k]=b.dataset.fv;fitEl.querySelectorAll("[data-fk=q]").forEach(x=>x.setAttribute("aria-pressed",x===b));setTimeout(fitNext,120);return}
 if(b.id==="fstart"){if(!FT.c.wt){toast("Pick their weight first.");return}if(FT.c.age==="kid"&&!FT.c.ht){toast("Pick their height. Kids' flex depends on it.");return}FT.step=0;FT.a={};FT.r=null;FT.t0=Date.now();fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="lgo"){if(!FT.lane)FT.lane={rows:[lRow(),lRow()],win:""};FT.laneOpen=true;fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="ladd"){FT.lane.rows.push(lRow());fitSave();renderFit();return}
 if(b.dataset.ldel){const i=+b.dataset.ldel;FT.lane.rows.splice(i,1);FT.lane.win="";fitSave();renderFit();return}
 if(b.id==="lback"){FT.lane.win="";FT.laneOpen=false;fitRecord();fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="ldone"){const w=FT.lane.win;if(w===""||w==null){toast("Pick the winner first.");return}if(!lStat(FT.lane.rows[w]).n){toast("Enter at least one shot for the winner.");return}const ls=laneSpecs(),lm=M.find(q=>q.id===FT.lane.rows[w].id),cc=fitFinal().cat;FT.ed=Object.assign({},FT.ed);
  if(ls.flex){FT.ed.flex=ls.flex;if(lm&&lm.fx&&!(lm.fx[cc]||[]).includes(ls.flex)){const z=["S","I","J","Y"].find(k=>(lm.fx[k]||[]).includes(ls.flex));if(z)FT.ed.size=z}}
  if(ls.cv)FT.ed.cv=["P28","P92","P90TM","P88"].find(c=>cvGrp(c)===cvGrp(ls.cv))||ls.cv;
  FT.laneOpen=false;fitRecord();fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="fbsave"){fitBuySave();return}
 if(b.id==="fbedit"){FT.buyEdit=true;renderFit();return}
 if(b.id==="flast"){FT.step=FITQ.length;FT.laneOpen=false;renderFit();return}
 if(b.id==="fskip"){fitNext();return}
 if(b.id==="fback"){FT.step--;fitSave();renderFit();return}
 if(b.id==="fredo"){FT.step=0;FT.a={};FT.r=null;fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="fnew"){FT={step:-1,c:{wt:"",ht:"",pos:"",age:""},a:{},r:null};fitSave();renderFit();scrollTo(0,0);return}
 if(b.id==="ffind"){B=fitToB(FT.c,fitFinal());if(FT.c.wt){B.wt=String(FT.c.wt);if(FT.r.cut>0)B.cut=String(FT.r.cut)}live={};shown=10;save();logH("");renderAll();show("find");return}
});
pilotEl.addEventListener("change",e=>{
 if(e.target.dataset.fu){const x=FL.find(q=>String(q.fitId)===e.target.dataset.fu);if(x&&e.target.value){x.follow={ts:new Date().toISOString(),answer:e.target.value};flSave();fLog(x);toast("Follow-up saved.");renderPilot()}return}
});
pilotEl.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.id==="flshare"){const txt=JSON.stringify(FL.map(fPublic),null,1);(navigator.share?navigator.share({title:"Stick Finder fit results",text:txt}):navigator.clipboard.writeText(txt).then(()=>toast("Copied."))).catch(()=>{});return}
});
renderFit();
window.__fit={M,fitMatches,setFT:x=>{Object.assign(FT,x);FT.ed=x.ed||{};FT.lane=null;FT.r=fitCompute(FT.c,FT.a);return FT.r},laneLead,laneRows,FITQ,fitCompute,fitToB};
