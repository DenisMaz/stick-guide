/* ---------- Fit test: a questionnaire that ends in a Fit card and matching sticks ---------- */
/* Draft logic: answers -> player style, length, lie, flex, kick, curve, grip, budget. */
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
const htIn=s=>{const m=String(s||"").match(/(\d)'\s*(\d{1,2})/);return m?(+m[1])*12+(+m[2]):null};
function fitCompute(p,a){const wt=+p.wt||0,pos=p.pos||"",kid=isKid(p);const r={why:[]};
 /* player style */
 const st=a.style==="def"?(a.zone==="point"||a.shot==="slap"?"Stay-at-home D":"Two-way D"):pos==="D"&&(a.zone==="point"||a.shot==="slap")?"Offensive D":a.style==="dangle"?"Dangler":a.style==="pass"?"Playmaker":(a.shot==="slap"||a.zone==="point")?"Power shooter":a.zone==="tight"||a.shot==="snap"?"Sniper":"Two-way player";
 r.style=st;
 /* kick */
 let k=a.shot==="slap"||a.zone==="point"?"mid":a.shot==="snap"||a.zone==="tight"?"low":"hybrid";
 if(a.hands==="close"&&k==="mid")k="lowmid";if(a.hands==="wide"&&k==="low")k="lowmid";
 if(a.shot==="snap"&&a.zone==="tight"&&a.hands!=="wide")k=kid?"low":"ultra";
 if((kid||wt&&wt<100)&&k==="mid")k="lowmid";
 r.kick=k;r.why.push(`${kname(k)} kick: ${(KC.find(x=>x[0]===k)||[,,,""])[3]}`);
 /* length */
 const reach=a.style==="dangle"||a.stance==="low"?"chin":a.style==="def"||a.zone==="point"?"nose":"chin";r.reach=reach;
 let cut=0;if(a.reach==="above")cut=reach==="nose"?1:2;else if(a.reach==="nose"&&reach==="chin")cut=1;else if(a.reach==="below"&&reach==="nose")cut=-1;
 r.cut=cut;const h=htIn(p.ht);
 r.lenTip=cut>0?`about ${cut}" shorter than their current stick`:cut<0?"a bit longer than their current stick (add an extension)":"same length as now";
 /* flex */
 let f=wt?wt/2:null;if(f!=null){if(a.level==="rec"||a.level==="adult")f-=10;else if(a.level==="comp")f-=5;
  if(a.bend==="none"||a.dislike==="stiff")f-=10;if(a.bend==="lot"||a.dislike==="whippy")f+=10;if(a.ice==="4")f+=0;if(kid)f-=5;
  f=f*(1+.03*Math.max(0,cut));f=Math.max(20,Math.min(110,Math.round(f/5)*5))}
 const hi=htIn(p.ht);const sz=wt?sizeFor(wt):null;let cat=hi?(hi<52?"Y":hi<60?"J":hi<66?"I":"S"):(sz?sz.cat:"");
 const RNG={Y:[20,35],J:[30,50],I:[45,65],S:[60,110]};if(f!=null&&cat){const [lo,up]=RNG[cat];if(f<lo){r.note=`${f} flex isn't made in ${catName(cat)}; ${lo} is the softest. A ${catName(cat==="S"?"I":cat==="I"?"J":"Y")} stick with an extension is the other option.`;f=lo}else if(f>up)f=up}
 r.flex=f;r.cat=cat;
 if(f!=null)r.why.push(`${f} flex, after the cut: ${a.bend==="none"||a.dislike==="stiff"?"softer than their weight suggests, because their stick barely bends":a.bend==="lot"||a.dislike==="whippy"?"a bit stiffer, because their stick feels whippy":"about half their weight, then a little softer"}`);
 /* lie */
 let lie=5.5;if(a.stance==="low"||a.contact==="heel")lie=5;if(a.stance==="up"||a.contact==="toe")lie=6;r.lie=lie;
 r.why.push(`Lie ${lie}: ${lie<5.5?"they skate low, so a flatter lie keeps the whole blade on the ice":lie>5.5?"they stand tall, so a higher lie keeps the blade flat":"a standard lie fits their stance"}`);
 /* curve */
 const cv=lie<=5?(a.lift==="control"?"P88":"P88"):a.lift==="control"?"P88":a.lift==="lift"||a.style==="dangle"?"P28":"P92";r.cv=cv;
 r.why.push(`${cv} curve family: ${cv==="P28"?"open toe curve for quick lifts and toe drags":cv==="P88"?"mid curve with a lower lie, easier backhands and control":"the most common mid curve, good at everything"}`);
 r.grip=a.grip==="clear"?"Smooth":a.grip==="grip"?"Grip":"Either";
 r.bud=a.bud||"";r.lvl=a.level==="high"?"elite":a.level==="comp"?"comp":"rec";r.prio=a.prio;return r}
function fitToB(p,r){const o=blank();o.strict=false;if(r.cat)o.cat=r.cat;if(r.flex)o.flex=`${r.flex-5}-${r.flex+5}`;o.kick=r.kick;if(r.cv){const c=parse(r.cv);if(c.cc!=null){o.cc=c.cc;o.cn=c.cn;o.cb=c.cb}}if(r.bud)o.bud=r.bud;o.lvl=r.lvl;if(p.pos==="F"||p.pos==="D")o.pos=p.pos;return o}
let fitStep=0,fitA={};
function fitView(){const p=curP();if(!p)return noPlayer();
 if(fitStep>=FITQ.length||fitStep<0&&p.fit){const r=p.fit&&p.fit.r;if(!r){fitStep=0;return fitView()}return fitResult(p,r)}
 if(fitStep<0)fitStep=0;const q=FITQ[fitStep];const n=fitStep+1;
 return `<div class="wrap ob"><div class="dots" aria-label="${t("Question {n} of {t}",{n,t:FITQ.length})}" style="grid-template-columns:repeat(${FITQ.length},1fr)">${FITQ.map((_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</div>
 <p class="mut sm" style="margin:6px 2px 0">${t("Fit test")} · ${n}/${FITQ.length}</p><h1 style="font-size:26px">${t(q.q)}</h1>
 <div class="opts" style="margin-top:14px">${q.o.map(([v,l])=>`<button type="button" class="opt" data-fa="${v}" aria-pressed="${fitA[q.k]===v}"><div><b>${t(l)}</b></div></button>`).join("")}</div>
 <div class="obnav"><button class="btn ghost" type="button" data-fb="1">${t("Back")}</button><button class="btn ghost" type="button" data-fs="1" style="flex:1">${t("Skip")}</button></div></div>`}
function fitResult(p,r){const keep=[B,live,P];B=fitToB(p,r);live={};P=B;const res=results();const L=(res.exact.length>=3?res.exact:res.all).slice(0,5);[B,live,P]=keep;
 const tl=x=>esc(x);
 return `<div class="wrap" style="padding-top:14px"><div class="kick">${t("{n}'s Fit card",{n:esc(pname(p))})} · ${fmtD(p.fit.d)}</div><div class="kick" style="margin-top:10px">${t("Plays like a")}</div><h1 class="pname" style="font-size:clamp(48px,14vw,72px)">${t(r.style)}</h1>
 <div class="stage">${stickSvg(r.kick,{anim:true,bg:"#1b1b1b"})}</div>
 <div class="g2b" style="margin-top:0"><div><b>${r.flex||"–"}</b><span>${t("Flex")}</span></div><div><b>${tl(kname(r.kick))}</b><span>${t("Kick")}</span></div><div><b>${tl(r.cv)}</b><span>${t("Curve")}</span></div><div><b>${r.lie}</b><span>${t("Lie")}</span></div><div><b>${t(r.reach==="nose"?"Nose":"Chin")}</b><span>${t("Length in skates")}</span></div><div><b>${r.cat?catName(r.cat):"–"}</b><span>${t("Size")}</span></div></div>
 <button class="cta" type="button" id="fitplan" style="margin-top:18px">${t("Use this as {n}'s stick plan",{n:esc(pname(p))})}</button>
 <div class="sec"><h2>${t("Why")}</h2></div><ul style="padding-left:18px;margin:0;color:#CFCFCF;font-size:15px">${r.why.map(x=>`<li style="margin-bottom:6px">${esc(x)}</li>`).join("")}${r.note?`<li>${esc(r.note)}</li>`:""}<li>${t("Length")}: ${t("top of the stick at the {z} in skates",{z:t(r.reach==="nose"?"nose":"chin")})}, ${esc(r.lenTip)}.</li></ul>
 <div class="sec"><h2>${t("Sticks that fit")}</h2></div>${L.map(pickRow).join("")}
 <button class="btn ghost full" type="button" id="fitredo" style="margin-top:14px">${t("Retake the Fit test")}</button></div>`}
function fitClick(e){const b=e.target.closest("[data-fa],[data-fb],[data-fs],#fitplan,#fitredo,#fitgo");if(!b)return false;const p=curP();
 if(b.id==="fitgo"){fitStep=p&&p.fit?-1:0;fitA=p&&p.fit?Object.assign({},p.fit.a):{};go("fit");return true}
 if(b.id==="fitredo"){fitStep=0;fitA={};render();scrollTo(0,0);return true}
 if(b.id==="fitplan"){const r=p.fit.r;p.plan={cat:r.cat,fx:String(r.flex||""),cv:r.cv,kick:r.kick};p.cv=r.cv;saveS();toast(t("Saved as the stick plan."));findFor(p);return true}
 if(b.dataset.fb){if(fitStep===0){go("home");return true}fitStep--;render();return true}
 const next=()=>{fitStep++;if(fitStep>=FITQ.length){p.fit={d:today(),a:Object.assign({},fitA),r:fitCompute(p,fitA)};saveS()}render();scrollTo(0,0)};
 if(b.dataset.fs){next();return true}
 if(b.dataset.fa){fitA[FITQ[fitStep].k]=b.dataset.fa;setTimeout(next,120);document.querySelectorAll("[data-fa]").forEach(x=>x.setAttribute("aria-pressed",x===b));return true}
 return false}
Object.assign(FR,{"What level do they play?":"À quel niveau joue-t-il?","House league or rec":"Récréatif","Competitive (A, AA, AAA)":"Compétitif (A, AA, AAA)","Junior, college or higher":"Junior, collégial ou plus","Adult rec or beer league":"Adulte, ligue de garage","How often are they on the ice (or the floor)?":"À quelle fréquence joue-t-il?","Once a week or less":"Une fois par semaine ou moins","2 or 3 times a week":"2 ou 3 fois par semaine","4 times a week or more":"4 fois par semaine ou plus","Where do most of their shots come from?":"D'où viennent la plupart de ses tirs?","In tight, around the net":"Près du filet","The slot, off the rush":"L'enclave, en montée","The point or the blue line":"La pointe, la ligne bleue","All over":"De partout","Which shot do they use the most?":"Quel tir utilise-t-il le plus?","Quick wristers and snapshots":"Tirs du poignet rapides et tirs secs","Hard wristers from distance":"Tirs du poignet puissants de loin","Slapshots and one-timers":"Lancers frappés et tirs sur réception","A bit of everything":"Un peu de tout","When they shoot, how far apart are their hands?":"Quand il tire, quel est l'écart entre ses mains?","Close together, bottom hand high":"Rapprochées, main du bas haute","Medium":"Moyen","Wide apart, bottom hand low":"Écartées, main du bas basse","On a hard wrister, does their stick bend?":"Sur un tir du poignet fort, son bâton plie-t-il?","Yes, a lot. It feels whippy":"Oui, beaucoup. Trop mou","A bit, it feels right":"Un peu, c'est parfait","Barely. It feels like a board":"À peine. Comme une planche","Not sure":"Je ne sais pas","What are they known for?":"Pour quoi est-il reconnu?","Dangles and toe drags":"Feintes et toe drags","Passing and setting up plays":"Passes et jeux","Shooting and scoring":"Tirer et marquer","Defending and clearing the puck":"Défendre et dégager","How do they skate with the puck?":"Comment patine-t-il avec la rondelle?","Low, knees deeply bent":"Bas, genoux bien pliés","Normal":"Normal","Fairly upright":"Assez droit","With the puck in their stance, which part of the blade touches the ice?":"En position avec la rondelle, quelle partie de la lame touche la glace?","The heel (toe is up)":"Le talon (pointe levée)","The whole blade, flat":"Toute la lame, à plat","The toe (heel is up)":"La pointe (talon levé)","In skates, where does their current stick reach?":"En patins, jusqu'où monte son bâton actuel?","Below the chin":"Sous le menton","The chin":"Le menton","The nose":"Le nez","Above the nose":"Au-dessus du nez","What do they want from the blade?":"Que veut-il de la lame?","Lift the puck easily (more open)":"Soulever la rondelle facilement (plus ouverte)","Control and backhands (more closed)":"Contrôle et revers (plus fermée)","Not sure, the most common one":"Je ne sais pas, la plus courante","Grip or smooth shaft?":"Fini adhérent ou lisse?","Grip (tacky)":"Adhérent","Smooth (no grip)":"Lisse","No preference":"Aucune préférence","What matters most in the next stick?":"Qu'est-ce qui compte le plus pour le prochain bâton?","Lightest and quickest feel":"Le plus léger et vif","Lasts longer":"Durer plus longtemps","Best value for the money":"Le meilleur rapport qualité-prix","A good balance":"Un bon équilibre","What bugged them about their last stick?":"Qu'est-ce qui le dérangeait dans son dernier bâton?","Too stiff":"Trop rigide","Too whippy":"Trop mou","Too long or short":"Trop long ou trop court","Broke too fast":"Brisé trop vite","Nothing really":"Rien de spécial","Budget for the next stick?":"Budget pour le prochain bâton?","Under $150":"Moins de 150 $","$150 to $250":"150 à 250 $","$250 to $350":"250 à 350 $","$350 and up":"350 $ et plus","Question {n} of {t}":"Question {n} de {t}","Fit test":"Test d'ajustement","{n}'s Fit card":"Fiche d'ajustement de {n}","Player style":"Style de joueur","Sniper":"Franc-tireur","Playmaker":"Fabricant de jeux","Dangler":"Manieur","Power shooter":"Tireur puissant","Two-way player":"Joueur complet","Offensive D":"Défenseur offensif","Stay-at-home D":"Défenseur défensif","Two-way D":"Défenseur complet","Lie":"Angle (lie)","Nose":"Nez","Chin":"Menton","nose":"nez","chin":"menton","Length in skates":"Longueur en patins","Grip":"Fini","Smooth":"Lisse","Either":"Au choix","Length":"Longueur","top of the stick at the {z} in skates":"haut du bâton au {z} en patins","Use this as {n}'s stick plan":"Utiliser comme plan bâton de {n}","Sticks that fit":"Bâtons qui conviennent","Retake the Fit test":"Refaire le test","Saved as the stick plan.":"Enregistré comme plan bâton.","Take the Fit test":"Faire le test d'ajustement","15 questions, 3 minutes. Get the flex, kick, curve, lie and length that fit.":"15 questions, 3 minutes. Obtenez le flex, la flexion, la courbe, l'angle et la longueur qui conviennent.","See the Fit card":"Voir la fiche d'ajustement"});
Object.assign(FR,{"Find {n}'s next stick":"Trouver le prochain bâton de {n}","Plays like a":"Joue comme un","In use":"En usage","warranty: {n} days left":"garantie : {n} jours restants","warranty ended":"garantie terminée","Side by side, 2 or 3 sticks":"Côte à côte, 2 ou 3 bâtons","Start":"Commencer","Lowest price":"Meilleur prix","All specs":"Toutes les caractéristiques","Why":"Pourquoi","kick":"point de flexion","Fit card":"Fiche Fit"});
Object.assign(FR,{"Track its warranty and how long it lasts.":"Suivez sa garantie et sa durée de vie."});
