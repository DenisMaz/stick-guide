/* ================= Sticks Helper consumer app ================= */
const $=id=>document.getElementById(id);
const I={
 home:'<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
 find:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 locker:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M9 11h.01M15 11h.01"/>',
 heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 learn:'<path d="M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4zM20 5h-4a3 3 0 0 0-3 3"/><path d="M20 5v13h-6"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 send:'<path d="M12 19V5M5 12l7-7 7 7"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 warn:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
 shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
 grow:'<path d="M12 20V8M7 13l5-5 5 5"/><path d="M5 4h14"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'
};
const ic=(n,s=22,w=2.2)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ---------- language ---------- */
const FR={"Home":"Accueil","Find":"Trouver","Locker":"Casier","Wishlist":"Souhaits","Learn":"Apprendre","Get started":"Commencer","Just browse sticks":"Juste parcourir les bâtons","Next":"Suivant","Back":"Retour","Skip":"Passer","Me, I play":"Moi, je joue","My kid":"Mon enfant","Both":"Les deux","Who are you setting up?":"Pour qui configurez-vous l'app?","Tell us about the player":"Parlez-nous du joueur","Name or nickname":"Nom ou surnom","Birth year":"Année de naissance","Position":"Position","Forward":"Attaquant","Defence":"Défenseur","Goalie":"Gardien","Shoots":"Lance","Left":"Gauche","Right":"Droite","Size and game":"Taille et style de jeu","Weight (lb)":"Poids (lb)","Height":"Taille","How do they score?":"Comment marque-t-il?","Quick release, in tight":"Tir rapide, près du filet","A bit of everything":"Un peu de tout","Heavy shot, one-timers":"Tir puissant, tirs sur réception","Not sure yet":"Pas encore sûr","Stick they use now (optional)":"Bâton utilisé maintenant (optionnel)","Flex":"Flex","Curve":"Courbe","Find my next stick":"Trouver mon prochain bâton","In the bag":"Dans le sac","Picks for {n}":"Choix pour {n}","See all":"Tout voir","This season":"Cette saison","Spent":"Dépensé","Sticks":"Bâtons","Avg life":"Durée moy.","Kick points":"Points de flexion","Curves":"Courbes","Buying guide":"Guide d'achat","All sticks":"Tous les bâtons","Add a stick":"Ajouter un bâton","Save":"Enregistrer","Delete":"Supprimer","Cancel":"Annuler","Edit":"Modifier","Where to buy":"Où acheter","Compare":"Comparer","Details":"Détails","Your data":"Vos données","Language":"Langue","Players":"Joueurs","Add a player":"Ajouter un joueur","Growth check":"Suivi de croissance","Update height and weight":"Mettre à jour taille et poids","Warranty":"Garantie","Claim kit":"Dossier de réclamation","Receipt photo":"Photo du reçu","Price paid":"Prix payé","Bought on":"Acheté le","Status":"Statut","Using it now":"Utilisé maintenant","Backup":"De rechange","Broke":"Brisé","Retired":"Retraité","Outgrew it":"Trop petit","Sold or gave away":"Vendu ou donné","Season stats":"Statistiques de la saison","Goals":"Buts","Assists":"Passes","Points":"Points","Best pick":"Meilleur choix","Also great":"Aussi excellents","Show close matches":"Voir les choix proches","Exact matches only":"Correspondances exactes","Type or say what you're looking for":"Écrivez ou dites ce que vous cherchez","Use {n}'s profile":"Utiliser le profil de {n}","Like my current stick":"Comme mon bâton actuel","Under $200":"Moins de 200 $","Best deal":"Meilleur prix","{n}'s next stick is a tap away.":"Le prochain bâton de {n} est à portée de main.","days left":"jours restants","Private by default. Only you see your profiles.":"Privé par défaut. Vous seul voyez vos profils.","I'm this player's parent or guardian.":"Je suis le parent ou tuteur de ce joueur.","Show {n}'s picks":"Voir les choix pour {n}","{n}'s stick plan":"Le plan bâton de {n}","Size":"Grandeur","Senior":"Senior","Intermediate":"Intermédiaire","Junior":"Junior","Youth":"Enfant","Kick that suits":"Flexion qui convient","Your hockey sticks, sorted.":"Vos bâtons de hockey, bien organisés.","Players and hockey parents":"Joueurs et parents de hockeyeurs","Clear":"Effacer","Add measurement":"Ajouter une mesure","Copy all my data":"Copier toutes mes données","Delete all my data":"Supprimer toutes mes données"};
let LANG="en";
const t=(s,v)=>{let r=LANG==="fr"&&FR[s]||s;if(v)for(const k in v)r=r.split("{"+k+"}").join(v[k]);return r};

/* ---------- data ---------- */
const mkey=m=>m.b+"|"+m.m;
const byKey=Object.fromEntries(M.map(m=>[mkey(m),m]));
M.forEach((m,i)=>m.id="m"+i);
const byId=Object.fromEntries(M.map(m=>[m.id,m]));
const nmOf=m=>`${m.b} ${m.m.replace(/\s*\([^)]*\)/g,"")}`;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const dayMs=864e5;
const dParse=s=>new Date(s+"T12:00:00");
const daysSince=s=>s?Math.round((Date.now()-dParse(s))/dayMs):null;
const fmtD=s=>s?dParse(s).toLocaleDateString(LANG==="fr"?"fr-CA":"en-CA",{year:"numeric",month:"short",day:"numeric"}):"";
const money=n=>fmtMoney(n);
const blankS=()=>({players:[],active:null,locker:[],wish:[],t:0,lang:"en",ob:false});
let S=blankS();
try{const s=JSON.parse(localStorage.getItem("shp1")||"null");if(s)S=Object.assign(blankS(),s)}catch(e){}
LANG=S.lang||"en";
let RC={};try{RC=JSON.parse(localStorage.getItem("shp1r")||"{}")}catch(e){}
const saveRC=()=>{try{localStorage.setItem("shp1r",JSON.stringify(RC))}catch(e){toast("Photo too large to keep on this device.")}};
let syncFn=null;
const saveS=()=>{S.t=Date.now();try{localStorage.setItem("shp1",JSON.stringify(S))}catch(e){}if(syncFn)syncFn()};
const curP=()=>S.players.find(p=>p.id===S.active)||S.players.find(p=>p.name)||null;
const pname=p=>p&&p.name?p.name:t("Player");
const ageOf=p=>{const y=+p.by;return y>1900?new Date().getFullYear()-y:null};
const isKid=p=>{const a=ageOf(p);return a!=null&&a<14};
const initials=p=>(p&&p.name?p.name.trim()[0]:"?").toUpperCase();
const CATF={S:"Senior",I:"Intermediate",J:"Junior",Y:"Youth"};
const catName=c=>t(CATF[c]||"");
const kname=k=>KN[k]||k;
const kdesc=m=>m.k==="unknown"?"Kick not verified":`${KN[m.k]} kick`;
/* sizing: half body weight, ~3% stiffer per inch cut */
function sizeFor(wt,cut){const w=+wt;if(!(w>20&&w<400))return null;const target=w/2;const buy=target/(1+.03*(+cut||0));const cat=buy<=32?"Y":buy<=52?"J":buy<=66?"I":"S";const lo=Math.max(10,Math.round((buy-10)/5)*5),hi=Math.round(buy/5)*5;return {target,buy,cat,lo,hi}}
const CATORD={Y:0,J:1,I:2,S:3};
const season=()=>{const d=new Date();const y=d.getMonth()>=7?d.getFullYear():d.getFullYear()-1;return {start:`${y}-08-01`,end:`${y+1}-07-31`,label:`${y}-${String(y+1).slice(2)}`}};
const pLocker=p=>S.locker.filter(x=>x.pid===(p&&p.id));
const lifeDays=x=>x.d&&x.end?Math.round((dParse(x.end)-dParse(x.d))/dayMs):null;
const warrLeft=x=>{if(!x.d)return null;const w=+x.wd||30;return w-daysSince(x.d)};
const brokeInWarranty=x=>x.st==="brk"&&x.d&&x.end&&lifeDays(x)<=(+x.wd||30);
const LST={cur:"Using it now",bak:"Backup",brk:"Broke",ret:"Retired",out:"Outgrew it",gone:"Sold or gave away"};
const WHAT=["","Blade cracked","Shaft broke","Broke on a slapshot","Broke on a slash or hit","Worn out","Outgrew it","Didn't like the feel","Lost or stolen"];

/* ---------- small ui helpers ---------- */
const toast=s=>{const el=$("toast");el.textContent=s;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>el.hidden=true,3800)};
let sheetOn=null;
function openSheet(title,html,after){$("sht").textContent=title;$("shb").innerHTML=html;$("ov").hidden=false;sheetOn=title;if(after)after();setTimeout(()=>{const f=$("shb").querySelector("input,select,button");if(f&&!matchMedia("(hover:none)").matches)f.focus({preventScroll:true});document.querySelector(".sheet").scrollTop=0},50)}
const closeSheet=()=>{$("ov").hidden=true;sheetOn=null};
$("shx").addEventListener("click",closeSheet);
$("ov").addEventListener("click",e=>{if(e.target===$("ov"))closeSheet()});
addEventListener("keydown",e=>{if(e.key==="Escape"){closeSheet();if(typeof stopV==="function")stopV()}});
const heartBtn=m=>{const on=inWish(m);return `<button type="button" class="heart" data-wish="${esc(mkey(m))}" aria-pressed="${on}" aria-label="${on?"Remove from":"Save to"} wishlist">${ic("heart",24,2)}</button>`};
const inWish=m=>{const p=curP();return !!(p&&S.wish.some(w=>w.pid===p.id&&w.mk===mkey(m)))};
const ringSvg=(left,total)=>{const f=Math.max(0,Math.min(1,left/total));const c=2*Math.PI*19;const col=left<=5?"var(--red)":"var(--green)";return `<svg class="ring" width="52" height="52" viewBox="0 0 44 44" role="img" aria-label="${left} of ${total} warranty days left"><circle cx="22" cy="22" r="19" fill="none" stroke="var(--card2)" stroke-width="5"/><circle cx="22" cy="22" r="19" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(c*f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 22 22)"/><text x="22" y="26" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">${left}d</text></svg>`};
/* stick diagram: where it bends */
const KF={ultra:[.9],low:[.8],duo:[.8,.46],lowmid:[.66],hybrid:[.5,.8],adaptive:[.5,.8],mid:[.5]};
function stickSvg(k,o={}){const fs=KF[k];const ink=o.ink||"currentColor";const p=f=>[14+244*f,14+72*f];
 let marks="";if(fs){if((k==="hybrid"||k==="adaptive")){const[a,b]=[p(fs[0]),p(fs[1])];marks=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#D7263D" stroke-width="14" stroke-linecap="round" opacity=".55"/>`}else fs.forEach((f,i)=>{const q=p(f);marks+=`<circle cx="${q[0]}" cy="${q[1]}" r="${i?8:11}" fill="#D7263D" stroke="${o.bg||"#fff"}" stroke-width="3"/>`})}
 const anim=o.anim&&fs&&!matchMedia("(prefers-reduced-motion: reduce)").matches;const f0=fs?fs[0]:.5;const bp=p(f0);const ctrl=`${bp[0]+10} ${bp[1]-14}`;
 const shaft=anim?`<path d="M14 14 Q136 50 258 86" stroke="${ink}" stroke-width="9" fill="none" stroke-linecap="round"><animate attributeName="d" dur="2.4s" repeatCount="indefinite" values="M14 14 Q136 50 258 86;M14 14 Q${ctrl} 258 86;M14 14 Q136 50 258 86" keyTimes="0;.45;1"/></path>`:`<line x1="14" y1="14" x2="258" y2="86" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>`;
 return `<svg class="stick" viewBox="0 0 340 116" role="img" aria-label="${esc(KN[k]||"")} kick: where the stick bends">${shaft}<path d="M254 85 Q292 102 332 96" stroke="${ink}" stroke-width="11" fill="none" stroke-linecap="round"/>${marks}<text x="14" y="40" font-size="12" fill="${ink}" opacity=".7">${t("hands")}</text><text x="292" y="114" font-size="12" fill="${ink}" opacity=".7">${t("blade")}</text></svg>`}
