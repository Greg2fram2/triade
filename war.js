/* Le Siège, 2 contre 1 : moteur sans affichage. À gauche deux châteaux alliés (récolter, se développer, défendre, attaquer), à droite le portail du méchant.
   Places : 0 = méchant, 1 = allié du haut, 2 = allié du bas. Reprend les unités et les contres de engine.js (TYPES, LV2...). */
const SG=(()=>{
const WAVES=8,FIRST=24,GAP=33,LASTCALL=55, /* vagues, première vague, intervalle ; après la dernière, temps à tenir */
 CX=150,CY=[0,132,360],GX=1072,GY=250,HPC=1300,HPP=8500,CAPA=30,CAPV=75,TOP=62,BOT=432,
 PTS=n=>7.5+n*2.4, /* points du méchant pour la vague n (0 = première) */
 REFUND=.03;     /* points gagnés par pièce d'ennemi tuée */
/* troupes du méchant : t = unité de base (comportement), w = première vague où elle est disponible, p = points */
const V={
 gob:{name:'Gobelin',t:'grunt',w:0,p:1,hp:56,dmg:8,cd:.7,sp:84,st:.5,txt:'petit et rapide, en nombre'},
 sque:{name:'Squelette',t:'grunt',w:0,p:2,hp:160,dmg:14,cd:.8,sp:60,st:1,txt:'fait masse pour pas cher'},
 orc:{name:'Orc',t:'grunt',w:0,p:4,hp:290,dmg:20,cd:.85,sp:56,st:1.2,txt:'solide au contact'},
 arc:{name:'Chasseur',t:'archer',w:0,p:3,hp:92,dmg:20,cd:.85,sp:58,r:165,st:.35,txt:'tire de loin, abat les dragons'},
 sap:{name:'Sapeur',t:'grunt',w:0,p:3,hp:125,dmg:0,cd:1,sp:98,boom:240,txt:'court au château et explose'},
 loup:{name:'Loup',t:'cavalry',w:0,p:5,hp:150,dmg:19,cd:.75,sp:140,st:.6,txt:'charge, tombe sur les archers'},
 pil:{name:'Pillard',t:'cavalry',w:1,p:4,hp:165,dmg:12,cd:.9,sp:135,st:.5,steal:22,txt:'contourne les soldats, vole l\'or'},
 giv:{name:'Archer de givre',t:'archer',w:1,p:4,hp:110,dmg:17,cd:.95,sp:56,r:170,st:.3,ice:2.2,txt:'ralentit ceux qu\'il touche'},
 lich:{name:'Liche',t:'mage',w:1,p:6,hp:180,dmg:23,cd:.85,sp:54,r:145,st:.35,txt:'relève les morts en zombies'},
 cham:{name:'Chaman',t:'mage',w:2,p:6,hp:140,dmg:9,cd:1,sp:54,r:140,st:.3,heal:13,txt:'soigne les monstres autour'},
 champ:{name:'Champion',t:'grunt',w:2,p:8,hp:430,dmg:27,cd:.9,sp:52,st:1.3,armor:.45,txt:'armure : craint peu les flèches'},
 cata:{name:'Catapulte',t:'catapult',w:2,p:7,hp:130,dmg:55,cd:2.8,sp:42,r:270,st:1.5,txt:'écrase les groupes de très loin'},
 wyv:{name:'Wyverne',t:'dragon',w:3,p:9,hp:350,dmg:31,cd:1,sp:98,r:75,st:.7,txt:'vole : seuls archers et mages l\'atteignent'},
 chev:{name:'Chevalier noir',t:'cavalry',w:3,p:11,hp:460,dmg:34,cd:.85,sp:112,st:.9,charge:1.5,txt:'charge énorme, brise les lignes'},
 ogre:{name:'Ogre',t:'grunt',w:4,p:14,hp:1050,dmg:48,cd:1.3,sp:42,zone:36,st:2,big:1,txt:'frappe en zone, démolit les châteaux'},
 drag:{name:'Dragon d\'os',t:'dragon',w:5,p:24,hp:1150,dmg:36,cd:1.05,sp:62,r:95,zone:34,st:1.1,big:1,txt:'le boss volant'}
},VK=Object.keys(V);
const A={peon:{},grunt:{st:1},archer:{st:.35},cavalry:{st:.6},catapult:{st:1.3},dragon:{st:.6},mage:{st:.35}},AK=['peon','grunt','archer','catapult','cavalry','dragon','mage'];
for(const k of AK){const T=TYPES[k];Object.assign(A[k],{name:T.name,t:k,hp:T.hp,dmg:T.dmg,cd:T.cd,sp:T.speed,r:T.range>40?T.range:0,g:T.cost,wd:T.wood})}
A.grunt.name='Fantassin';
const Z={name:'Zombie',t:'zombie',hp:85,dmg:9,cd:.85,sp:50,st:1};
const KIND=[...VK,...AK,'zomb'],D=k=>V[k]||A[k]||Z;
/* déblocages et améliorations des alliés, château : mêmes prix qu'au 1 contre 1 */
const UNLOCK={archer:'tir',catapult:'tir',cavalry:'cav',dragon:'drake',mage:'necro'};
/* améliorations très chères : impossible de tout prendre, chaque allié doit se spécialiser */
const TECHC={tir:[120,70],cav:[190,90],drake:[320,230],necro:[180,120]},LVC={peon:[280,170],grunt:[230,130],archer:[230,150],catapult:[260,200],cavalry:[240,140],dragon:[360,280],mage:[270,200]};
/* or : prime par ennemi tué, et tas qui apparaissent sur la carte [chance, montant, taille] */
const BOUNTY=p=>Math.round(2+p*1.5),PILES=[[.58,40,0],[.31,90,1],[.11,240,2]],PLIFE=26;
const CASTLES=[{r:225,n:1,cd:1.35},{g:170,w:130,r:232,n:2,cd:1.5},{g:320,w:260,r:240,n:3,cd:1.45}],CDMG=42,CUP=350;
const RAIN={cd:50,r:66,dmg:95},GIFT=50;
/* le travail d'équipe, clé de la victoire des alliés : UNI = les troupes des deux joueurs côte à côte frappent plus fort et encaissent mieux ;
   STORM = deux pluies de feu presque ensemble au même endroit deviennent une tempête */
const UNI={r:105,n:2,dmg:1.35,def:.7},STORM={t:4,d:130,r:125,dmg:120,stun:1.8};
/* cartes : chacune a ses deux événements perturbateurs */
const EV={crue:{name:'Crue',d:11,txt:'la rivière déborde'},brume:{name:'Brouillard',d:14,txt:'les tirs portent moins loin'},meteo:{name:'Météores',d:5,txt:'il pleut du feu'},seisme:{name:'Séisme',d:7,txt:'tout le monde vacille, tours muettes'},blizz:{name:'Blizzard',d:13,txt:'les alliés gèlent sur place'},morts:{name:'Réveil des morts',d:1.5,txt:'les tombes s\'ouvrent'}};
const MAPS={vallee:{name:'La vallée',ev:['crue','brume']},volcan:{name:'Le volcan',ev:['meteo','seisme']},neige:{name:'Les tombes gelées',ev:['blizz','morts']}},EVCD=40;
let S,R=Math.random;
const id2=(x,y)=>x*x+y*y,near2=(a,b,r)=>id2(a.x-b.x,a.y-b.y)<r*r,ev=(...e)=>S.ev.push(e),ri=Math.round;
/* ---- carte : moitié haute tirée au sort, moitié basse en miroir, pour que les deux alliés soient à égalité ---- */
function genMap(key,seed){
  const q=rng(seed),rr=(a,b)=>a+q()*(b-a),M={key,seed,nodes:[],rocks:[],rivers:[],bushes:[],well:{x:612,y:MID}},so=[{x:612,y:MID,r:40}];
  if(key==='vallee')M.rivers.push({x:600,w:46,a:0,k:0,p:0}),M.well=null;
  const free=(x,y,r,g)=>so.every(o=>hyp(o.x-x,o.y-y)>o.r+r+g)&&MID-y>r*.7&&!M.rivers.some(v=>Math.abs(x-v.x)<v.w/2+r+8);
  const put=(k,x0,x1,y0,y1,a)=>{for(let n=0;n<80;n++){const r=k==='g'?26:28,x=rr(x0,x1),y=rr(y0,y1);if(!free(x,y,r,26))continue;so.push({x,y,r});M.nodes.push({k,x,y,r,amt:a},{k,x,y:H-y,r,amt:a});return}};
  const sw=q()<.5;put(sw?'g':'w',265,345,70,84,560);put(sw?'w':'g',255,330,190,212,560);put('g',420,540,80,190,700);put('w',420,540,80,190,700);put(q()<.5?'g':'w',690,800,80,130,900);
  for(let n=0;n<40&&M.rocks.length<(key==='volcan'?8:4);n++){const r=rr(13,22),x=rr(430,940),y=rr(90,215);if(!free(x,y,r,34))continue;so.push({x,y,r});M.rocks.push({x,y,r},{x,y:H-y,r})}
  for(let n=0;n<40&&M.bushes.length<(key==='volcan'?2:6);n++){const r=rr(26,38),x=rr(400,900),y=rr(85,205);if(!free(x,y,r*.7,18))continue;so.push({x,y,r});M.bushes.push({x,y,r},{x,y:H-y,r})}
  return M}
function make(n,key='vallee',seed){
  seed=seed??Math.floor(Math.random()*2**31);const map=genMap(key,seed);
  S={n,key,seed,map,t:0,count:3,over:false,win:-1,ph:HPP,pcd:0,units:[],corpses:[],shots:[],ev:[],uid:0,nodes:map.nodes.map(o=>o.amt),well:{full:false,next:22},
   pts:PTS(0),wave:0,next:FIRST,plan:[],prev:[],goal:1,flow:0,evt:{},evcd:[18,30],evlock:0,rocks:[],piles:[],pnext:9,pid:0,kills:[0,0,0],
   al:[null,1,2].map((_,i)=>i?{i,gold:140,wood:90,tech:0,lv:0,def:0,hp:HPC,max:HPC,cd:0,alive:true,stance:'def',harv:1,train:[],rain:22,won:0,think:R(),hurt:0}:null)};
  for(const i of[1,2]){for(let k=0;k<4;k++)spawn('peon',i);spawn('grunt',i);spawn('grunt',i)}
  return S}
const home=i=>S.al[i].alive?i:3-i; /* château tombé : on se replie chez l'allié */
const lv2=(i,k)=>i&&!!(S.al[i].lv>>AK.indexOf(k)&1),open=(a,k)=>!UNLOCK[k]||!!(a.tech>>TKEYS.indexOf(UNLOCK[k])&1);
const hard=()=>1+.05*S.wave;
function spawn(k,own,x,y){const d=D(k),hp=d.hp*(own?(k==='grunt'&&lv2(own,k)?LV2.hp:1):hard()),h=own?home(own):0;
  const u={id:++S.uid,k,t:d.t,own,side:own?0:1,x:x??(own?CX+22:GX-6),y:y??(own?CY[h]+26+(R()-.5)*46:GY+(R()-.5)*60),py:(R()-.5),hp,max:hp,cd:R()*.4,atk:0,face:own?1:-1,stun:0,root:0,cast:0,rc:1,run:0,still:0,calm:9,tg:null,look:R()*.2,hide:0,scared:false,carry:0,load:0,job:null,node:-1,work:0,working:false,shield:false,goal:0,vx:0,vy:0,esc:false};
  S.units.push(u);return u}
/* ---- dégâts ---- */
function damage(u,n,src,own){
  if(u.dead||u.t==='peon')return;u.calm=0;if(u.shield&&(src==='arrow'||src==='rock')){n*=src==='rock'?SHIELD_ROCK:SHIELD;ev('s','tink')}
  if(u.uni)n*=UNI.def;const D0=D(u.k);if(D0.armor&&src==='arrow')n*=D0.armor;
  u.hp-=n;if(u.hp>0)return;u.dead=true;const last=u.k==='zomb'||u.t==='mage'||u.t==='catapult'||u.k==='gob'||u.k==='sap';if(D0.boom){ev('b',ri(u.x),ri(u.y),40);for(const e of S.units)if(!e.side&&!e.dead&&e.t!=='peon'&&near2(e,u,40))damage(e,40,'rock',0)}
  if(!last)S.corpses.push({side:u.side,x:u.x,y:u.y,t:CORPSE});ev('d',ri(u.x),ri(u.y),KIND.indexOf(u.k),u.face,u.own,lv2(u.own,u.k)?1:0);
  if(u.side){if(own){S.kills[own]++;const g=u.k==='zomb'?1:BOUNTY(D(u.k).p);earn(own,g,u.x,u.y-20)}}else{const p=((u.t==='zombie'?20:D(u.k).g+D(u.k).wd))*REFUND;S.pts+=p;S.kills[0]++}}
function earn(i,n,x,y){S.al[i].gold+=n;S.al[i].won+=n;ev('g',ri(x),ri(y),n,i,1)}
function hitCastle(i,n){const a=S.al[i];if(!a.alive)return;a.hp-=n;a.hurt=S.t;ev('h',i,ri(n));
  if(a.hp<=0){a.hp=0;a.alive=false;ev('fall',i);S.pts+=6;for(const u of S.units)if(u.side===1&&u.goal===i)u.goal=3-i;if(!S.al[3-i].alive)finish(0)}}
function hitPortal(n,own){n*=Math.min(1,.25+.125*S.wave); /* le portail s'affaiblit de vague en vague */ S.loot=(S.loot||0)+n;if(S.loot>=120&&own){S.loot=0;S.al[own].gold+=10;ev('g',ri(GX-20),ri(GY-60),10,own,1)}S.ph=Math.max(0,S.ph-n);ev('hp',ri(n));if(S.ph<=0)finish(1)}
function finish(w){if(S.over)return;S.over=true;S.win=w;ev('end')}
/* ---- voir et viser ---- */
const fog=()=>S.evt.brume>0;
const reach=u=>{const d=D(u.k);return d.r?d.r*(u.own&&u.k==='archer'&&lv2(u.own,'archer')?LV2.range:1)*(u.own&&fog()?.6:1):d.big?30:u.t==='cavalry'?25:21};
const shooter=t=>t==='archer'||t==='mage';
function bush(u,e){for(const b of S.map.bushes){const r2=b.r*b.r;if(id2(b.x-u.x,b.y-u.y)<r2)continue;const dx=e.x-u.x,dy=e.y-u.y,l=dx*dx+dy*dy||1,k=((b.x-u.x)*dx+(b.y-u.y)*dy)/l;if(k<=0)continue;const q=Math.min(1,k);if(id2(b.x-u.x-q*dx,b.y-u.y-q*dy)<r2*.72)return true}return false}
function post(u){ /* où se tenir en défense */
  const a=S.al[u.own],h=a.stance==='aide'?home(3-u.own):home(u.own),off={grunt:150,archer:92,cavalry:75,catapult:48,dragon:100,mage:62,zombie:160}[u.t];return[CX+off+(u.t==='dragon'?0:(u.id*7%5-2)*9),clamp(CY[h]+u.py*165,TOP+10,BOT-6),h]}
function findTarget(u){
  const d=D(u.k),rg=reach(u),sh=shooter(u.t),cat=u.t==='catapult';let see=Math.max(TYPES[u.t==='zombie'?'zombie':u.t].sight,rg+45),best=null,bs=1e9,gx=0,gy=0,zone=0;
  if(d.boom)return null;if(d.steal)see=34;else if(u.side&&!d.r)see=125;if(!u.side&&S.al[u.own].stance!=='atk'){const p=post(u);gx=CX+120;gy=CY[p[2]];zone=u.t==='cavalry'?290:215;if(u.t==='grunt')see=170}
  for(const e of S.units){if(e.side===u.side||e.dead||e.t==='peon')continue;if(e.t==='dragon'&&!sh)continue;
    const q=id2(e.x-u.x,e.y-u.y);if(q>see*see)continue;if(zone&&q>rg*rg&&id2(e.x-gx,(e.y-gy)*1.15)>zone*zone)continue;let s=Math.sqrt(q);
    if(s>55&&u.t!=='dragon'&&e.t!=='dragon'&&bush(u,e))continue;
    if(cat){if(s<112)s+=500;else if(S.units.some(o=>o.side===u.side&&!o.dead&&o.t!=='peon'&&near2(o,e,40)))continue}
    if(sh&&(e.shield||e.t==='cavalry'&&e.run>90))s+=60;if(e.t==='dragon')s-=60;if(e===u.tg)s-=18;if(s<bs){bs=s;best=e}}
  return best}
/* ---- déplacement ---- */
function slow(u){let k=1;if(u.cold>0)k*=.5;if(u.own&&S.evt.blizz>0)k*=.55;if(u.t!=='dragon')for(const v of S.map.rivers){const fl=S.evt.crue>0,w=v.w/2*(fl?2.6:1);if(Math.abs(u.x-v.x)<w){u.run=0;k*=u.own?(fl?.32:MUD):.8}}return k}
function move(u,tx,ty,sp,dt){
  const dx=tx-u.x,dy=ty-u.y,d=hyp(dx,dy);if(d<1)return;sp*=slow(u);const s=Math.min(d,sp*dt);let nx=u.x+dx/d*s,ny=u.y+dy/d*s;
  if(u.t!=='dragon'){const N=S.map.nodes,K=S.map.rocks;for(let i=0;i<N.length+K.length+3;i++){let o;if(i<N.length){if(S.nodes[i]<=0)continue;o=N[i]}else if(i<N.length+K.length)o=K[i-N.length];else{const k=i-N.length-K.length;o=k===2?S.map.well&&{x:S.map.well.x,y:S.map.well.y,r:18}:{x:CX-66,y:CY[k+1]+22,r:62};if(!o)continue}
    const r=o.r+7,ox=nx-o.x,oy=ny-o.y;if(ox>=r||ox<=-r||id2(ox,oy)>=r*r)continue;const q=hyp(ox,oy)||1,ax=ox/q,ay=oy/q;let px=-ay,py=ax,c=px*dx+py*dy;if(Math.abs(c)<d*.08)c=u.id%2?1:-1;if(c<0){px=-px;py=-py}nx=o.x+ax*r+px*s;ny=o.y+ay*r+py*s}}
  u.x=nx;u.y=ny;u.moving=true;u.run+=s;if(Math.abs(dx)>2)u.face=Math.sign(dx)}
/* ---- frapper ---- */
function strike(u,t){
  const d=D(u.k),pw=(u.own&&u.k==='cavalry'&&lv2(u.own,'cavalry')?LV2.dmg:1)*(u.own?(u.uni?UNI.dmg:1):1+.03*S.wave);u.cd=d.cd/(u.own&&u.k==='catapult'&&lv2(u.own,'catapult')?LV2.rate:1);u.atk=.35;if(Math.abs(t.x-u.x)>1)u.face=Math.sign(t.x-u.x);
  const zone=(r,n,src)=>{for(const e of S.units)if(e.side!==u.side&&!e.dead&&e!==t&&(e.t!=='dragon')&&near2(e,t,r))damage(e,n,src,u.own)};
  if(u.t==='cavalry'&&u.run>100){const q=hyp(t.x-u.x,t.y-u.y)||1;if(!D(t.k).big){t.stun=.35;t.x+=(t.x-u.x)/q*20;t.y+=(t.y-u.y)/q*20}ev('c',ri(t.x),ri(t.y));damage(t,50*pw*(d.charge||1),'hit',u.own);zone(30,10,'hit');u.run=0}
  else if(u.t==='dragon'){const z=d.zone||(u.own&&lv2(u.own,'dragon')?28:0);ev('fl',ri(u.x+u.face*22),ri(u.y-FLY-6),ri(t.x),ri(t.y-6));damage(t,d.dmg*pw,'fire',u.own);if(z)zone(z,d.dmg*.7*pw,'fire')}
  else if(shooter(u.t)){let n=d.dmg*pw;for(const e of S.units)if(e.side!==u.side&&!e.dead&&!D(e.k).r&&e.t!=='peon'&&near2(e,u,CLOSE)){n*=CLOSE_DMG;break}shot(u.x+u.face*10,u.y-14,t,n,u.own,u.t==='mage'?1:d.ice?4:0,d.ice)}
  else if(u.t==='catapult')rock(u,t.x+(t.vx||0)*.15,t.y+(t.vy||0)*.15,d.dmg*pw);
  else{damage(t,d.dmg*pw,'hit',u.own);if(d.zone){zone(d.zone,d.dmg*.6*pw,'hit');ev('c',ri(t.x),ri(t.y))}else ev('s','hit')}}
function shot(x,y,t,n,own,k,ice){const q=hyp(t.x-x,t.y-y),dur=Math.max(.08,q/(k===1?330:460));S.shots.push({t:dur,tg:t,n,own,ice});ev('a',ri(x),ri(y),ri(t.x),ri(t.y-(t.t==='dragon'?FLY+4:10)),+dur.toFixed(2),k)}
function rock(u,x,y,n){u.root=TYPES.catapult.root;x+=(R()-.5)*18;y+=(R()-.5)*18;const dur=Math.max(.75,hyp(x-u.x,y-u.y)/210);S.shots.push({t:dur,x,y,n,own:u.own,side:u.side,r:46});ev('r',ri(u.x),ri(u.y-22),ri(x),ri(y),+dur.toFixed(2))}
function siegeHit(u,i){const d=D(u.k),n=d.dmg*(d.st||1)*(u.own?1:1+.03*S.wave);
  if(d.boom&&i){u.dead=true;hitCastle(i,d.boom);ev('b',ri(u.x),ri(u.y),46);ev('d',ri(u.x),ri(u.y),KIND.indexOf(u.k),u.face,0,0);return}
  if(d.steal&&i){const a=S.al[i],g=Math.min(d.steal,Math.floor(a.gold));if(g>0){a.gold-=g;S.pts+=g*.03;ev('vol',ri(u.x),ri(u.y),g,i)}}
  u.cd=d.cd;u.atk=.35;const x=i?CX:GX,y=i?CY[i]+10:GY;u.face=Math.sign(x-u.x)||1;
  if(u.t==='dragon')ev('fl',ri(u.x+u.face*22),ri(u.y-FLY-6),ri(x-u.face*-14),ri(y));
  if(u.t==='catapult'){u.root=1.3;const dur=Math.max(.75,hyp(x-u.x,y-u.y)/210);S.shots.push({t:dur,castle:i,n,own:u.own,r:0});ev('r',ri(u.x),ri(u.y-22),x+(i?-20:20),y,+dur.toFixed(2))}
  else if(shooter(u.t)){const dur=hyp(x-u.x,y-u.y)/400;S.shots.push({t:dur,castle:i,n,own:u.own,r:0});ev('a',ri(u.x),ri(u.y-14),x+(i?-12:12),ri(y+(R()-.5)*30),+dur.toFixed(2),u.t==='mage'?1:0)}
  else{ev('s','hit');i?hitCastle(i,n):hitPortal(n,u.own)}}
/* ---- tas d'or : on y envoie quelqu'un en touchant le tas ; ceux qui attaquent en ramassent au passage ---- */
function newPile(){const M=S.map;let q=R(),k=PILES[0];for(const P of PILES){if((q-=P[0])<=0){k=P;break}}
  for(let n=0;n<40;n++){const x=(k[2]===2?620:400)+R()*(k[2]===2?280:440),y=80+R()*330;if([...M.nodes,...M.rocks,...M.bushes].some(o=>hyp(o.x-x,o.y-y)<o.r+26)||M.rivers.some(v=>Math.abs(v.x-x)<v.w/2+24)||M.well&&hyp(M.well.x-x,M.well.y-y)<60||S.piles.some(o=>hyp(o.x-x,o.y-y)<90))continue;
    S.piles.push({id:++S.pid,x:ri(x),y:ri(y),n:k[1],z:k[2],t:PLIFE+k[2]*4});ev('pile',ri(x),ri(y),k[2]);return}}
function fetchPile(i,id){const p=S.piles.find(p=>p.id===id);if(!p)return false;const L=S.units.filter(u=>u.own===i&&!u.dead&&!u.hide&&u.t!=='catapult'&&u.t!=='mage'&&u.t!=='zombie'&&!u.quest);
  const s=u=>hyp(u.x-p.x,u.y-p.y)/D(u.k).sp+(u.t==='peon'?9:0);L.sort((a,b)=>s(a)-s(b));const T=L.slice(0,L.length&&L[0].t==='peon'?1:p.z===2?3:2);for(const u of T)if(T[0].t==='peon'||u.t!=='peon'){u.quest=id;u.tg=null}return T.length>0}
function quest(u,dt){const p=S.piles.find(p=>p.id===u.quest);if(!p){u.quest=0;return false}move(u,p.x,p.y,D(u.k).sp,dt);return true}
/* ---- soldats des deux camps ---- */
function soldier(u,dt){
  if(u.root>0){u.root-=dt;return}const d=D(u.k),rg=reach(u);if(u.quest&&!(u.tg&&!u.tg.dead&&near2(u,u.tg,rg+22))){u.look-=dt;if(u.look<=0){u.look=.2;u.tg=findTarget(u)}if(quest(u,dt))return}u.look-=dt;
  if(u.look<=0||u.tg&&u.tg.dead){u.look=.16+R()*.08;u.tg=findTarget(u)}const t=u.tg;
  if(t){const q=hyp(t.x-u.x,t.y-u.y),bk=u.side?1:-1;
    if(u.t==='catapult'&&q<112)move(u,u.x+bk*30,u.y+(u.y<t.y?-10:10),d.sp*.6,dt);
    else if(shooter(u.t)&&q<80&&u.cd>.1&&!D(t.k).r)move(u,u.x+bk*30,u.y+(u.y<t.y?-8:8),d.sp*.65,dt);
    else if(q<=rg+(D(t.k).big?8:0)){if(u.cd<=0||u.t==='cavalry'&&u.run>100)strike(u,t);else if(Math.abs(t.x-u.x)>2)u.face=Math.sign(t.x-u.x)}
    else move(u,t.x,t.y,d.sp,dt);return}
  if(u.side){let g=u.goal;if(!S.al[g].alive)g=u.goal=3-g;const y=CY[g]+14,ty=clamp(u.y,y-38,y+38),q=hyp(Math.max(0,u.x-CX),(u.y-ty));
    if(q<=rg){if(u.cd<=0)siegeHit(u,g);return}
    /* d'abord en largeur vers son côté de la carte, puis droit sur le château */
    const far=u.x-CX,ly=CY[g]+14+u.py*(far>260?130:60);move(u,far>200?u.x-90:CX,far>200?u.y+clamp(ly-u.y,-70,70):ty,d.sp,dt);return}
  const a=S.al[u.own];
  if(a.stance==='atk'){if(u.t!=='catapult'&&!u.quest)for(const p of S.piles)if(near2(u,p,130)){u.quest=p.id;break}const ty=clamp(u.y,GY-34,GY+34),q=hyp(Math.max(0,GX-u.x),u.y-ty);if(q<=rg){if(u.cd<=0)siegeHit(u,0);return}
    if(S.map.well&&S.well.full&&u.t!=='catapult'&&near2(u,S.map.well,160)){move(u,S.map.well.x,S.map.well.y,d.sp,dt);return}
    move(u,GX-u.x>200?u.x+90:GX,GX-u.x>200?u.y+clamp(GY+u.py*170-u.y,-45,45):ty,d.sp,dt);return}
  const[px,py]=post(u),tol=u.still>0?20:8;if(Math.abs(px-u.x)>tol||Math.abs(py-u.y)>tol)move(u,px,py,d.sp,dt);else u.face=1}
function mage(u,dt){u.rc-=dt;const C=S.corpses,hl=D(u.k).heal;
  if(hl){if(u.rc<=0){const L=S.units.filter(o=>o.side===u.side&&!o.dead&&o.hp<o.max*.95&&near2(o,u,125)).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,3);if(L.length){u.rc=1.9;u.atk=.35;for(const o of L){o.hp=Math.min(o.max,o.hp+hl+o.max*.02);ev('soin',ri(o.x),ri(o.y))}}else u.rc=.4}
    soldier(u,dt);return}
  if(u.cast>0){u.cast-=dt;u.atk=.35;if(u.cast>0)return;const c=C.filter(c=>c.side===u.side&&near2(c,u,165)).sort((a,b)=>a.t-b.t)[0];if(!c||count(u.own)>=(u.own?CAPA+4:CAPV)){u.rc=1;return}C.splice(C.indexOf(c),1);const z=spawn('zomb',u.own,c.x,c.y);z.stun=.5;z.goal=u.goal;ev('z',ri(c.x),ri(c.y),ri(u.x),ri(u.y));u.rc=u.own?5:2.8;return}
  if(u.rc<=0&&C.some(c=>c.side===u.side&&near2(c,u,150))){u.cast=CAST;return}
  const war=!u.own||lv2(u.own,'mage');if(war){soldier(u,dt);return}
  let foe=null,fd=1e9,lead=null;for(const e of S.units){if(e.dead||e.t==='peon')continue;const q=hyp(e.x-u.x,e.y-u.y);if(e.side!==u.side){if(q<fd){fd=q;foe=e}}else if(e.own===u.own&&e.t!=='mage'&&(!lead||e.x>lead.x))lead=e}
  u.esc=fd<(u.esc?120:75);if(u.esc){move(u,u.x-30,u.y+(u.y<foe.y?-9:9),A.mage.sp,dt);return}
  const[px,py]=post(u),atk=S.al[u.own].stance==='atk'&&lead,x=atk?lead.x-80:px,y=atk?lead.y:py;if(Math.abs(x-u.x)>16||Math.abs(y-u.y)>18)move(u,x,y,A.mage.sp,dt);else u.face=1}
/* ---- paysans : mêmes habitudes qu'au 1 contre 1 ---- */
const count=i=>S.units.reduce((n,u)=>n+(u.own===i&&!u.dead),0)+(i?S.al[i].train.length:0);
function threat(x,y,r){for(const e of S.units)if(e.side&&!e.dead&&id2(e.x-x,e.y-y)<r*r)return true;return false}
function pick(u){const a=S.al[u.own],h=home(u.own),N=S.map.nodes;let wood=0,n=1,well=false;for(const o of S.units)if(o.own===u.own&&o.t==='peon'&&o!==u){n++;if(o.job==='w')wood++;if(o.node===WELL)well=true}
  if(S.map.well&&S.well.full&&!well&&!threat(S.map.well.x,S.map.well.y,CLEAR)){u.node=WELL;u.job='g';return}
  const best=k=>{let b=-1,bd=1e9;N.forEach((q,i)=>{if(q.k!==k||S.nodes[i]<=0||threat(q.x,q.y,CLEAR-20))return;const d=hyp(q.x-CX,q.y-CY[h]);if(d<bd){bd=d;b=i}});return b};
  let w=wood<HARV_W[a.harv]*n-.3?'w':'g',b=best(w);if(b<0){w=w==='g'?'w':'g';b=best(w)}u.job=w;u.node=b}
function peon(u,dt){const a=S.al[u.own],h=home(u.own),hy=CY[h]+24+u.py*30,sp=A.peon.sp,at=near2(u,{x:CX+12,y:hy},20);u.working=false;
  if(u.carry&&at){if(u.carry===1){a.gold+=u.load;a.won+=u.load}else a.wood+=u.load;ev('g',ri(u.x),ri(u.y-24),u.load,u.own,u.carry);u.carry=0;u.node=-1}
  if(u.hide>0){u.hide-=dt;if(u.hide>0)return;if(threat(CX,CY[h],CLEAR)){u.hide=.4;return}pick(u);if(u.node<0){u.hide=.6;return}u.scared=false}
  if(!u.scared&&threat(u.x,u.y,FEAR-15)){u.scared=true;u.work=0}
  if(u.scared)u.quest=0;else if(u.quest&&quest(u,dt))return;
  if(u.scared){if(at)u.hide=HIDE;else move(u,CX+12,hy,sp*2.1,dt);return}
  if(u.carry){move(u,CX+12,hy,sp,dt);return}
  if(u.node===WELL){if(S.well.full){move(u,S.map.well.x,S.map.well.y,sp,dt);return}u.node=-1}
  if(u.node<0||S.nodes[u.node]<=0){u.work=0;pick(u);if(u.node<0){if(at)u.hide=1;else move(u,CX+12,hy,sp,dt)}return}
  const n=S.map.nodes[u.node];if(hyp(n.x-u.x,n.y-u.y)<=n.r+11){u.working=true;u.face=Math.sign(n.x-u.x)||1;u.work+=dt*(S.evt.blizz>0?.45:1);if(u.work>=WORK){u.work=0;u.load=Math.min(S.nodes[u.node],CARRY+(lv2(u.own,'peon')?CARRY2:0));S.nodes[u.node]-=u.load;u.carry=n.k==='g'?1:2}}
  else move(u,n.x,n.y+(u.id%5-2)*8,sp,dt)}
/* ---- actions ---- */
const pay=(a,g,w)=>{if(a.gold<g||a.wood<w)return false;a.gold-=g;a.wood-=w;return true};
function launch(){
  const P=S.plan;S.plan=[];if(P.length)S.prev=P.slice();P.forEach((k,i)=>{const u=spawn(k,0,GX-14-(i%4)*13,GY-46+(i*37%93));u.goal=S.goal;u.stun=.15*Math.floor(i/4)});S.wave++;ev('w',S.goal,P.length,S.wave);S.pts+=PTS(S.wave)*(S.wave<WAVES?1:0);S.next=S.wave<WAVES?GAP:LASTCALL;S.hit=S.goal}
function event(i){const k=MAPS[S.key].ev[i];if(!k||S.evcd[i]>0||S.evlock>0||S.over)return false;S.evcd[i]=EVCD;S.evlock=7;S.evt[k]=EV[k].d;ev('ev',k);
  if(k==='seisme')for(const u of S.units)if(u.own&&u.t!=='dragon'){u.stun=Math.max(u.stun,1.2);u.run=0}
  if(k==='meteo')for(let j=0;j<11;j++)S.rocks.push({t:.9+j*.38,x:0,j});
  if(k==='morts'){let n=0;for(const c of S.corpses.splice(0))if(n++<8){const z=spawn('zomb',0,c.x,c.y);z.goal=S.goal;z.stun=.6;ev('z',ri(c.x),ri(c.y),ri(c.x),ri(c.y))}
    for(let j=0;j<5;j++){const x=430+R()*150,y=clamp(CY[S.goal]+(R()-.5)*150,TOP+20,BOT-10),z=spawn('sque',0,x,y);z.goal=S.goal;z.stun=.8;ev('z',ri(x),ri(y),ri(x),ri(y))}}
  return true}
function act(i,a,v,w){if(S.over||S.count>0)return false;
  if(i===0){
    if(a==='u'){const d=V[v];if(!d||S.wave>=WAVES||d.w>S.wave||S.pts<d.p||S.plan.length>=40)return false;S.pts-=d.p;S.plan.push(v);return true}
    if(a==='x'){const j=v?S.plan.lastIndexOf(v):S.plan.length-1;if(j<0)return false;S.pts+=V[S.plan[j]].p;S.plan.splice(j,1);return true}
    if(a==='re'){let ok=false;for(const k of S.prev)ok=act(0,'u',k)||ok;return ok}
    if(a==='goal'&&(v===1||v===2)&&S.al[v].alive){S.goal=v;return true}
    if(a==='go'){if(S.wave>=WAVES||!S.plan.length)return false;launch();return true}
    if(a==='ev')return event(v);return false}
  const s=S.al[i];if(!s)return false;
  if(a==='u'){const d=A[v];if(!AK.includes(v)||!open(s,v)||count(i)>=CAPA||!pay(s,d.g,d.wd))return false;s.train.push([v,TYPES[v].train]);return true}
  if(a==='t'){const k=UNLOCK[v],T=TECHC[k];if(!T||open(s,v)||!pay(s,...T))return false;s.tech|=1<<TKEYS.indexOf(k);ev('up',i);return true}
  if(a==='l'){if(!AK.includes(v)||!open(s,v)||lv2(i,v)||!pay(s,...LVC[v]))return false;s.lv|=1<<AK.indexOf(v);if(v==='grunt')for(const u of S.units)if(u.own===i&&u.k===v){u.hp*=LV2.hp;u.max*=LV2.hp}ev('up',i);return true}
  if(a==='c'){const c=CASTLES[s.def+1];if(!s.alive||!c||!pay(s,c.g,c.w))return false;s.def++;s.hp+=CUP;s.max+=CUP;ev('up',i);return true}
  if(a==='st'&&['def','aide','atk'].includes(v)){s.stance=v;for(const u of S.units)if(u.own===i)u.look=0;return true}
  if(a==='h'&&[0,1,2].includes(v)){s.harv=v;for(const u of S.units)if(u.own===i&&u.t==='peon'&&!u.carry&&u.node!==WELL&&!u.hide){u.node=-1;u.work=0}return true}
  if(a==='pile')return fetchPile(i,v);
  if(a==='gift'){const n=Math.min(GIFT,Math.floor(s.gold));if(n<1)return false;s.gold-=n;S.al[3-i].gold+=n;ev('gift',i,n);return true}
  if(a==='pow'&&Number.isFinite(v)&&Number.isFinite(w)){if(s.rain>0)return false;s.rain=RAIN.cd;ev('f',ri(v),ri(w));const L=S.last,st=L&&L.i!==i&&S.t-L.t<STORM.t&&hyp(L.x-v,L.y-w)<STORM.d;S.last=st?null:{i,t:S.t,x:v,y:w};S.shots.push({t:.75,x:v,y:w,n:st?STORM.dmg:RAIN.dmg,own:i,side:0,r:st?STORM.r:RAIN.r,sky:1,stun:st?STORM.stun:0});if(st)ev('storm',ri(v),ri(w));return true}
  return false}
/* ---- un pas de simulation ---- */
function step(dt){
  if(S.over)return;if(S.count>0){S.count-=dt;return}S.t+=dt;
  for(const k in S.evt)if((S.evt[k]-=dt)<=0)delete S.evt[k];S.evcd=S.evcd.map(v=>Math.max(0,v-dt));S.evlock=Math.max(0,S.evlock-dt);
  S.next-=dt;if(S.next<=0){if(S.wave<WAVES)launch();else{finish(1);return}}
  if(S.wave>=WAVES&&S.next<LASTCALL-6&&!S.units.some(u=>u.side&&!u.dead)){finish(1);return}
  /* petites unités, sans arrêt */
  if(S.wave<WAVES){S.flow-=dt;if(S.flow<=0){S.flow=Math.max(1.9,3.9-S.wave*.25);if(count(0)<CAPV){const u=spawn(R()<.65||S.wave<2?'gob':'sque',0);u.goal=S.uid%4?S.goal:3-S.goal;if(!S.al[u.goal].alive)u.goal=S.goal}}}
  for(const i of[1,2]){const a=S.al[i];{const g=BASE_INC*.55*(1+S.t/150)*dt;a.gold+=g;a.won+=g}a.wood+=1*dt;a.rain=Math.max(0,a.rain-dt);
    for(const q of a.train)q[1]-=dt;a.train=a.train.filter(q=>{if(q[1]>0)return true;spawn(q[0],i);return false});
    if(a.alive){a.cd-=dt*(1+GARRISON*S.units.reduce((n,u)=>n+(u.own===i&&u.hide>0),0));if(a.cd<=0&&!(S.evt.seisme>0)){const c=CASTLES[a.def],r=c.r*(fog()?.7:1),L=S.units.filter(e=>e.side&&!e.dead&&near2(e,{x:CX-20,y:CY[i]+10},r)).sort((p,q)=>p.x-q.x);if(L.length){a.cd=c.cd;for(let n=0;n<c.n;n++)shot(CX-58+n*34,CY[i]-52,L[n%L.length],CDMG,i,2)}}}}
  S.pcd-=dt;if(S.pcd<=0){const L=S.units.filter(e=>!e.side&&!e.dead&&e.t!=='peon'&&near2(e,{x:GX+20,y:GY},205));if(L.length){S.pcd=1;for(let n=0;n<3+(S.wave>>2);n++)shot(GX+34,GY-60,L[Math.floor(R()*L.length)],40,0,3)}}
  if(S.map.well){const w=S.map.well;if(!S.well.full){if(S.t>=S.well.next){S.well.full=true;ev('well',1)}}else for(const u of S.units)if(!u.dead&&!u.hide&&near2(u,w,34)){S.well.full=false;S.well.next=S.t+20+R()*22;if(u.own)S.al[u.own].gold+=150;else S.pts+=4;ev('well',0,u.own);break}}
  S.ut=(S.ut||0)-dt;if(S.ut<=0){S.ut=.25;let n=0;for(const u of S.units){if(!u.own||u.t==='peon')continue;let c=0;for(const o of S.units)if(o.own===3-u.own&&!o.dead&&o.t!=='peon'&&near2(o,u,UNI.r)&&++c>=UNI.n)break;u.uni=c>=UNI.n;n+=u.uni}
    if(n>=5&&S.t-(S.uniT??-99)>25)ev('uni');if(n>=5)S.uniT=S.t}
  S.pnext-=dt;if(S.pnext<=0){S.pnext=10+R()*7;if(S.piles.length<4)newPile()}
  for(const p of S.piles){p.t-=dt;for(const u of S.units)if(u.own&&!u.dead&&!u.hide&&near2(u,p,24)){p.t=-1;ev('loot',p.x,p.y,p.n,u.own);S.al[u.own].gold+=p.n;S.al[u.own].won+=p.n;break}}S.piles=S.piles.filter(p=>p.t>0);
  for(const m of S.rocks){m.t-=dt;if(m.t<=.8&&!m.x){const L=S.units.filter(u=>u.own&&!u.hide&&(m.j%3||u.t!=='peon')&&Math.abs(u.y-CY[S.goal])<130),q=L.length&&m.j%4?L[Math.floor(R()*L.length)]:{x:230+R()*330,y:CY[S.goal]+(R()-.5)*190};m.x=q.x+(R()-.5)*50;m.y=clamp(q.y+(R()-.5)*40,TOP,BOT);ev('me',ri(m.x),ri(m.y))}
    if(m.t<=0)for(const u of S.units)if(u.own&&!u.dead&&near2(u,m,44)){if(u.t==='peon'){u.scared=true;u.work=0;u.carry=0}else{damage(u,46,'fire',0);u.stun=Math.max(u.stun,.4)}}}
  S.rocks=S.rocks.filter(m=>m.t>0);
  const U=S.units;for(let j=0;j<U.length;j++){const u=U[j];if(u.dead)continue;const x=u.x,y=u.y;u.cd-=dt;u.atk-=dt;u.moving=false;if(u.cold>0)u.cold-=dt;
    if(u.stun>0)u.stun-=dt;else if(u.t==='peon')peon(u,dt);else if(u.t==='mage')mage(u,dt);else soldier(u,dt);
    if(u.moving)u.still=0;else{u.still+=dt;u.run=0}u.calm=u.atk>0?0:u.calm+dt;if(u.own&&u.hp<u.max&&u.still>REST&&u.calm>REST)u.hp=Math.min(u.max,u.hp+u.max*HEAL*dt);
    u.shield=u.k==='grunt'&&S.al[u.own].stance!=='atk'&&u.still>.2&&u.atk<=0&&u.stun<=0;u.vx+=((u.x-x)/dt-u.vx)*.2;u.vy+=((u.y-y)/dt-u.vy)*.2}
  /* chacun sa place : pas d'empilement */
  for(let i=0;i<U.length;i++){const a=U[i];if(a.dead||a.t==='peon')continue;const ra=D(a.k).big?22:a.t==='catapult'||a.t==='cavalry'?14:10.5,fa=a.t==='dragon';for(let j=i+1;j<U.length;j++){const b=U[j];if(b.dead||b.side!==a.side||b.t==='peon'||fa!==(b.t==='dragon'))continue;const dx=b.x-a.x,dy=(b.y-a.y)*1.25,r=ra+(D(b.k).big?22:b.t==='catapult'||b.t==='cavalry'?14:10.5);if(dx>=r||dx<=-r||dy>=r||dy<=-r)continue;const q=hyp(dx,dy)||.1;if(q>=r)continue;const p=(r-q)/2*.5,ax=dx/q*p,ay=(dy/q||(a.id%2-.5))*p;a.x-=ax;a.y-=ay;b.x+=ax;b.y+=ay}}
  for(const u of U){u.x=clamp(u.x,CX-4,GX+14);u.y=clamp(u.y,TOP,BOT)}
  for(const s of S.shots){s.t-=dt;if(s.t>0)continue;
    if(s.castle!=null){s.castle?hitCastle(s.castle,s.n):hitPortal(s.n,s.own)}
    else if(s.tg){if(!s.tg.dead&&!(s.tg.t==='cavalry'&&s.tg.run>90&&R()<DODGE)){damage(s.tg,s.n,'arrow',s.own);if(s.ice)s.tg.cold=s.ice}}
    else{ev('b',ri(s.x),ri(s.y),s.r);for(const u of U)if(!u.dead&&(s.sky?u.side:u.t!=='dragon')){const q=hyp(u.x-s.x,(u.y-s.y)*1.1);if(q<s.r){damage(u,s.n*(1-.5*q/s.r),'rock',s.own);if(s.stun)u.stun=Math.max(u.stun,s.stun)}}}}
  S.shots=S.shots.filter(s=>s.t>0);for(const c of S.corpses)c.t-=dt;S.corpses=S.corpses.filter(c=>c.t>0);if(U.some(u=>u.dead))S.units=U.filter(u=>!u.dead)}
/* ---- ordis ---- */
const MIX=[['orc','arc','arc','sque'],['loup','loup','orc','arc'],['sap','sap','sque','gob'],['sque','sque','gob','arc'],['orc','arc','lich','sque'],['pil','pil','loup','sap'],['orc','giv','giv','sque'],['champ','arc','cham','orc'],['cata','orc','orc','arc'],['champ','champ','giv'],['sque','sque','lich','cham'],['wyv','wyv','arc'],['chev','loup','pil'],['chev','cham','arc'],['cata','champ','sap'],['ogre','lich','arc','arc'],['ogre','cham','giv'],['drag','orc','arc'],['ogre','wyv','cata','orc'],['drag','sap','sap','cham']];
function bot(i,dt){if(S.over||S.count>0)return;
  if(i===0){const m=S.mem||(S.mem={t:0,at:0});m.t-=dt;if(m.t>0)return;m.t=.5;
    if(m.w!==S.wave){m.w=S.wave;let best=null,bs=-1e9;const c={};for(const u of S.units)if(u.own)c[u.t]=(c[u.t]||0)+1;const g=(c.grunt||0),ar=c.archer||0;
      for(const X of MIX){if(X.some(k=>V[k].w>S.wave))continue;let s=R()*3+X.reduce((a,k)=>a+V[k].w,0)*.35+(X===m.x?-2.5:0);for(const k of X)s+=k==='wyv'||k==='drag'?(4-ar)*.35:k==='cata'?ar*.12+g*.1-.3:k==='loup'?ar*.18-g*.06:k==='ogre'?1.2-(c.cavalry||0)*.05:k==='champ'?ar*.12:k==='chev'?ar*.12-g*.05:k==='giv'?g*.06:0;if(s>bs){bs=s;best=X}}m.x=S.force||best;m.k=0;
      const q=j=>S.al[j].alive?S.al[j].hp/S.al[j].max*3+S.units.filter(u=>u.own===j&&u.t!=='peon').length*.22+R()*1.6:99;act(0,'goal',q(1)<q(2)?1:2)}
    if(m.x)for(let n=0;n<4;n++){const k=m.x[m.k%m.x.length];if(act(0,'u',k))m.k++;else{if(S.next<4&&!act(0,'u','orc')&&!act(0,'u','sque'))act(0,'u','gob');break}}
    const busy=S.units.filter(u=>u.side&&u.x<520).length;if(busy>5&&R()<.08||S.next<GAP-8&&S.next>GAP-13&&R()<.12)event(R()<.5?0:1);return}
  const a=S.al[i];a.think-=dt;if(a.think>0)return;a.think=.6;const c={},e={};let n=0,foe=0,close=0,on=0;for(const k of AK)c[k]=0;for(const q of a.train)c[q[0]]++;
  for(const u of S.units){if(u.own===i){if(u.k!=='zomb')c[u.k]++;if(u.t!=='peon')n++}else if(u.side){e[u.t]=(e[u.t]||0)+1;foe+=V[u.k]?V[u.k].p:1;if(near2(u,{x:CX+60,y:CY[home(i)]},330))close+=V[u.k]?V[u.k].p:1;if(near2(u,{x:CX+60,y:CY[home(3-i)]},330))on+=V[u.k]?V[u.k].p:1}}
  const b=S.al[3-i],nb=S.units.reduce((s,u)=>s+(u.own===3-i&&u.t!=='peon'),0),team=a.team!==false&&b.alive;a.n=n;
  if(team){ /* en équipe : on se regroupe chez celui qui est visé, on attaque à deux, on partage l'or */
    const tgt=S.hit&&foe>6?S.hit:0,calm=foe<(n+nb)*.45;
    a.stance=close>on+3&&close>4?'def':on>3||tgt===3-i&&S.wave>0?'aide':n>=8&&nb>=8&&n+nb>=22&&calm&&S.next>13?'atk':a.stance==='atk'&&b.stance==='atk'&&foe<(n+nb)*.9?'atk':'def';
    if(a.gold>130&&b.gold<60&&(on>close+4||n>nb+5))act(i,'gift');
  }else a.stance=close>4?'def':n>=14&&foe<n*.7&&S.next>14?'atk':a.stance==='atk'&&foe<n*1.8?'atk':'def';
  if(a.rain<=0&&team&&S.last&&S.last.i!==i&&S.t-S.last.t<STORM.t-.5)act(i,'pow',S.last.x-6,S.last.y);
  if(a.rain<=0&&!(team&&b.rain>0&&b.rain<14&&close+on<16)){let b=null,bs=4;for(const u of S.units)if(u.side){const v=S.units.reduce((s,o)=>s+(o.side&&near2(o,u,58)?Math.min(5,(V[o.k]||{p:1}).p):0),0);if(v>bs){bs=v;b=u}}if(b)act(i,'pow',b.x-10,b.y)}
  if(close<5)for(const p of S.piles)if(p.t>6&&!S.units.some(u=>u.quest===p.id)&&R()<.5){act(i,'pile',p.id);break}
  a.spec=a.spec||['grunt','archer','cavalry','archer'][Math.floor(R()*4)];
  a.harv=a.wood<60?1:a.wood>200?0:1;
  if(c.peon<Math.min(9,5+S.t/25)&&close<6){act(i,'u','peon');return}
  const want=S.t>70&&n>8&&!open(a,a.spec)?a.spec:(e.dragon||0)>0||c.archer<c.grunt*.9?'archer':c.cavalry<2&&S.t>60?'cavalry':(e.grunt||0)>7&&c.catapult<2?'catapult':S.t>130&&c.dragon<2?'dragon':c.mage<1&&S.t>90?'mage':'grunt';
  if(!open(a,want)){if(!act(i,'t',want)&&(close>0||a.gold>190))act(i,'u','grunt');return}
  if(open(a,a.spec)&&!lv2(i,a.spec)&&n>=9){if(act(i,'l',a.spec))return;if(close<4&&S.t>55)return}
  else if(S.t>120&&a.def<1&&n>=10&&!act(i,'c')&&close<4)return;
  if(!act(i,'u',want)&&a.gold>140)act(i,'u','grunt')}
return{WAVES,FIRST,GAP,LASTCALL,CX,CY,GX,GY,HPC,HPP,CAPA,V,VK,A,AK,KIND,D,UNLOCK,CASTLES,UNI,STORM,TECHC,LVC,PLIFE,RAIN,GIFT,EV,MAPS,EVCD,PTS,genMap,make,act,step,bot,count,spawn,home,get S(){return S},set S(v){S=v}}})();
