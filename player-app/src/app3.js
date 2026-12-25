/* ---------- shared bits for the views ---------- */
let kSel=null,sf="",sfb="",delArm=false;
Object.assign(FR,{"Find a stick":"Trouver un bâton","Closest pick":"Choix le plus proche","Price":"Prix","Kick":"Flexion","Sizes":"Grandeurs","Curves available":"Courbes offertes","Flex by size":"Flex par grandeur","Shaft":"Tige","Blade":"Lame","Notes":"Notes","I have this stick":"J'ai ce bâton","In compare":"Dans la comparaison","Kick not verified":"Flexion non vérifiée","It broke":"Il a brisé","Days in use":"Jours d'utilisation","Warranty ended":"Garantie terminée","Add {n}'s stick":"Ajouter le bâton de {n}","Learn the basics":"Les bases","Time to size up":"Temps de grandir","Flex looks too stiff":"Flex trop rigide","Warranty ends in {n} days":"La garantie finit dans {n} jours","Broke inside the warranty":"Brisé pendant la garantie","Open claim kit":"Ouvrir le dossier","Check now":"Vérifier","Growth check due":"Suivi de croissance à faire","Kids change size fast. Update height and weight so the flex and size stay right.":"Les jeunes grandissent vite. Mettez à jour la taille et le poids pour garder la bonne grandeur et le bon flex.","Games":"Matchs","No sticks yet":"Aucun bâton","Add the stick {n} uses now to track its warranty and how long it lasts.":"Ajoutez le bâton actuel de {n} pour suivre sa garantie et sa durée.","Sticks this season":"Bâtons cette saison","Spent this season":"Dépensé cette saison","Saved sticks":"Bâtons sauvegardés","Tap ♡ on any stick to save it here.":"Touchez ♡ sur un bâton pour le garder ici.","Tried it":"Essayé","Target price":"Prix visé","Remove":"Retirer","Model":"Modèle","Other or older stick":"Autre bâton ou plus ancien","Stick name":"Nom du bâton","Where bought":"Acheté où","Warranty days":"Jours de garantie","Serial number (white sticker)":"Numéro de série (autocollant blanc)","Ended on":"Terminé le","What happened":"Ce qui est arrivé","Rating":"Note","Take or choose a photo":"Prendre ou choisir une photo","Copy claim text":"Copier le texte de réclamation","Copied.":"Copié.","Saved.":"Enregistré.","Settings":"Réglages","Player profile":"Profil du joueur","Team":"Équipe","Shot":"Tir","Guardian":"Tuteur","Switch player":"Changer de joueur","Privacy":"Confidentialité","Tap again to delete everything":"Touchez encore pour tout supprimer","Everything was deleted.":"Tout a été supprimé.","Which kick for which player":"Quelle flexion pour quel joueur","Best":"Idéal","Also good":"Aussi bon","Avoid":"À éviter","NHL players who use it":"Joueurs de la LNH qui l'utilisent","Good for":"Bon pour","Watch out":"Attention","Find sticks with this kick":"Trouver des bâtons avec cette flexion","Type a curve, like P92 or P29":"Écrivez une courbe, comme P92 ou P29","Search sticks":"Chercher des bâtons","How to size a stick":"Comment choisir la grandeur","Age":"Âge","Weight":"Poids","Cutting":"Couper","Length":"Longueur","Sources":"Sources","Clear all":"Tout effacer","Show more":"Voir plus","No stick ticks every box. These are the closest.":"Aucun bâton ne coche toutes les cases. Voici les plus proches.","{n} matches":"{n} résultats","Fits {n}":"Convient à {n}","Not in {n}'s size and flex":"Pas dans la grandeur et le flex de {n}"});
const kickTag=m=>m.k==="unknown"?`<span class="tag">${t("Kick not verified")}</span>`:`<span class="tag k" style="--kc:${KCOL[m.k]}">${esc(kname(m.k))}</span>`;
const sizesTxt=m=>m.cats.map(c=>CATS[c]).join(" · ");
const lname=x=>{const m=byKey[x.mk];return m?nmOf(m):([x.ob,x.on].filter(Boolean).join(" ")||t("Stick"))+(x.oy?` (${x.oy})`:"")};
const lmodel=x=>byKey[x.mk]||null;
const cmpBtn=m=>{const on=cmpSel.includes(m.id);return `<button type="button" class="btn ghost" data-cmp="${m.id}" aria-pressed="${on}">${cmpLbl(on)}</button>`};
const fxText=m=>{const f=m.fx||{};const o=["S","I","J","Y"].filter(k=>f[k]&&f[k].length).map(k=>`${CATS[k]} ${f[k].join(", ")}`);return o.length?esc(o.join(" · ")):"–"};
function reasons(m,s){const out=[],seen=new Set();s.why.forEach(([c,x])=>{if(!seen.has(x)){seen.add(x);out.push([c,x])}});
 if(!P.kick&&!P.shot&&m.k!=="unknown"){const kc=KC.find(k=>k[0]===m.k);if(kc)out.push(["i",`${kname(m.k)} kick: ${kc[3]}`])}
 return out.slice(0,4)}
function profileToB(p){const o=blank();o.strict=false;
 if(p.wt){o.wt=String(+p.wt||"");const sz=sizeFor(p.wt,p.cut);if(sz)o.cat=sz.cat}
 if(p.shot&&p.shot!=="unsure")o.shot=p.shot;if(isKid(p)||p.kid)o.lvl="comp";if(p.pos==="F"||p.pos==="D")o.pos=p.pos;
 if(p.cv){const c=parse(p.cv);if(c.cc!=null){o.cc=c.cc;o.cn=c.cn;o.cb=c.cb}}
 const pl=p.plan;if(pl&&pl.cat!==undefined){if(pl.cat)o.cat=pl.cat;if(pl.fx)o.flex=`${pl.fx}-${pl.fx}`;if(pl.cv){const c=parse(pl.cv);if(c.cc!=null){o.cc=c.cc;o.cn=c.cn;o.cb=c.cb}}if(pl.kick){o.kick=pl.kick;o.shot=null}}
 const fav=pLocker(p).filter(x=>+x.r>=4&&byKey[x.mk]).sort((a,b)=>(+b.r)-(+a.r))[0];
 if(fav)o.ref=String(M.indexOf(byKey[fav.mk]));return o}
const findFor=p=>{B=p?profileToB(p):blank();live={};shown=10;save();go("find")};
function fitFor(m,p){if(!p||!p.wt)return null;const sz=sizeFor(p.wt,p.cut);if(!sz)return null;const fx=(m.fx&&m.fx[sz.cat])||[];if(!m.cats.includes(sz.cat))return {ok:false};const hit=fx.filter(f=>f>=sz.lo-5&&f<=sz.hi+5);return {ok:!!hit.length||!fx.length,fx:hit,cat:sz.cat}}
function pickRow(x){const m=x.m;return `<div class="pick" role="button" tabindex="0" data-open="${m.id}">${x.s&&x.s.pct!=null?`<span class="pct">${x.s.pct}%</span>`:`<span class="pct" style="background:var(--card2);color:var(--ink)">${esc(m.pl)}</span>`}<div><b>${esc(nmOf(m))}</b><div class="tags">${kickTag(m)}<span class="tag">${esc(m.pl)}</span><span class="tag">${sizesTxt(m)}</span></div></div>${heartBtn(m)}</div>`}

/* ---------- alerts: warranty, outgrow, too stiff, growth ---------- */
function alertsFor(p){const out=[];if(!p)return out;const sz=sizeFor(p.wt,p.cut);
 pLocker(p).forEach(x=>{const n=esc(lname(x));
  if(x.st==="brk"&&brokeInWarranty(x)&&!x.cl)out.push(["red","warn",t("Broke inside the warranty"),`${n}: ${t("most brands replace it once with the receipt and serial sticker.")}`,`data-claim="${x.id}"`,t("Open claim kit")]);
  if(x.st!=="cur")return;
  const wl=warrLeft(x);if(wl!=null&&wl>=0&&wl<=7)out.push(["","shield",t("Warranty ends in {n} days",{n:wl}),`${n}: ${t("check the blade and shaft for cracks now, while it's still covered.")}`,`data-edit="${x.id}"`,t("Check now")]);
  if(sz&&x.size&&CATORD[sz.cat]>CATORD[x.size])out.push(["blue","grow",t("Time to size up"),`${esc(pname(p))} ${t("is {w} lb now, which is {c} size. The {s} is {o}.",{w:p.wt,c:catName(sz.cat),s:n,o:catName(x.size)})}`,`data-go="guide"`,t("Learn")]);
  else if(sz&&+x.fx&&+x.fx>sz.hi+10)out.push(["","warn",t("Flex looks too stiff"),`${t("{f} flex is stiff for {w} lb. Most players that size use {lo}–{hi}.",{f:x.fx,w:p.wt,lo:sz.lo,hi:sz.hi})}`,`data-go="guide"`,t("Learn")])});
 if(p.kid||isKid(p)){const g=(p.growth||[]).slice(-1)[0];const ds=g?daysSince(g.d):999;if(ds>90)out.push(["blue","grow",t("Growth check due"),t("Kids change size fast. Update height and weight so the flex and size stay right."),`data-go="me"`,t("Update")])}
 return out}
const alertHtml=a=>`<div class="alert ${a[0]}">${ic(a[1],22)}<div style="flex:1"><b>${a[2]}</b>${a[3]}<button type="button" class="go" style="display:block;margin:6px 0 0;padding:4px 0;text-decoration:underline" ${a[4]}>${a[5]} →</button></div></div>`;
function seasonStats(p){const s=season();const L=pLocker(p);const inS=L.filter(x=>x.d&&x.d>=s.start&&x.d<=s.end);const spent=inS.reduce((a,x)=>a+(+x.pp||0),0);const lives=L.map(lifeDays).filter(v=>v!=null&&v>=0);const avg=lives.length?Math.round(lives.reduce((a,b)=>a+b,0)/lives.length):null;return {label:s.label,n:inS.length,spent,avg}}
const seasonHtml=ss=>`<div class="season"><div><b>${ss.n}</b>${t("Sticks")}</div><div><b>${ss.spent?money(ss.spent):"–"}</b>${t("Spent")}</div><div><b>${ss.avg!=null?ss.avg+"d":"–"}</b>${t("Avg life")}</div></div>`;
function bagItem(x){const m=lmodel(x);const wl=warrLeft(x);const ds=daysSince(x.d);
 return `<div class="card lk" style="--kc:${KCOL[(m&&m.k)||x.ok]||"var(--line)"}"><div class="item">${wl!=null&&wl>0&&x.st==="cur"?ringSvg(wl,+x.wd||30):""}<div><b>${esc(lname(x))}</b><div class="tags">${x.size?`<span class="tag">${catName(x.size)}</span>`:""}${x.fx?`<span class="tag">${esc(x.fx)} flex</span>`:""}${x.cv?`<span class="tag">${esc(x.cv.toUpperCase())}</span>`:""}${ds!=null?`<span class="tag">${ds} ${t("days")}</span>`:""}${x.st==="bak"?`<span class="tag">${t("Backup")}</span>`:""}</div></div></div>
 <div class="row" style="margin-top:12px"><button class="btn ghost" type="button" data-edit="${x.id}">${t("Edit")}</button><button class="btn ghost" type="button" data-broke="${x.id}">${t("It broke")}</button></div></div>`}

/* ---------- home ---------- */
function homeView(){const p=curP();
 if(!p)return `<section class="hero"><div class="wrap"><h1>${t("Your hockey sticks, sorted.")}</h1><p>${t("Players and hockey parents")}</p></div></section><div class="wrap lift"><div class="card"><p style="margin-top:0">${t("Add a player to get picks, warranty reminders and size checks.")}</p><button class="cta" type="button" id="addp">${t("Add a player")} ${ic("plus")}</button></div>${learnTiles()}</div>`;
 const age=ageOf(p),AS=activeSeasons(p),st=AS[0]||{},pts=sPts(st);const al=alertsFor(p);const bag=pLocker(p).filter(x=>x.st==="cur"||x.st==="bak");
 let picks="";{const keep=[B,live,P];B=profileToB(p);live={};P=B;const r=results();const L=(r.exact.length>=3?r.exact:r.all).slice(0,3);picks=L.map(pickRow).join("");[B,live,P]=keep}
 const ss=seasonStats(p);const wl=S.wish.filter(w=>w.pid===p.id);
 const sub=[p.pos==="D"?t("Defence"):p.pos==="F"?t("Forward"):"",age!=null?`${age} ${t("yrs")}`:"",p.hand?`${t("Shoots")} ${t(p.hand==="R"?"Right":"Left").toLowerCase()}`:"",p.team||""].filter(Boolean).join(" · ");
 const pl=planOf(p);const cur=bag.find(x=>x.st==="cur");const cm=cur&&lmodel(cur);const fr=p.fit&&p.fit.r;
 const stK=(cm&&cm.k)||(cur&&cur.ok)||pl.kick||(fr&&fr.kick)||"low";
 const kick=[sub,st.name||""].filter(Boolean).join(" · ");
 const li=x=>{const m=lmodel(x);const wl=warrLeft(x);const ds=daysSince(x.d);const det=[x.st==="bak"?t("Backup"):t("In use"),ds!=null?`${ds} ${t("days")}`:"",x.fx?`${esc(x.fx)} flex`:"",x.cv?esc(x.cv.toUpperCase()):"",wl!=null&&x.st==="cur"?(wl>0?t("warranty: {n} days left",{n:wl}):t("warranty ended")):""].filter(Boolean).join(" · ");
  return `<div class="li"><div><b>${esc(lname(x))}</b><em>${det}</em></div><div style="display:flex;gap:6px;flex:none"><button class="tag" type="button" data-broke="${x.id}" style="min-height:32px">${t("It broke")}</button><button class="tag" type="button" data-edit="${x.id}" style="min-height:32px">${t("Edit")}</button></div></div>`};
 return `<div class="wrap" style="padding-top:14px"><div class="kick">${esc(kick)}</div><h1 class="pname">${esc(p.name)}</h1>
 <div class="stage">${stickSvg(stK,{anim:true,bg:"#1b1b1b"})}</div>
 <div class="trio"><button type="button" data-go="me"><b>${esc(pl.fx||"–")}</b><span>${t("Flex")}</span></button><button type="button" data-go="me"><b>${esc(pl.cv||"–")}</b><span>${t("Curve")}</span></button><button type="button" data-go="me"><b style="font-size:${(kname(pl.kick)||"").length>7?20:28}px">${esc(pl.kick?kname(pl.kick):"–")}</b><span>${t("Kick")} · ${pl.cat?catName(pl.cat):t("Size")}</span></button></div>
 <button class="cta" type="button" id="findnext" style="margin-top:18px">${t("Find {n}'s next stick",{n:esc(pname(p))})}</button>
 ${al.length?`<div style="margin-top:16px">${al.map(alertHtml).join("")}</div>`:""}
 <div style="margin-top:8px">${fr?`<button class="li" type="button" id="fitgo"><div><b>${t(fr.style)}</b><em>${t("Fit card")} · ${fr.flex||"–"} flex · ${esc(kname(fr.kick))} · ${esc(fr.cv)} · ${t("Lie")} ${fr.lie}</em></div><span class="tag g">${t("Fit card")}</span></button>`:`<button class="li" type="button" id="fitgo"><div><b>${t("Take the Fit test")}</b><em>${t("15 questions, 3 minutes. Get the flex, kick, curve, lie and length that fit.")}</em></div><span class="tag g">${t("Start")}</span></button>`}
 ${bag.map(li).join("")}
 ${bag.length?`<button class="li" type="button" data-add="1"><div><b>${t("Add a stick")}</b><em>${t("Track its warranty and how long it lasts.")}</em></div><span class="tag">+</span></button>`:`<button class="li" type="button" data-add="1"><div><b>${t("Add {n}'s stick",{n:esc(pname(p))})}</b><em>${t("Add the stick {n} uses now to track its warranty and how long it lasts.",{n:esc(pname(p))})}</em></div><span class="tag">+</span></button>`}
 <button class="li" type="button" data-go="compare"><div><b>${t("Compare sticks")}</b><em>${t("Side by side, 2 or 3 sticks")}</em></div><span class="tag">⇄</span></button></div>
 <div class="sec"><h2>${esc(st.name||t("This season"))}</h2><button type="button" data-go="me">${AS.length>1?`+${AS.length-1} ${t("other season(s)")}`:t("Edit")}</button></div>
 <div class="trio q"><div><b>${+st.gp||0}</b><span>${t("Games")}</span></div><div><b>${+st.g||0}</b><span>${t("Goals")}</span></div><div><b>${+st.a||0}</b><span>${t("Assists")}</span></div><div><b style="color:var(--red)">${pts}</b><span>${t("Points")}</span></div></div>
 <div class="sec"><h2>${t("Picks for {n}",{n:esc(pname(p))})}</h2><button type="button" id="findnext2">${t("See all")}</button></div>${picks}
 ${wl.length?`<div class="sec"><h2>${t("Wishlist")}</h2><button type="button" data-go="wish">${t("See all")}</button></div>${wl.slice(0,2).map(w=>byKey[w.mk]?pickRow({m:byKey[w.mk]}):"").join("")}`:""}
 <div class="sec"><h2>${t("This season")}</h2><button type="button" data-go="locker">${t("Locker")}</button></div>${seasonHtml(ss)}
 ${learnTiles()}</div>`}
const learnTiles=()=>`<div class="sec"><h2>${t("Learn the basics")}</h2><button type="button" data-go="learn">${t("See all")}</button></div><div class="tiles">
 <button class="tile" type="button" data-go="kick">${ic("learn")}<b>${t("Kick points")}</b><span>${t("Where a stick bends, and who it suits")}</span></button>
 <button class="tile" type="button" data-go="guide">${ic("grow")}<b>${t("Buying guide")}</b><span>${t("Size, flex, length and warranty")}</span></button>
 <button class="tile" type="button" data-go="curves">${ic("arrow")}<b>${t("Curves")}</b><span>${t("Match a blade across brands")}</span></button>
 <button class="tile" type="button" data-go="sticks">${ic("find")}<b>${t("All sticks")}</b><span>${M.length} ${t("models")}</span></button></div>`;

/* ---------- find ---------- */
function findView(){P=merge(B,live);const p=curP();const cs=chipList(B);const cur=p&&pLocker(p).find(x=>x.st==="cur"&&byKey[x.mk]);
 const sug=[];if(p)sug.push(["prof",t("Use {n}'s profile",{n:esc(pname(p))})]);if(cur)sug.push(["cur",t("Like my current stick")]);
 sug.push(["q:under $200",t("Under $200")],["q:older model on sale",t("Best deal")],["q:quick release",t("Quick release")],["q:heavy shot one timers",t("Heavy shot")],["q:low kick",t("Low kick")],["q:mid kick",t("Mid kick")]);
 return `<div class="wrap" style="padding-top:8px"><div class="sec" style="margin:6px 2px 12px"><h1 style="font-size:26px">${t("Find a stick")}</h1><button type="button" data-go="compare">⇄ ${t("Compare sticks")}</button></div>
 <form class="search" id="qf" role="search"><input id="q" enterkeyhint="search" autocomplete="off" aria-label="${t("Type or say what you're looking for")}" placeholder="${t("e.g. 12 yrs, 90 lb, quick shot, under $200")}"><button class="ib" type="button" id="mic" aria-label="${t("Speak")}">${ic("mic")}</button><button class="ib go" type="submit" id="qgo" aria-label="${t("Search")}">${ic("send")}</button></form>
 <div class="sugs">${sug.map(([k,l])=>`<button class="sug" type="button" data-sug="${esc(k)}">${l}</button>`).join("")}</div>
 ${cs.length?`<div class="chips">${cs.map(([k,l])=>[k,k==="bud"?budTxt(B.bud):l]).map(([k,l])=>`<button class="chip" type="button" data-rm="${k}" aria-label="Remove ${esc(l)}">${esc(l)} ${ic("x",14,2.6)}</button>`).join("")}<button class="chip live" type="button" id="clr">${t("Clear all")}</button></div>`:""}
 <div id="out">${outHtml()}</div></div>`}
function outHtml(){P=merge(B,live);
 if(!anySet())return `<div class="helpers"><div class="hint"><h4>${t("Try saying")}</h4><p style="margin:6px 0 0">“${t("12 year old forward, 95 pounds, quick release, under 200")}”</p></div><div class="hint"><h4>${t("Or")}</h4><p style="margin:6px 0 0">“${t("Something like my Vapor but cheaper")}”</p></div><button class="btn ghost full" type="button" data-go="sticks">${t("Browse all sticks")}</button></div>`;
 const r=results();const ex=r.exact.length>0;const list=ex&&B.strict!==false?r.exact:(ex?r.all:r.all);const L=(B.strict!==false&&ex)?r.exact:r.all;const top=L[0];if(!top)return "";const m=top.m;const p=curP();const fit=fitFor(m,p);
 return `${!ex?`<div class="alert">${ic("warn")}<div>${t("No stick ticks every box. These are the closest.")}</div></div>`:""}
 <div class="rhead"><h2>${ex?t("Best pick"):t("Closest pick")}</h2><span class="mut sm">${t("{n} matches",{n:ex?r.exact.length:r.all.length})}</span></div>
 <article class="best"><div style="display:flex;gap:8px;align-items:flex-start"><div style="flex:1"><span class="lbl">${top.s.pct}% ${t("match")}</span><h3>${esc(nmOf(m))}</h3><div class="meta">${esc(m.pl)} · ${esc(ptx(m))}</div></div>${heartBtn(m)}</div>
 <div class="tags">${kickTag(m)}<span class="tag">${sizesTxt(m)}</span>${fit?`<span class="tag ${fit.ok?"g":"r"}">${fit.ok?t("Fits {n}",{n:esc(pname(p))}):t("Not in {n}'s size and flex",{n:esc(pname(p))})}</span>`:""}</div>
 ${stickSvg(m.k,{anim:true,ink:"#fff",bg:"#0E2A47"})}
 <ul>${reasons(m,top.s).map(([c,x])=>`<li class="${c==="n"?"n":""}">${c==="y"?"✓":c==="n"?"✗":"·"} ${esc(x)}</li>`).join("")}</ul>
 ${availHtml(m,true)}<div class="row" style="margin-top:12px"><button class="btn" type="button" data-open="${m.id}">${t("Details")}</button></div></article>
 ${L.length>1?`<div class="rhead"><h2>${t("Also great")}</h2>${r.exact.length&&r.exact.length<r.all.length?`<button class="link" type="button" id="tog">${B.strict!==false?t("Show close matches"):t("Exact matches only")}</button>`:""}</div>${L.slice(1,shown).map(pickRow).join("")}${L.length>shown?`<button class="btn ghost more" type="button" id="more">${t("Show more")}</button>`:""}`:""}`}
const RM={ref:p=>p.ref=null,flex:p=>p.flex=null,brand:p=>p.brand=[],bud:p=>p.bud=null,cc:p=>{p.cc="";p.cn=""},kick:p=>{p.kick=null;p.kfrom=null},cat:p=>p.cat=null,wt:p=>{p.wt="";p.cut=null},cut:p=>p.cut=null,shot:p=>p.shot=null,pos:p=>p.pos=null,lvl:p=>p.lvl=null,age:p=>p.age=null};
const redrawOut=()=>{const o=$("out");if(o)o.innerHTML=outHtml()};
function commitQ(txt){if(!txt||!txt.trim())return;const o=parse(txt);if(o.bud&&RG().c==="US")o.bud=o.bud.split("-").map(Number).map(n=>n>=9999?n:Math.round(n/USDF)).join("-");B=merge(B,o);if(B.strict==null)B.strict=true;live={};shown=10;save();render();
 if(o._left&&o._left.length&&!Object.keys(o).filter(k=>k!=="_left").length)toast(t("Didn't catch that. Try weight, age, shot or budget."))}
function bindFind(){const f=$("qf");f.onsubmit=e=>{e.preventDefault();commitQ($("q").value)};
 $("q").oninput=e=>{live=e.target.value.trim().length>2?parse(e.target.value):{};redrawOut()};
 $("mic").onclick=startVoice}

/* ---------- stick detail + compare ---------- */
function openDetail(m){const p=curP();const fit=fitFor(m,p);const kp=KP[m.k];const bo=bestOffer(m);
 openSheet(nmOf(m),`<div class="kick" style="margin-top:-4px">${esc(m.b)}${m.yr?" · "+esc(m.yr):""}</div>
 <div class="stage">${stickSvg(m.k,{anim:true,bg:"#1b1b1b"})}</div>
 <div class="tags" style="margin-top:12px">${m.k!=="unknown"?`<span class="tag g">${esc(kname(m.k))} ${t("kick")}</span>`:""}${fit?`<span class="tag ${fit.ok?"":"r"}">${fit.ok?t("Fits {n}",{n:esc(pname(p))}):t("Not in {n}'s size and flex",{n:esc(pname(p))})}</span>`:""}<span class="tag">${sizesTxt(m)}</span></div>
 ${kp?`<p style="margin:12px 0 0;color:#CFCFCF">${esc(kp.bend)}</p>`:""}
 <div class="g2b"><div><b>${bo?esc(fmtCur(bo.price,bo.cur)):esc(m.pl)}</b><span>${bo?t("Lowest price"):t("Price")} · ${esc(ptx(m))}</span></div><div><b>${fit&&fit.ok&&fit.fx&&fit.fx.length?esc(fit.fx.join(" / ")):esc((m.cv&&m.cv.length)||"–")}</b><span>${fit&&fit.ok&&fit.fx&&fit.fx.length?`${catName(fit.cat)} flex`:t("Curves available")}</span></div></div>
 ${availHtml(m)}
 <div class="row" style="margin-top:12px"><button class="btn pri" type="button" data-wish="${esc(mkey(m))}" aria-pressed="${inWish(m)}">${inWish(m)?"♥ "+t("Saved"):"♡ "+t("Save")}</button><button class="btn ghost" type="button" data-add="${esc(mkey(m))}">${t("I have this stick")}</button></div>
 <details class="wd" style="margin-top:14px"><summary>${t("All specs")}</summary><dl><dt>${t("Flex by size")}</dt><dd>${fxText(m)}</dd><dt>${t("Curves available")}</dt><dd>${m.cv&&m.cv.length?esc(m.cv.join(", ")):"–"}</dd><dt>${t("Kick")}</dt><dd>${esc(m.kick)}</dd><dt>${t("Shaft")}</dt><dd>${esc(m.shaft)}</dd><dt>${t("Blade")}</dt><dd>${esc(m.blade)}</dd><dt>${t("Notes")}</dt><dd>${esc(m.other)}</dd><dt>${t("Status")}</dt><dd>${esc(m.st)}</dd></dl></details>`)}
function renderCmpBar(){$("cbar").hidden=true}
const cmpLbl=on=>on?"✓ "+t("Comparing"):"+ "+t("Compare");

function cmpBody(ms){const p=curP();const pl=p?planOf(p):{};const n=ms.length;
 const fits=ms.map(m=>fitFor(m,p));const cheap=ms.reduce((a,m)=>(m.pn||9999)<(a.pn||9999)?m:a);
 const cvOK=m=>pl.cv&&(m.cv||[]).some(c=>{const g=CEQ.find(g=>g.includes(pl.cv));return g?g.includes(c):c===pl.cv});
 const kickWin=m=>pl.kick?m.k===pl.kick:(p&&p.shot&&SHOTFIT[p.shot]?SHOTFIT[p.shot].includes(m.k):false);
 const take=[];take.push(`💲 <b>${esc(nmOf(cheap))}</b> ${t("usually costs the least")}.`);
 if(p&&p.wt){const ok=ms.filter((m,i)=>fits[i]&&fits[i].ok);take.push(ok.length===n?`✓ ${t("All of them come in {n}'s size and flex.",{n:esc(pname(p))})}`:ok.length?`✓ ${t("Only {s} come(s) in {n}'s size and flex.",{s:ok.map(m=>"<b>"+esc(nmOf(m))+"</b>").join(", "),n:esc(pname(p))})}`:`✗ ${t("None come in {n}'s size and flex.",{n:esc(pname(p))})}`)}
 const ks=[...new Set(ms.map(m=>m.k))];take.push(ks.length===1?`〰 ${t("Same kick ({k}), so they'll feel alike when shooting.",{k:esc(kname(ks[0]))})}`:`〰 ${ms.map(m=>`<b>${esc(nmOf(m))}</b>: ${esc((KC.find(k=>k[0]===m.k)||[,,,t("kick not verified")])[3])}`).join(" ")}`);
 const cell=(m,html,win)=>`<div class="cell${win?" win":""}">${html}</div>`;
 const row=(label,f,w)=>`<div class="rl">${label}</div><div class="g">${ms.map(m=>cell(m,f(m),w&&w(m))).join("")}</div>`;
 const fc=pl.cat||(p&&sizeFor(p.wt,p.cut)?.cat);const fxFor=m=>{const c=fc;if(!c)return fxText(m);if(!m.cats.includes(c))return `${t("Not in")} ${CATS[c]}`;return m.fx&&m.fx[c]&&m.fx[c].length?`${CATS[c]} ${m.fx[c].join(", ")}`:`${CATS[c]}: ${t("flex not listed")}`};const fxWin=m=>pl.fx&&fc&&m.fx&&(m.fx[fc]||[]).some(f=>Math.abs(f-pl.fx)<=5);
 return `<div class="cmpv" style="--n:${n}"><p class="mut sm" style="margin:0 0 10px">${p?t("Side by side. Green means it matches {n}'s stick plan.",{n:esc(pname(p))}):t("Side by side.")}</p>
 <div class="g">${ms.map(m=>`<div class="nm" style="--kc:${KCOL[m.k]||"var(--line)"}"><b>${esc(nmOf(m))}</b><button type="button" class="link" data-crm="${m.id}" style="font-size:12px;padding:2px 0">${t("Remove")}</button></div>`).join("")}</div>
 <div class="card flat" style="background:var(--bluebg);margin:12px 0 4px;padding:12px 14px"><b style="font-size:13px;text-transform:uppercase;letter-spacing:.6px;color:var(--blue)">${t("Quick take")}</b><ul style="list-style:none;padding:0;margin:6px 0 0;display:grid;gap:6px;font-size:14px">${take.map(x=>`<li>${x}</li>`).join("")}</ul></div>
 ${row(t("Usual price"),m=>esc(m.pl)+"<br><span class='mut'>"+esc(ptx(m).replace(/^[^·]*·\s*/,""))+"</span>",m=>m===cheap)}
 ${row(t("Kick"),m=>kickTag(m),m=>kickWin(m))}
 ${p&&p.wt?row(t("Fits {n}",{n:esc(pname(p))}),(m)=>{const f=fits[ms.indexOf(m)];return f&&f.ok?"✓ "+t("Yes"):"✗ "+t("No")},m=>{const f=fits[ms.indexOf(m)];return f&&f.ok}):""}
 ${row(t("Flex"),fxFor,fxWin)}
 ${row(t("Curves"),m=>esc((m.cv||[]).join(", ")||"–"),m=>cvOK(m))}
 ${row(t("Sizes"),sizesTxt)}
 ${row(t("Model year"),m=>esc(m.st))}
 <details style="margin-top:12px"><summary class="mut sm">${t("More specs")}</summary>${row(t("Shaft"),m=>esc(m.shaft))}${row(t("Blade"),m=>esc(m.blade))}</details>
 <div class="g" style="margin-top:14px">${ms.map(m=>`<button class="btn ghost" type="button" data-open="${m.id}" style="min-height:44px;font-size:14px">${t("Details")}</button>`).join("")}</div></div>`}

/* ---------- locker ---------- */
function lockerView(){const p=curP();if(!p)return noPlayer();const L=pLocker(p).slice().sort((a,b)=>(a.st==="cur"?0:a.st==="bak"?1:2)-(b.st==="cur"?0:b.st==="bak"?1:2)||String(b.d||"").localeCompare(String(a.d||"")));const ss=seasonStats(p);
 const rated=L.filter(x=>+x.r>=4&&lmodel(x));const kc={};rated.forEach(x=>{const k=lmodel(x).k;kc[k]=(kc[k]||0)+1});const fav=Object.entries(kc).sort((a,b)=>b[1]-a[1])[0];
 return `<div class="wrap" style="padding-top:8px"><div class="sec" style="margin-top:6px"><h1 style="font-size:26px">${t("Locker")}</h1><button type="button" data-add="1">+ ${t("Add a stick")}</button></div>
 <p class="mut" style="margin:-4px 2px 12px">${t("Every stick {n} has used, its warranty and how long it lasted.",{n:esc(pname(p))})}</p>
 <div class="sec" style="margin-top:0"><h2>${t("This season")} ${season().label}</h2></div>${seasonHtml(ss)}
 ${fav?`<div class="alert green" style="margin-top:10px">${ic("heart")}<div><b>${t("Favourite kick")}: ${esc(kname(fav[0]))}</b>${t("Based on the sticks rated 4 stars or more.")}<button class="go" type="button" style="display:block;margin:6px 0 0;padding:4px 0;text-decoration:underline" data-kfind="${fav[0]}">${t("Find")} →</button></div></div>`:""}
 <div style="margin-top:14px">${L.length?L.map(lockerCard).join(""):`<div class="empty"><b>${t("No sticks yet")}</b>${t("Add the stick {n} uses now to track its warranty and how long it lasts.",{n:esc(pname(p))})}</div>`}</div></div>`}
function lockerCard(x){const m=lmodel(x);const wl=warrLeft(x);const life=lifeDays(x);const stc={cur:"g",brk:"r"}[x.st]||"";
 return `<div class="card lk" style="--kc:${KCOL[(m&&m.k)||x.ok]||"var(--line)"}"><div class="item">${RC[x.id]?`<img class="rcpt" src="${RC[x.id]}" alt="${t("Receipt photo")}">`:x.st==="cur"&&wl!=null&&wl>0?ringSvg(wl,+x.wd||30):""}<div><b>${esc(lname(x))}</b><div class="tags"><span class="tag ${stc}">${t(LST[x.st]||"")}</span>${x.size?`<span class="tag">${catName(x.size)}</span>`:""}${x.fx?`<span class="tag">${esc(x.fx)} flex</span>`:""}${x.cv?`<span class="tag">${esc(x.cv.toUpperCase())}</span>`:""}${+x.r?`<span class="tag">${"★".repeat(+x.r)}</span>`:""}</div></div></div>
 <p class="note mut">${[x.d?`${t("Bought on")} ${fmtD(x.d)}`:"",x.pp?money(+x.pp):"",x.wh?esc(x.wh):"",life!=null?`${t("lasted {n} days",{n:life})}`:x.st==="cur"&&x.d?`${daysSince(x.d)} ${t("days")}`:"",x.st==="cur"&&wl!=null?(wl>0?`${wl} ${t("days left")} (${t("Warranty")})`:t("Warranty ended")):""].filter(Boolean).join(" · ")}</p>
 ${x.what?`<p class="note"><b>${t(x.what)}</b>${x.note?` · ${esc(x.note)}`:""}</p>`:x.note?`<p class="note">${esc(x.note)}</p>`:""}
 <div class="row" style="margin-top:10px"><button class="btn ghost" type="button" data-edit="${x.id}">${t("Edit")}</button>${x.st==="brk"||(x.st==="cur"&&wl>0)?`<button class="btn ghost" type="button" data-claim="${x.id}">${t("Claim kit")}</button>`:""}${m?`<button class="btn ghost" type="button" data-sim="${esc(x.mk)}">${t("Find similar")}</button>`:""}</div></div>`}
const segS=(id,opts,val)=>`<div class="seg" role="group" id="${id}">${opts.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${String(val)===String(v)}">${l}</button>`).join("")}</div>`;
const segVal=id=>{const b=document.querySelector(`#${id} [aria-pressed=true]`);return b?b.dataset.v:""};
function openStickForm(x,preset){const p=curP();if(!p){toast(t("Add a player first."));return}const isNew=!x;x=x||Object.assign({id:uid(),pid:p.id,st:"cur",d:today(),wd:30,size:sizeFor(p.wt,p.cut)?.cat||"",hand:p.hand||"",cv:p.cv||""},preset||{});
 const known=x.mk?!!byKey[x.mk]:!(x.on||x.ob);
 openSheet(isNew?t("Add a stick"):t("Edit"),`<label class="f">${t("Model")}<select class="fld" id="l_m">${modelOptions(known?x.mk:"")}<option value="other" ${!known?"selected":""}>${t("Other or older stick")}</option></select></label>
 <button type="button" class="link" id="l_otog">${known?t("Older or other stick? Type it in"):t("Pick from the list instead")} →</button><div id="l_onw" ${known?"hidden":""}>${otherBlock("l",x)}</div>
 <label class="f">${t("Size")}</label>${segS("l_sz",[["Y","Yth"],["J","Jr"],["I","Int"],["S","Sr"]],x.size)}
 <div class="g2" id="l_fxw" ${known?"":"hidden"}><label class="f">${t("Flex")}${selH("l_fx",FLEXO,x.fx)}</label><label class="f">${t("Curve")}${curveSel("l_cv",x.cv)}</label></div>
 <label class="f">${t("Shoots")}</label>${segS("l_hand",[["L",t("Left")],["R",t("Right")]],x.hand)}
 <label class="f">${t("Status")}<select class="fld" id="l_st">${Object.entries(LST).map(([k,l])=>`<option value="${k}" ${x.st===k?"selected":""}>${t(l)}</option>`).join("")}</select></label>
 <div class="g2"><label class="f">${t("Bought on")}<input class="fld" type="date" id="l_d" value="${esc(x.d||"")}"></label><label class="f">${t("Price paid")}<input class="fld" id="l_pp" inputmode="decimal" value="${esc(x.pp||"")}" placeholder="$"></label></div>
 <div class="g2"><label class="f">${t("Where bought")}<input class="fld" id="l_wh" maxlength="40" value="${esc(x.wh||"")}"></label><label class="f">${t("Warranty days")}${selH("l_wd",WDO,x.wd||30)}</label></div>
 <label class="f">${t("Serial number (white sticker)")}<input class="fld" id="l_sn" maxlength="30" value="${esc(x.sn||"")}"></label>
 <label class="f">${t("Receipt photo")}</label><div class="ph"><img class="rcpt" id="l_img" alt="" ${RC[x.id]?`src="${RC[x.id]}"`:"hidden"}><label class="btn ghost" style="flex:1">${ic("cam",20)} ${t("Take or choose a photo")}<input type="file" id="l_ph" accept="image/*" hidden></label></div>
 <p class="mut sm">${t("Receipt photos stay on this device only.")}</p>
 <div id="l_endw" ${["cur","bak"].includes(x.st)?"hidden":""}><label class="f">${t("Ended on")}<input class="fld" type="date" id="l_end" value="${esc(x.end||"")}"></label>
 <label class="f">${t("What happened")}<select class="fld" id="l_what">${WHAT.map(w=>`<option value="${esc(w)}" ${x.what===w?"selected":""}>${w?t(w):"–"}</option>`).join("")}</select></label></div>
 <label class="f">${t("Rating")}</label>${segS("l_r",[["1","1★"],["2","2★"],["3","3★"],["4","4★"],["5","5★"]],x.r)}
 <label class="f">${t("Notes")}<textarea class="fld" id="l_note" rows="2" maxlength="300">${esc(x.note||"")}</textarea></label>
 <div class="row" style="margin-top:16px">${isNew?"":`<button class="btn ghost" type="button" id="l_del" style="color:var(--red)">${t("Delete")}</button>`}<button class="btn pri" type="button" id="l_save">${t("Save")}</button></div>`,()=>{
  let photo=undefined;
  const setOther=on=>{$("l_onw").hidden=!on;$("l_fxw").hidden=on;$("l_otog").textContent=(on?t("Pick from the list instead"):t("Older or other stick? Type it in"))+" →"};$("l_m").onchange=e=>setOther(e.target.value==="other");$("l_otog").onclick=()=>{const on=$("l_onw").hidden;$("l_m").value=on?"other":"";setOther(on);if(on)$("l_ob").focus()};
  $("l_st").onchange=e=>{const v=e.target.value;$("l_endw").hidden=["cur","bak"].includes(v);if(!["cur","bak"].includes(v)&&!$("l_end").value)$("l_end").value=today();if(v==="brk"&&!$("l_what").value)$("l_what").value="Shaft broke"};
  $("l_ph").onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,800/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);photo=c.toDataURL("image/jpeg",.6);$("l_img").src=photo;$("l_img").hidden=false};im.src=rd.result};rd.readAsDataURL(f)};
  $("l_save").onclick=()=>{const v=i=>$(i).value.trim();const mk=v("l_m");if(!mk){toast(t("Pick a model."));return}if(mk==="other"&&!v("l_on")&&!v("l_ob")){toast(t("Add the brand or model."));return}const oth=mk==="other";
   Object.assign(x,{mk:oth?"":mk,on:oth?v("l_on"):"",ob:oth?v("l_ob"):"",oy:oth?v("l_oy"):"",ok:oth?v("l_ok"):"",size:segVal("l_sz"),fx:(oth?v("l_ofx"):v("l_fx")).replace(/\D/g,""),cv:(oth?v("l_ocv"):v("l_cv")).toUpperCase(),hand:segVal("l_hand"),st:v("l_st"),d:v("l_d"),pp:v("l_pp").replace(/[^\d.]/g,""),wh:v("l_wh"),wd:+v("l_wd")||30,sn:v("l_sn"),end:["cur","bak"].includes(v("l_st"))?"":v("l_end"),what:["cur","bak"].includes(v("l_st"))?"":v("l_what"),r:segVal("l_r"),note:v("l_note")});
   if(isNew)S.locker.unshift(x);if(photo){RC[x.id]=photo;saveRC()}saveS();closeSheet();render();toast(t("Saved."));
   if(x.st==="brk"&&brokeInWarranty(x))setTimeout(()=>openClaim(x),250)};
  const d=$("l_del");if(d)d.onclick=()=>{if(d.dataset.arm){S.locker=S.locker.filter(y=>y!==x);delete RC[x.id];saveRC();saveS();closeSheet();render();return}d.dataset.arm=1;d.textContent=t("Tap again to delete")}})}
function openClaim(x){const life=x.end?lifeDays(x):daysSince(x.d);const w=+x.wd||30;const inW=life!=null&&life<=w;const m=lmodel(x);
 const txt=`${t("Hello,")}\n\n${t("I'd like a warranty replacement for this stick:")}\n- ${lname(x)}${x.size?`, ${catName(x.size)}`:""}${x.fx?`, ${x.fx} flex`:""}${x.cv?`, ${x.cv.toUpperCase()}`:""}${x.hand?`, ${x.hand==="L"?t("left"):t("right")}`:""}\n- ${t("Bought")} ${x.d?fmtD(x.d):"?"}${x.wh?` ${t("at")} ${x.wh}`:""}${x.pp?`, ${money(+x.pp)}`:""}\n- ${t("Broke")} ${x.end?fmtD(x.end):fmtD(today())}${life!=null?` (${t("{n} days after purchase",{n:life})})`:""}${x.what?`: ${t(x.what)}`:""}\n- ${t("Serial number")}: ${x.sn||"________"}\n\n${t("The receipt and photos of the break are attached.")}\n${t("Thank you!")}`;
 const li=(ok,s)=>`<li class="${ok?"ok":"no"}">${ok?"✓":"✗"} ${s}</li>`;
 openSheet(t("Claim kit"),`<div class="alert ${inW?"green":"red"}">${ic(inW?"shield":"warn")}<div><b>${inW?t("Inside the {w}-day warranty",{w}):t("Outside the {w}-day warranty",{w})}</b>${life!=null?t("{n} days after purchase",{n:life}):""}</div></div>
 <ul class="claim" style="list-style:none;padding:0">${li(!!x.d,t("Purchase date"))}${li(!!RC[x.id],t("Receipt photo"))}${li(!!x.sn,t("Serial number from the white sticker"))}<li>📷 ${t("Take photos of the break, the serial sticker and the whole stick.")}</li><li>🏒 ${t("Bring the stick and receipt back to the store where you bought it. Most brands replace a stick once.")}</li></ul>
 ${RC[x.id]?`<img src="${RC[x.id]}" alt="${t("Receipt photo")}" style="max-width:100%;border-radius:12px;margin:6px 0">`:""}
 <label class="f">${t("Message to the store or brand")}<textarea class="fld" id="c_txt" rows="10">${esc(txt)}</textarea></label>
 <div class="row" style="margin-top:12px"><button class="btn pri" type="button" id="c_copy">${t("Copy claim text")}</button><button class="btn ghost" type="button" id="c_done">${x.cl?t("Claim sent ✓"):t("Mark as claimed")}</button></div>
 <p class="mut sm" style="margin-top:12px">${t("Warranty terms differ by brand and store. Bauer, for example, covers composite sticks for 30 days, once, with the receipt and the serial sticker.")}</p>`,()=>{
  $("c_copy").onclick=async()=>{try{await navigator.clipboard.writeText($("c_txt").value);toast(t("Copied."))}catch(e){$("c_txt").select();toast(t("Select the text and copy it."))}};
  $("c_done").onclick=()=>{x.cl=!x.cl;saveS();closeSheet();render()}})}
const noPlayer=()=>`<div class="wrap" style="padding-top:20px"><div class="empty"><b>${t("No player yet")}</b>${t("Add a player to get picks, warranty reminders and size checks.")}<div style="margin-top:12px"><button class="btn pri" type="button" id="addp">${t("Add a player")}</button></div></div></div>`;

/* ---------- wishlist ---------- */
function wishView(){const p=curP();if(!p)return noPlayer();const W=S.wish.filter(w=>w.pid===p.id&&byKey[w.mk]);
 return `<div class="wrap" style="padding-top:8px"><h1 style="font-size:26px;margin:6px 2px 4px">${t("Wishlist")}</h1><p class="mut" style="margin:0 2px 14px">${t("Sticks {n} wants to try or buy.",{n:esc(pname(p))})}</p>${W.length>=2?`<button class="btn ghost full" type="button" id="cwish" style="margin-bottom:12px">⇄ ${t("Compare saved sticks")}</button>`:""}
 ${W.length?`<p class="mut sm" style="margin:-6px 2px 10px">${t("#1 is the one {n} wants most. Use the arrows to reorder.",{n:esc(pname(p))})}</p>`+W.map((w,i)=>{const m=byKey[w.mk];return `<div class="card"><div class="item"><span class="rank">${i+1}</span><div><b>${esc(nmOf(m))}</b><div class="tags">${kickTag(m)}<span class="tag">${esc(m.pl)}</span><span class="tag">${sizesTxt(m)}</span></div></div>${heartBtn(m)}</div>
  <div class="mv"><button type="button" class="ib" data-wmv="${esc(w.mk)}" data-wdir="-1" aria-label="${t("Move up")}" ${i===0?"disabled":""}>▲</button><button type="button" class="ib" data-wmv="${esc(w.mk)}" data-wdir="1" aria-label="${t("Move down")}" ${i===W.length-1?"disabled":""}>▼</button></div><details class="wd"><summary>${t("Price and stores")}</summary><div class="g2" style="align-items:end"><label class="f">${t("Target price")}<input class="fld" data-tp="${esc(w.mk)}" inputmode="numeric" value="${esc(w.tp||"")}" placeholder="$"></label><p class="mut sm" style="margin:0 0 12px">${esc(ptx(m))}</p></div>
  ${availHtml(m)}<div class="row" style="margin-top:10px"><button class="btn ghost" type="button" data-open="${m.id}">${t("Details")}</button></div>
  </details><div class="row" style="margin-top:8px"><button class="btn ghost" type="button" data-tried="${esc(w.mk)}">${t("Tried it")} → ${t("Locker")}</button></div></div>`}).join("")
  
  :`<div class="empty"><b>${t("Saved sticks")}</b>${t("Tap ♡ on any stick to save it here.")}<div style="margin-top:12px"><button class="btn pri" type="button" id="findnext">${t("Find my next stick")}</button></div></div>`}</div>`}
function toggleWish(mk){const p=curP();if(!p){toast(t("Add a player first."));return}const i=S.wish.findIndex(w=>w.pid===p.id&&w.mk===mk);if(i>=0)S.wish.splice(i,1);else{S.wish.push({id:uid(),pid:p.id,mk,d:today()});toast(t("Saved to {n}'s wishlist.",{n:pname(p)}))}saveS();
 document.querySelectorAll(`[data-wish="${CSS.escape(mk)}"]`).forEach(b=>b.setAttribute("aria-pressed",i<0));if(route==="wish"||route==="home")render()}

/* ---------- learn ---------- */
function learnView(){return `<div class="wrap" style="padding-top:8px"><h1 style="font-size:26px;margin:6px 2px 4px">${t("Learn")}</h1><p class="mut" style="margin:0 2px 6px">${t("Short guides for players and parents.")}</p>${learnTiles().replace(/<div class="sec">.*?<\/div>/,"")}
 <div class="card" style="margin-top:14px"><h2 style="font-size:18px">${t("The 3 things that matter most")}</h2><ol class="steps"><li><b>${t("Flex")}</b>: ${t("start at half body weight, then go a bit softer. Too stiff is the most common mistake.")}</li><li><b>${t("Kick")}</b>: ${t("low for quick shots in tight, mid for heavy shots, hybrid for a bit of both.")}</li><li><b>${t("Curve")}</b>: ${t("a mid curve like the P92 is the safe first pick for most players.")}</li></ol></div></div>`}
function kickView(){const p=curP();if(!kSel)kSel=(p&&p.shot&&SHOTFIT[p.shot]?SHOTFIT[p.shot][0]:"low");const kc=KC.find(k=>k[0]===kSel);const kp=KP[kSel]||{pro:[],con:[]};const nh=NHL[kSel]||[];
 return `<div class="wrap" style="padding-top:8px"><button class="link" type="button" data-go="learn">← ${t("Learn")}</button><h1 style="font-size:26px;margin:2px 2px 12px">${t("Kick points")}</h1>
 <div class="ksel">${KC.filter(k=>KP[k[0]]).map(k=>`<button type="button" data-k="${k[0]}" aria-pressed="${k[0]===kSel}">${esc(k[1])}</button>`).join("")}</div>
 <div class="card kc" style="--kc:${KCOL[kSel]};margin-top:10px">${stickSvg(kSel,{anim:true})}<p style="margin:6px 0 0;font-weight:600">${esc(kp.bend||kc[3])}</p>
 <div class="pc"><div><h4 style="color:var(--green)">${t("Good for")}</h4><ul>${kp.pro.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div><div><h4 style="color:var(--red)">${t("Watch out")}</h4><ul>${kp.con.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div></div>
 ${nh.length?`<div class="nhl"><b>${t("NHL players who use it")}</b><br>${nh.map(([n,s,h])=>`${h?'<span class="ch">CH</span>':""}${esc(n)} <span class="mut">(${esc(s)})</span>`).join("<br>")}${NHLNOTE[kSel]?`<p class="mut sm" style="margin:6px 0 0">${esc(NHLNOTE[kSel])}</p>`:""}</div>`:""}
 <button class="cta" type="button" data-kfind="${kSel}" style="margin-top:14px">${t("Find sticks with this kick")}</button></div>
 <div class="sec"><h2>${t("Which kick for which player")}</h2></div>
 ${PICK.map(r=>`<div class="card flat" style="padding:12px 14px;margin-bottom:8px"><b>${esc(r[0])}</b><div class="tags"><span class="tag g">${t("Best")}: ${r[1].split(", ").map(kname).join(", ")}</span><span class="tag">${t("Also good")}: ${r[2].split(", ").map(kname).join(", ")}</span><span class="tag r">${t("Avoid")}: ${r[3].split(", ").map(kname).join(", ")}</span></div></div>`).join("")}
 <details style="margin-top:10px"><summary class="mut sm">${t("Sources")}</summary><ul class="sm">${NHLSRC.map(([n,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join("")}</ul></details></div>`}
const BRN={B:"Bauer",CCM:"CCM",W:"Warrior",T:"TRUE",S:"Sherwood"};
function curvesView(){const p=curP();return `<div class="wrap" style="padding-top:8px"><button class="link" type="button" data-go="learn">← ${t("Learn")}</button><h1 style="font-size:26px;margin:2px 2px 6px">${t("Curves")}</h1><p class="mut" style="margin:0 2px 12px">${t("Each brand names the same blade differently. Find the match.")}</p>
 <div class="search"><input id="cq" autocomplete="off" placeholder="${t("Type a curve, like P92 or P29")}" value="${esc(p&&p.cv||"")}" aria-label="${t("Curve")}"></div><div id="cout">${curvesOut(p&&p.cv||"")}</div></div>`}
function curvesOut(q){const u=q.trim().toUpperCase().replace(/\s/g,"");const gi=u?CEQ.findIndex(g=>g.includes(u)):-1;const rows=gi>=0?[gi]:C.map((_,i)=>i);
 return (u&&gi<0?`<div class="alert" style="margin-top:12px">${ic("warn")}<div>${t("We don't have a verified match for {c}. Try P92, P28, P88, P90TM, P02 or P14.",{c:esc(u)})}</div></div>`:"")+rows.map(i=>{const c=C[i];return `<div class="card" style="margin-top:12px"><b>${esc(c.B)}</b> <span class="mut sm">${esc(c.s)}</span><div class="res">${Object.entries(BRN).map(([k,n])=>`<div class="${u&&String(c[k]).toUpperCase().replace(/\s/g,"").includes(u)?"me":""}"><span>${n}</span><b>${esc(c[k])}</b></div>`).join("")}</div><p class="mut sm" style="margin:8px 0 0">${esc(c.c)}</p></div>`}).join("")}
function bindCurves(){$("cq").oninput=e=>{$("cout").innerHTML=curvesOut(e.target.value)}}
function guideView(){const p=curP();const sz=p&&sizeFor(p.wt,p.cut);
 const rows=[["Y","Youth","≤ 8",t("up to 65 lb"),"20–35"],["J","Junior","7–12","65–105 lb","30–50"],["I","Intermediate","11–15","105–130 lb","50–65"],["S","Senior","14+","130+ lb","65–110"]];
 return `<div class="wrap" style="padding-top:8px"><button class="link" type="button" data-go="learn">← ${t("Learn")}</button><h1 style="font-size:26px;margin:2px 2px 12px">${t("Buying guide")}</h1>
 ${sz?`<div class="alert blue">${ic("grow")}<div><b>${t("{n}'s stick plan",{n:esc(pname(p))})}</b>${catName(sz.cat)} · ${sz.lo}–${sz.hi} flex (${esc(p.wt)} lb)</div></div>`:""}
 <div class="card"><h2 style="font-size:18px">${t("How to size a stick")}</h2><div class="res">${rows.map(r=>`<div class="${sz&&sz.cat===r[0]?"me":""}"><span><b>${t(r[1])}</b><br><span class="mut sm">${t("Age")} ${r[2]} · ${r[3]}</span></span><b>${r[4]}</b></div>`).join("")}</div><p class="mut sm" style="margin:8px 0 0">${t("Store charts overlap, so we go by flex: a player moves up a size when half their weight passes the top flex of their current size.")}</p></div>
 <div class="card"><h2 style="font-size:18px">${t("Flex")}</h2><p>${t("Start at half the player's weight in pounds, then most players go 10 to 15 points softer. A stick that's too stiff won't bend, so shots get weaker, not harder.")}</p></div>
 <div class="card"><h2 style="font-size:18px">${t("Length and cutting")}</h2><p>${t("In skates, the top of the stick usually reaches between the chin and the nose. Every inch you cut makes it stiffer, by roughly 3 to 5 flex points.")}</p></div>
 <div class="card"><h2 style="font-size:18px">${t("Warranty")}</h2><p>${t("Most brands cover composite sticks for 30 days against defects, and replace them once. Keep the receipt and don't peel off the white serial sticker. The locker counts the days for you.")}</p></div>
 <div class="card"><h2 style="font-size:18px">${t("Save money")}</h2><p>${t("Last year's model is often 35 to 50% off and plays almost the same. Kids who grow fast rarely need the top model.")}</p></div>
 <details><summary class="mut sm">${t("Sources")}</summary><ul class="sm"><li><a href="https://www.icewarehouse.com/lc/hockey-stick-sizing.html" target="_blank" rel="noopener">Ice Warehouse: stick sizing</a></li><li><a href="https://www.bauer.com/pages/warranty" target="_blank" rel="noopener">Bauer: warranty</a></li></ul></details></div>`}
function sticksView(){return `<div class="wrap" style="padding-top:8px"><button class="link" type="button" data-go="learn">← ${t("Learn")}</button><h1 style="font-size:26px;margin:2px 2px 12px">${t("All sticks")}</h1>
 <div class="search"><input id="sf" autocomplete="off" placeholder="${t("Search sticks")}" value="${esc(sf)}" aria-label="${t("Search sticks")}"></div>
 <div class="sugs">${["",...BR.map(b=>b[1])].map(b=>`<button class="sug" type="button" data-sfb="${b}" aria-pressed="${sfb===b}" style="${sfb===b?"background:var(--navy);color:#fff;border-color:var(--navy)":""}">${b||t("All")}</button>`).join("")}</div><div id="sout">${sticksOut()}</div></div>`}
function sticksOut(){const q=sf.trim().toLowerCase();const L=M.filter(m=>(!sfb||m.b===sfb)&&(!q||(nmOf(m)+" "+(KN[m.k]||"")).toLowerCase().includes(q))).sort((a,b)=>rank(a)-rank(b)||(b.pn||0)-(a.pn||0));return `<p class="mut sm">${L.length} ${t("models")}</p>`+L.map(m=>pickRow({m})).join("")}
function bindSticks(){$("sf").oninput=e=>{sf=e.target.value;$("sout").innerHTML=sticksOut()}}

/* ---------- me: profile, stats, growth, players, data ---------- */
function meView(){const p=curP();
 const pl=S.players.map(x=>`<div class="mrow"><span class="av" style="width:36px;height:36px">${esc(initials(x))}</span><b style="flex:1">${esc(pname(x))}${x.id===S.active?` <span class="tag g">${t("Active")}</span>`:""}</b>${x.id!==S.active?`<button class="btn ghost" type="button" data-sw="${x.id}" style="min-height:40px">${t("Switch")}</button>`:""}</div>`).join("");
 const st=p&&p.stats||{};const g=p&&p.growth||[];const sz=p&&sizeFor(p.wt,p.cut);
 return `<div class="wrap" style="padding-top:8px"><h1 style="font-size:26px;margin:6px 2px 12px">${t("Settings")}</h1>
 ${p?`<div class="card"><h2 style="font-size:18px">${t("Player profile")}</h2>
 <label class="f">${t("Name or nickname")}<input class="fld" id="m_name" maxlength="40" value="${esc(p.name||"")}"></label>
 <div class="g2"><label class="f">${t("Birth year")}${selH("m_by",YEARO,p.by)}</label><label class="f">${t("Team")}<input class="fld" id="m_team" maxlength="40" value="${esc(p.team||"")}"></label></div>
 <label class="f">${t("Position")}</label>${segS("m_pos",[["F",t("Forward")],["D",t("Defence")]],p.pos)}
 <label class="f">${t("Shoots")}</label>${segS("m_hand",[["L",t("Left")],["R",t("Right")]],p.hand)}
 <label class="f">${t("Shot")}</label>${segS("m_shot",[["quick",t("Quick")],["all",t("Mix")],["power",t("Heavy")]],p.shot)}
 <label class="f">${t("Cut (inches)")}${selH("m_cut",CUTO,p.cut||"0")}</label>
 ${p.kid||isKid(p)?`<label class="ck"><input type="checkbox" id="m_guard" ${p.guard?"checked":""}> <span>${t("I'm this player's parent or guardian.")}</span></label>`:""}
 
 <button class="btn pri full" type="button" id="m_save" style="margin-top:14px">${t("Save")}</button></div>
 ${seasonsCard(p)}
 <div class="card"><h2 style="font-size:18px">${t("Stick plan")}</h2>${planEd("m",planOf(p),sugPlan(p.wt,p.cut,p.shot,p.cv),p.wt)}<button class="btn pri full" type="button" id="m_psave" style="margin-top:14px">${t("Save")}</button></div>
 <div class="card"><h2 style="font-size:18px">${t("Growth check")}</h2>${sz?`<p class="mut sm" style="margin:4px 0 0">${t("Now")}: ${esc(p.wt)} lb${p.ht?` · ${esc(p.ht)}`:""} → ${catName(sz.cat)}, ${sz.lo}–${sz.hi} flex</p>`:""}
 <div class="g2"><label class="f">${t("Weight (lb)")}${selH("g_wt",WTO,p.wt)}</label><label class="f">${t("Height")}${selH("g_ht",HTO,p.ht)}</label></div>
 <button class="btn ghost full" type="button" id="g_add" style="margin-top:10px">${t("Add measurement")}</button>
 ${g.length?`<div class="res">${g.slice().reverse().slice(0,6).map(x=>`<div><span>${fmtD(x.d)}</span><b>${esc(x.wt||"–")} lb${x.ht?` · ${esc(x.ht)}`:""}</b></div>`).join("")}</div>`:""}</div>`:""}
 <div class="card"><h2 style="font-size:18px">${t("Players")}</h2>${pl||`<p class="mut">${t("No player yet")}</p>`}<button class="btn ghost full" type="button" id="addp" style="margin-top:10px">+ ${t("Add a player")}</button>${p?`<button class="btn ghost full" type="button" id="m_delp" style="margin-top:8px;color:var(--red)">${t("Delete {n}",{n:esc(pname(p))})}</button>`:""}</div>
 <div class="card"><h2 style="font-size:18px">${t("Region")}</h2>${regionEd("r",RG().c,RG().r,RG().fsa,true)}<p class="mut sm" style="margin:6px 0 0">${t("Your region is kept on your account, not on a kid's profile.")}</p><button class="btn pri full" type="button" id="r_save" style="margin-top:12px">${t("Save")}</button></div>
 <div class="card"><h2 style="font-size:18px">${t("Language")}</h2>${segS("m_lang",[["en","English"],["fr","Français"]],LANG)}</div>
 <div class="card"><h2 style="font-size:18px">${ic("shield",20)} ${t("Privacy")}</h2><ul class="sm" style="padding-left:18px;margin:8px 0">
 <li>${t("Private by default. Only you see your profiles.")}</li><li>${t("Kept on this device. When you're signed in, a private copy follows you to your other devices. Only you can read it.")}</li><li>${t("Receipt photos never leave this device.")}</li><li>${t("Only used to show stores near you. We never use GPS.")}</li><li>${t("Players under 14 are set up by a parent or guardian. We only keep what's needed to pick a stick.")}</li><li>${t("No ads, no selling data, no sharing with shops.")}</li></ul>
 <h2 style="font-size:16px;margin-top:14px">${t("Your data")}</h2><div class="row"><button class="btn ghost" type="button" id="d_copy">${t("Copy all my data")}</button><button class="btn ghost" type="button" id="d_del" style="color:var(--red)">${t("Delete all my data")}</button></div></div>
 <p class="mut sm" style="text-align:center">Sticks Helper · ${t("prototype")} · ${M.length} ${t("models")}</p></div>`}
function bindMe(){const p=curP();const v=i=>$(i)?$(i).value.trim():"";
 if(p&&$("m_save"))$("m_save").onclick=()=>{if(!v("m_name")){toast(t("Add a name or nickname."));return}Object.assign(p,{name:v("m_name"),by:v("m_by"),team:v("m_team"),pos:segVal("m_pos"),hand:segVal("m_hand"),shot:segVal("m_shot"),cut:v("m_cut").replace(/\D/g,"")});if($("m_guard"))p.guard=$("m_guard").checked;saveS();toast(t("Saved."));render()};
 if(p&&$("m_psave"))$("m_psave").onclick=()=>{p.plan={cat:segVal("m_pcat"),fx:v("m_pfx"),cv:v("m_pcv"),kick:v("m_pk")};if(p.plan.cv)p.cv=p.plan.cv;saveS();toast(t("Saved."));render()};
 if(p&&$("g_add"))$("g_add").onclick=()=>{const wasAuto=samePlan(planOf(p),sugPlan(p.wt,p.cut,p.shot,p.cv));const wt=v("g_wt").replace(/\D/g,""),ht=v("g_ht");if(!wt&&!ht){toast(t("Add weight or height."));return}const old=sizeFor(p.wt,p.cut);p.wt=wt||p.wt;p.ht=ht||p.ht;p.growth=p.growth||[];p.growth.push({d:today(),wt:p.wt,ht:p.ht});if(wasAuto)p.plan=sugPlan(p.wt,p.cut,p.shot,p.cv);saveS();const nw=sizeFor(p.wt,p.cut);render();toast(nw&&old&&nw.cat!==old.cat?t("New size: {c}. Check the home screen.",{c:catName(nw.cat)}):t("Saved."))};
 const dp=$("m_delp");if(dp)dp.onclick=()=>{if(!dp.dataset.arm){dp.dataset.arm=1;dp.textContent=t("Tap again to delete");return}S.locker.filter(x=>x.pid===p.id).forEach(x=>delete RC[x.id]);saveRC();S.players=S.players.filter(x=>x!==p);S.locker=S.locker.filter(x=>x.pid!==p.id);S.wish=S.wish.filter(x=>x.pid!==p.id);S.active=S.players[0]?S.players[0].id:null;saveS();render()};
 $("r_save").onclick=()=>{S.region={c:segVal("r_rc")||"CA",r:v("r_rr"),fsa:v("r_fsa").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,3)};saveS();toast(t("Saved."));render()};
 if(p){const nw=$("s_new");if(nw)nw.onclick=()=>{$("s_form").hidden=!$("s_form").hidden;if(!$("s_form").hidden)$("s_name").focus()};
  const ty=$("s_type");if(ty){$("s_name").oninput=()=>{$("s_name").dataset.touched=1};ty.onchange=()=>{const pr=presetFor(ty.value);if(!$("s_name").dataset.touched)$("s_name").value=pr.name;$("s_start").value=pr.start;$("s_end").value=pr.end}}
  const ad=$("s_add");if(ad)ad.onclick=()=>{const n=v("s_name");if(!n){toast(t("Add a season name."));return}seasonsOf(p).push({id:uid(),name:n,type:v("s_type")||"other",start:v("s_start"),end:v("s_end"),gp:"",g:"",a:"",arch:false});saveS();render()};
  activeSeasons(p).forEach(se=>["gp","g","a"].forEach(k=>{const el=$(`s_${k}_${se.id}`);if(el)el.onchange=()=>{se[k]=el.value;saveS();const pt=$("s_pts_"+se.id);if(pt)pt.textContent=sPts(se)}}))}
 $("d_copy").onclick=async()=>{const out=JSON.stringify({players:S.players,locker:S.locker,wish:S.wish},null,1);try{await navigator.clipboard.writeText(out);toast(t("Copied."))}catch(e){toast(t("Couldn't copy here."))}};
 $("d_del").onclick=e=>{const b=e.currentTarget;if(!b.dataset.arm){b.dataset.arm=1;b.textContent=t("Tap again to delete everything");return}const lang=S.lang;S=blankS();S.lang=lang;RC={};saveRC();B=blank();save();try{localStorage.removeItem("shp1h")}catch(err){}saveS();obStep=0;render();toast(t("Everything was deleted."))}}

/* ---------- who switcher ---------- */
function openWho(){openSheet(t("Switch player"),S.players.map(x=>`<button class="opt" type="button" data-sw="${x.id}" aria-pressed="${x.id===S.active}" style="display:flex;gap:12px;align-items:center;width:100%;margin-bottom:8px"><span class="av">${esc(initials(x))}</span><div><b>${esc(pname(x))}</b><span>${[x.pos==="D"?t("Defence"):x.pos==="F"?t("Forward"):"",ageOf(x)!=null?ageOf(x)+" "+t("yrs"):""].filter(Boolean).join(" · ")}</span></div></button>`).join("")+`<button class="btn ghost full" type="button" id="addp">+ ${t("Add a player")}</button>`)}
function startAdd(){closeSheet();OB={};obStep=1;addMode=true;render();scrollTo(0,0)}

/* ---------- one click handler for everything outside onboarding ---------- */
document.addEventListener("click",e=>{if((!S.ob||addMode)&&!e.target.closest("#ov"))return;if(route==="fit"&&fitClick(e))return;if(e.target.closest("#fitgo")&&fitClick(e))return;const T=e.target;const q=s=>T.closest(s);let b;
 if(q("#shx")||T===$("ov")){closeSheet();return}
 if(b=q("[data-reset]")){const p=curP();if(p){p.plan=sugPlan(p.wt,p.cut,p.shot,p.cv);saveS();render()}return}
 if(b=q("[data-wish]")){e.stopPropagation();toggleWish(b.dataset.wish);return}
 if(b=q("[data-sarch]")||q("[data-srest]")){const p=curP();const id=b.dataset.sarch||b.dataset.srest;const se=seasonsOf(p).find(x=>x.id===id);if(se){se.arch=!!b.dataset.sarch;saveS();render();if(se.arch)toast(t("Season archived."))}return}
 if(b=q("[data-wmv]")){const mk=b.dataset.wmv,dir=b.dataset.wdir;const p=curP();const mine=S.wish.filter(w=>w.pid===p.id&&byKey[w.mk]);const i=mine.findIndex(w=>w.mk===mk);const j=i+(+dir);if(i<0||j<0||j>=mine.length)return;const a=S.wish.indexOf(mine[i]),c=S.wish.indexOf(mine[j]);[S.wish[a],S.wish[c]]=[S.wish[c],S.wish[a]];saveS();render();return}
 if(b=q("[data-crm]")){cmpSel=cmpSel.filter(x=>x!==b.dataset.crm);render();return}
 if(q("#cwish")){const p=curP();cmpSel=S.wish.filter(w=>w.pid===p.id&&byKey[w.mk]).slice(0,3).map(w=>byKey[w.mk].id);go("compare");return}
 if(q("#cclr")){cmpSel=[];document.querySelectorAll("[data-cmp]").forEach(x=>{x.setAttribute("aria-pressed","false");x.textContent=cmpLbl(false)});renderCmpBar();return}
 if(b=q("[data-sw]")){S.active=b.dataset.sw;saveS();closeSheet();render();return}
 if(q("#addp")){startAdd();return}
 if(b=q("[data-add]")){closeSheet();const v=b.dataset.add;openStickForm(null,v!=="1"?{mk:v,size:"",cv:""}:null);return}
 if(b=q("[data-edit]")){const x=S.locker.find(y=>y.id===b.dataset.edit);if(x)openStickForm(x);return}
 if(b=q("[data-broke]")){const x=S.locker.find(y=>y.id===b.dataset.broke);if(x){x.st="brk";x.end=today();x.what=x.what||"Shaft broke";saveS();render();if(brokeInWarranty(x))openClaim(x);else openStickForm(x)}return}
 if(b=q("[data-claim]")){const x=S.locker.find(y=>y.id===b.dataset.claim);if(x)openClaim(x);return}
 if(b=q("[data-sim]")){const m=byKey[b.dataset.sim];const p=curP();B=p?profileToB(p):blank();B.ref=String(M.indexOf(m));live={};shown=10;save();closeSheet();go("find");return}
 if(b=q("#l_otog"))return;
 if(b=q("[data-tried]")){const mk=b.dataset.tried;const p=curP();S.wish=S.wish.filter(w=>!(w.pid===p.id&&w.mk===mk));saveS();openStickForm(null,{mk,size:"",cv:"",st:"bak"});return}
 if(b=q("[data-kfind]")){const p=curP();B=p?profileToB(p):blank();B.shot=null;B.kick=b.dataset.kfind;B.strict=true;live={};shown=10;save();go("find");return}
 if(b=q("[data-k]")){kSel=b.dataset.k;render();return}
 if(b=q("[data-sfb]")){sfb=b.dataset.sfb;render();return}
 if(b=q("[data-buy]")){const m=byId[b.dataset.buy];if(m)openBuy(m);return}
 if(b=q("[data-open]")){const m=byId[b.dataset.open];if(m)openDetail(m);return}
 if(b=q("[data-go]")){e.preventDefault();closeSheet();go(b.dataset.go);return}
 if(q("#findnext")||q("#findnext2")){findFor(curP());return}
 if(b=q("[data-sug]")){const k=b.dataset.sug;const p=curP();if(k==="prof"){findFor(p);return}if(k==="cur"){const c=pLocker(p).find(x=>x.st==="cur"&&byKey[x.mk]);if(c){B.ref=String(M.indexOf(byKey[c.mk]));if(!B.cat&&p.wt)B.cat=sizeFor(p.wt,p.cut)?.cat||null}save();render();return}commitQ(k.slice(2));return}
 if(b=q("[data-rm]")){RM[b.dataset.rm](B);shown=10;save();render();return}
 if(q("#clr")){B=blank();live={};shown=10;save();render();return}
 if(q("#tog")){B.strict=B.strict===false;shown=10;save();redrawOut();return}
 if(q("#more")){shown+=10;redrawOut();return}
 if(q("#whob")){openWho();return}
 if(q("#meb")){go("me");return}
 if(q("#langb")){LANG=LANG==="fr"?"en":"fr";S.lang=LANG;saveS();render();return}
 if(b=q(".seg button")){const g=b.closest(".seg");g.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));if(g.id==="m_lang"){LANG=b.dataset.v;S.lang=LANG;saveS();render()}if(g.id==="r_rc"){const sel=$("r_rr");if(sel){sel.outerHTML=selH("r_rr",PROV[b.dataset.v]||[],"")}}return}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("ov").hidden)closeSheet();if((e.key==="Enter"||e.key===" ")&&e.target.matches(".pick[data-open]")){e.preventDefault();const m=byId[e.target.dataset.open];if(m)openDetail(m)}});
document.addEventListener("change",e=>{const tp=e.target.closest("[data-tp]");if(tp){const p=curP();const w=S.wish.find(x=>x.pid===p.id&&x.mk===tp.dataset.tp);if(w){w.tp=tp.value.replace(/\D/g,"");saveS();toast(t("Saved."))}}});

/* ---------- voice: Claude dictation first, browser speech as fallback ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const vo=$("vo"),vtx=$("vtx"),vst=$("vst");
let rec=null,heard="",DIC=null,dicOn=false;
const voiceDone=()=>{vo.hidden=true;const h=heard.trim();live={};if(h){const q=$("q");if(q)q.value="";commitQ(h)}else redrawOut()};
const liveUpd=s=>{vtx.textContent="“"+s+"”";live=parse(s);redrawOut()};
(async()=>{try{if(window.claude&&claude.use){DIC=await claude.use("dictation");if(DIC){
 DIC.onPartial(({text})=>liveUpd((heard+" "+text).trim()));
 DIC.onFinal(({text})=>{heard=(heard+" "+text).trim();liveUpd(heard)});
 DIC.onState(({state})=>{if(state==="listening"||!dicOn)return;dicOn=false;voiceDone()})}}}catch(e){DIC=null}})();
function startVoice(){vst.textContent=t("Listening…");$("vhint").textContent=t("Tap the mic when you're done");
 if(DIC){heard="";vtx.textContent="";vo.hidden=false;dicOn=true;DIC.start().catch(err=>{dicOn=false;vo.hidden=true;toast(String(err&&(err.message||err)).includes("not_granted")?t("Microphone not allowed. Type instead."):t("Voice didn't start. Type instead."))});return}
 if(!SR){toast(t("Voice isn't available here. Type instead."));$("q")&&$("q").focus();return}
 heard="";vtx.textContent="";vo.hidden=false;rec=new SR();rec.lang=LANG==="fr"?"fr-CA":"en-CA";rec.interimResults=true;rec.continuous=false;
 rec.onresult=ev=>{let s="";for(const r of ev.results)s+=r[0].transcript;heard=s;liveUpd(s)};
 rec.onerror=ev=>{vo.hidden=true;live={};redrawOut();toast(ev.error==="not-allowed"||ev.error==="service-not-allowed"?t("Microphone not allowed. Type instead."):ev.error==="no-speech"?t("Didn't hear anything. Try again."):t("Voice didn't start. Type instead."))};
 rec.onend=voiceDone;try{rec.start()}catch(e){vo.hidden=true;toast(t("Voice didn't start. Type instead."))}}
$("vstop").addEventListener("click",()=>{try{if(DIC&&dicOn){DIC.stop();return}rec&&rec.stop()}catch(e){}});

/* ---------- private sync when signed in ---------- */
(async()=>{try{if(!window.claude||!claude.use)return;const db=await claude.use("db"),us=await claude.use("user");if(!db||!us)return;const id=await us.id();if(!id)return;
 const ref=db.doc("data/users/"+id+"/state");let ready=false,tm=null;
 syncFn=()=>{if(!ready)return;clearTimeout(tm);tm=setTimeout(()=>ref.set({json:JSON.stringify(S),t:S.t}).catch(()=>{}),800)};
 const snap=await ref.get();if(snap.metadata&&snap.metadata.fromCache)return;const d=snap.exists?snap.data():null;
 if(d&&d.t>(S.t||0)){try{S=Object.assign(blankS(),JSON.parse(d.json));if(S.players.length)S.ob=true;LANG=S.lang||LANG;localStorage.setItem("shp1",JSON.stringify(S))}catch(e){}if(!sheetOn)render()}
 ready=true;if(!d||d.t<(S.t||0))syncFn()}catch(e){}})();

/* ---------- start ---------- */
$("shx").addEventListener("click",closeSheet);
if(S.players.length)S.ob=true;
{const h=location.hash.slice(1);route=ROUTES.includes(h)?h:"home"}
render();

/* ---------- compare: its own screen ---------- */
function cmpOptions(sel){const p=curP();const grp=[];const used=new Set();
 const opt=m=>`<option value="${m.id}" ${m.id===sel?"selected":""}>${esc(nmOf(m))}</option>`;
 if(p){const bag=pLocker(p).map(x=>byKey[x.mk]).filter(Boolean);const wl=S.wish.filter(w=>w.pid===p.id).map(w=>byKey[w.mk]).filter(Boolean);
  if(bag.length)grp.push(`<optgroup label="${t("{n}'s sticks",{n:esc(pname(p))})}">${[...new Set(bag)].map(opt).join("")}</optgroup>`);
  if(wl.length)grp.push(`<optgroup label="${t("Wishlist")}">${wl.map(opt).join("")}</optgroup>`)}
 BR.forEach(([,b])=>grp.push(`<optgroup label="${b}">${M.filter(m=>m.b===b).sort((a,c)=>nmOf(a).localeCompare(nmOf(c))).map(opt).join("")}</optgroup>`));
 return `<option value="">${t("Choose a stick")}</option>`+grp.join("")}
function compareView(){cmpSel=cmpSel.filter(i=>byId[i]).slice(0,3);const ms=cmpSel.map(i=>byId[i]);
 const slots=[0,1,2].map(i=>`<label class="f">${i<2?t("Stick {n}",{n:i+1}):t("Stick 3 (optional)")}<select class="fld" data-cslot="${i}">${cmpOptions(cmpSel[i]||"")}</select></label>`).join("");
 return `<div class="wrap" style="padding-top:8px"><h1 style="font-size:26px;margin:6px 2px 4px">${t("Compare sticks")}</h1><p class="mut" style="margin:0 2px 12px">${t("Pick 2 or 3 sticks to see them side by side.")}</p>
 <div class="card">${slots}</div>${ms.length>=2?cmpBody(ms):`<div class="empty"><b>${t("Pick at least 2 sticks")}</b>${t("Tip: the list starts with the player's own sticks and wishlist.")}</div>`}</div>`}
function bindCompare(){document.querySelectorAll("[data-cslot]").forEach(el=>el.onchange=()=>{const i=+el.dataset.cslot;const v=el.value;const a=[0,1,2].map(j=>j===i?v:(cmpSel[j]||""));cmpSel=a.filter(Boolean).filter((x,k,arr)=>arr.indexOf(x)===k);render()})}
