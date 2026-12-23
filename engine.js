/* Triade : moteur du jeu, sans affichage. Utilisé par la page, et par l'IA dans ses propres fils de calcul. */
const W=1200,H=490,LT=75,LB=415,MID=245;
const EDGE=[142,W-142],RALLY=[300,W-300],ZONE=250;
const TEAM=[{main:'#4f8ff7',dark:'#1f4fa8',light:'#a9c8ff'},{main:'#e5534b',dark:'#922520',light:'#ffaaa4'}];
/* Aucun bonus de dégâts entre unités : une flèche ou un rocher fait mal pareil à tout le monde.
   Les contres viennent de la portée, de la vitesse, de la collision, du bouclier et de la distance minimale. */
const TYPES={
  grunt:{name:'Grunt',cost:50,wood:0,train:2,hp:130,dmg:13,range:20,minRange:0,cd:.75,speed:62,sight:190,desc:'Bouclier en défense'},
  archer:{name:'Archer',cost:40,wood:20,train:2.5,hp:60,dmg:15,range:160,minRange:0,cd:.8,speed:58,sight:220,desc:'Tire de loin'},
  cavalry:{name:'Cavalier',cost:70,wood:0,train:3,hp:110,dmg:18,range:24,minRange:0,cd:.75,speed:135,sight:260,charge:50,desc:'Rapide, percute'},
  catapult:{name:'Catapulte',cost:70,wood:50,train:4,hp:110,dmg:55,range:260,minRange:112,splash:46,cd:2.7,root:1.3,speed:42,sight:290,desc:'Zone, pas au contact'},
  dragon:{name:'Dragon',cost:125,wood:60,train:6,hp:290,dmg:26,range:75,minRange:0,cd:1,speed:100,sight:240,splash:28,desc:'Vole : seuls les archers et les tours le touchent'},
  mage:{name:'Mage',cost:70,wood:40,train:4,hp:70,dmg:15,range:140,minRange:0,cd:.8,raise:5,reachDead:150,speed:58,sight:260,desc:'Change un soldat mort en zombie toutes les 5 s ; niveau 2 : attaque à distance'},
  zombie:{name:'Zombie',cost:30,wood:0,train:0,hp:85,dmg:9,range:20,minRange:0,cd:.85,speed:50,sight:190,desc:'Relevé par un mage'},
  peon:{name:'Paysan',cost:40,wood:0,train:2.5,hp:45,dmg:0,range:0,minRange:0,cd:1,speed:62,sight:85,desc:'Récolte or et bois'}
};
const ORDER=['peon','grunt','archer','catapult','cavalry','dragon','mage'],ARMY=ORDER.slice(1),KIND=[...ORDER,'zombie'],MELEE={grunt:1,cavalry:1,zombie:1}; /* KIND : tout ce qui peut exister sur le terrain */
/* technologies : au départ, seulement paysans et grunts */
const TECH={tir:{name:'Archers et catapultes',g:100,w:50,units:['archer','catapult']},cav:{name:'Cavaliers',g:100,w:40,units:['cavalry']},drake:{name:'Dragons',g:150,w:110,units:['dragon']},necro:{name:'Mages',g:80,w:50,units:['mage']}};
const TKEYS=Object.keys(TECH),TOF={};for(const k of TKEYS)for(const u of TECH[k].units)TOF[u]=k;
/* niveau 2 d'une unité : vaut aussi pour celles déjà sur le terrain */
const LV2={hp:1.4,range:1.3,dmg:1.3,rate:1.2}, /* grunt : vie ; archer : portée ; cavalier : dégâts et charge ; catapulte : cadence */
  LVCOST={peon:[160,90],grunt:[80,40],archer:[80,60],catapult:[100,80],cavalry:[90,50],dragon:[150,120],mage:[110,90]},CARRY2=5; /* paysan : 10 par voyage, puis 15 ; dragon : souffle de zone */
const FEAR=115,CLEAR=170,HIDE=2; /* paysans : distance qui fait peur, distance jugée sûre, temps minimum à l'abri (s) */
/* mage : un mort reste au sol CORPSE s ; un zombie se lève à sa place, et ne laisse pas de cadavre ; niveau 2 : le mage se bat aussi */
const CORPSE=14,CAST=.9;
const REST=2.5,HEAL=.03; /* soin : après 2,5 s immobile et hors combat, 3 % de vie par seconde */
const MOAT=46,MOAT_DMG=6,MOAT_CD=.5; /* douves (château niveau 2) : distance au mur, dégâts, intervalle */
const BASEMULT={grunt:1,archer:.35,cavalry:.6,catapult:1.3,dragon:.6,mage:.35,zombie:1,tower:0}; /* contre la pierre des châteaux */
const SHIELD=.1,SHIELD_ROCK=.3,DODGE=.5,LEAD=.1; /* bouclier levé : 10 % des dégâts de flèche, 30 % des boulets ; cavalier au galop : 50 % des flèches ratent */
/* défense du château : les tours couvrent la ligne de défense, tuent un grunt en 3 tirs, et portent un peu moins loin que les catapultes (260).
   cd = temps entre deux salves, raccourci par chaque paysan réfugié à l'intérieur (GARRISON). */
const DEF=[{g:0,w:0,range:230,n:1,dmg:45,cd:1.5},{g:80,w:80,range:236,n:1,dmg:45,cd:1.05},{g:120,w:140,range:242,n:2,dmg:45,cd:1.4},{g:160,w:200,range:248,n:2,dmg:45,cd:1.05}],DEF_HP=250,GARRISON=.12;
const START_G=130,START_W=80,CARRY=10,WORK=1.6,BASE_INC=6,START_PEONS=3,HARV=['Or','Mixte','Bois'],HARV_W=[0,.45,1];
/* ---------- carte : tirée au sort à chaque partie, toujours symétrique gauche/droite ----------
   nodes : gisements (m = indice du gisement miroir) ; rocks : rochers ; rivers : ralentissent ; bushes : coupent les lignes de vue ;
   well : puits à or au centre, qui se remplit de temps en temps. */
const MUD=.6,WELL_GOLD=200,WELL_R=20,WELL_MIN=18,WELL_VAR=27;
function genMap(seed){
  const R=rng(seed),rr=(a,b)=>a+R()*(b-a),M={seed,nodes:[],rocks:[],rivers:[],bushes:[],well:null},solid=[];
  /* rivières : au centre, devant chaque château, les deux, ou aucune */
  const kind=R();if(kind<.36||kind>.86)M.rivers.push({x:600,w:rr(38,62),a:0,k:0,p:0});
  if(kind>=.36&&kind<.74||kind>.86){const x=rr(395,455),v={x,w:rr(32,48),a:rr(6,20),k:rr(.012,.022),p:rr(0,6)};M.rivers.push(v,{...v,x:W-x,a:-v.a})}
  if(R()<.55){M.well={x:600,y:MID};solid.push({x:600,y:MID,r:WELL_R+16})}
  const free=(x,y,q,gap)=>solid.every(o=>hyp(o.x-x,o.y-y)>o.r+q+gap&&hyp(W-o.x-x,o.y-y)>o.r+q+gap)&&(x>600-q-14&&x<600?false:true);
  const wet=(x,y,q)=>M.rivers.some(v=>Math.abs(x-riverX(v,y))<v.w/2+q);
  const node=(k,x,y,r,amt)=>{const i=M.nodes.length;amt=Math.round(amt/10)*10;if(x===600)M.nodes.push({k,x,y,r,amt,m:i});else M.nodes.push({k,x,y,r,amt,m:i+1},{k,x:W-x,y,r,amt,m:i});solid.push({x,y,r})};
  const place=(k,x0,x1,edge,a0,a1)=>{for(let n=0;n<60;n++){const r=k==='g'?rr(23,29):rr(25,31),x=rr(x0,x1),y=edge?(R()<.5?rr(66,74):rr(416,424)):R()<.5?rr(150,200):rr(290,340);
    if(!free(x,y,r,34)||wet(x,y,r+2)||x<385&&Math.abs(y-MID)<95)continue;node(k,x,y,r,rr(a0,a1));return true}return false};
  place('g',235,340,true,280,560);place('w',235,340,true,280,560);            /* de quoi démarrer près du château */
  place('g',370,535,R()<.35,350,850);place('w',370,535,R()<.35,350,850);      /* plus loin, plus exposé */
  if(R()<.45)place(R()<.55?'g':'w',300,535,R()<.5,200,500);
  if(!M.well&&R()<.65&&free(600.01,MID,26,34))node('g',600,MID,27,rr(600,1200));
  for(const y of[70,420])if(R()<.6&&free(600.01,y,30,30))node(R()<.5?'g':'w',600,y,28,rr(250,650));
  for(let n=Math.floor(rr(0,4)),q=0;n>0&&q<40;q++){const g=rr(13,23),x=rr(390,560),y=rr(130,360);if(!free(x,y,g,36))continue;M.rocks.push({x,y,r:g},{x:W-x,y,r:g});solid.push({x,y,r:g});n--}
  for(let n=Math.floor(rr(1,5)),q=0;n>0&&q<60;q++){const g=rr(26,42),x=rr(345,565),y=rr(LT+15,LB-15);
    if(wet(x,y,g*.6)||!solid.every(o=>hyp(o.x-x,o.y-y)>o.r+g*.75)||M.bushes.some(b=>hyp(b.x-x,b.y-y)<b.r+g))continue;M.bushes.push({x,y,r:g},{x:W-x,y,r:g});n--}
  return M;
}
const riverX=(v,y)=>v.x+v.a*Math.sin(y*v.k+v.p);
function inRiver(x,y){const V=S.map.rivers;for(let i=0;i<V.length;i++){const v=V[i],d=x-(v.a?riverX(v,y):v.x);if(d<v.w/2&&d>-v.w/2)return true}return false}
/* un buisson entre deux unités les cache l'une à l'autre ; tapi dans un buisson, on voit dehors sans être vu */
function bushBetween(u,e){
  const B=S.map.bushes;if(!B.length)return false;const dx=e.x-u.x,dy=e.y-u.y,l2=dx*dx+dy*dy||1;
  for(let i=0;i<B.length;i++){const b=B[i],r2=b.r*b.r,ax=b.x-u.x,ay=b.y-u.y;if(ax*ax+ay*ay<r2)continue;
    let k=(ax*dx+ay*dy)/l2;if(k<=0)continue;if(k>1)k=1;const px=ax-k*dx,py=ay-k*dy;if(px*px+py*py<r2*.72)return true}
  return false;
}
const DIFF={easy:{label:'Facile',inc:.85,think:1.5,smart:.35},normal:{label:'Normal',inc:1,think:.7,smart:.75},hard:{label:'Difficile',inc:1.2,think:.4,smart:.95},expert:{label:'Expert',inc:1,think:9,smart:1}};
const BASE_HP=1400,MAXPOP=40,SUDDEN=180,SUDDEN_DPS=15;
const boom=()=>1+S.t/120; /* l'or coule de plus en plus vite */

const CLOSE=34,CLOSE_DMG=.5; /* archer gêné par un ennemi au contact : distance, dégâts */
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rnd=Math.random; /* remplacé par un générateur à graine dans les simulations de l'IA */
const hyp=(a,b)=>Math.sqrt(a*a+b*b);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- state ---------- */
let S;
function mkSide(i,ai){return{i,ai,gold:START_G,wood:START_W,def:0,harv:1,tech:0,lv:0,stance:'defend',train:[],want:null,wait:0,think:rnd(),trained:0,kills:0,
  base:{side:i,isBase:true,hp:BASE_HP,max:BASE_HP,edge:EDGE[i],cd:0}}}
/* mode : demo (fond du menu), solo (contre l'ordi), host (simule la partie), guest (affiche ce que l'hôte envoie) */
function newGame(mode,diff='normal',seed=Math.floor(Math.random()*2**31)){
  const map=genMap(seed);
  S={map,well:{full:false,next:WELL_MIN+rnd()*WELL_VAR},mode,diff,demo:mode==='demo',t:0,tick:0,n:0,count:mode==='demo'?0:3,over:false,winner:null,paused:false,by:0,units:[],corpses:[],proj:[],fx:[],uid:0,nodes:map.nodes.map(n=>n.amt),
    sides:[mkSide(0,mode==='demo'),mkSide(1,mode==='demo'||mode==='solo')]};
  if(diff==='expert')S.sides[1].bot=true;
  if(mode!=='guest')for(let k=0;k<START_PEONS;k++){spawn(0,'peon');spawn(1,'peon')}
}
/* paysans réfugiés au château : ils accélèrent les tirs des tours */
const garrison=i=>{let n=0;for(const u of S.units)if(u.side===i&&u.hide>0)n++;return n},fireRate=n=>1+GARRISON*n;
const bonus=s=>s.ai&&S.mode==='solo'?DIFF[S.diff].inc:1;
const income=s=>BASE_INC*boom()*bonus(s);
const canPay=(s,g,w)=>s.gold>=g&&s.wood>=w;
const hasTech=(s,k)=>!!(s.tech>>TKEYS.indexOf(k)&1),open_=(s,t)=>!TOF[t]||hasTech(s,TOF[t]),isLv2=(s,t)=>!!(s.lv>>ORDER.indexOf(t)&1);
const lvOf=(i,t)=>isLv2(S.sides[i],t),hpMul=(i,t)=>t==='grunt'&&lvOf(i,t)?LV2.hp:1,reach=u=>TYPES[u.type].range*(u.type==='archer'&&lvOf(u.side,'archer')?LV2.range:1);
function learn(i,k){const s=S.sides[i],T=TECH[k];if(hasTech(s,k)||!canPay(s,T.g,T.w))return false;s.gold-=T.g;s.wood-=T.w;s.tech|=1<<TKEYS.indexOf(k);return true}
function levelUp(i,t){const s=S.sides[i],[g,w]=LVCOST[t];if(S.t>SUDDEN||!open_(s,t)||isLv2(s,t)||!canPay(s,g,w))return false; /* plus d'amélioration en mort subite */
  s.gold-=g;s.wood-=w;s.lv|=1<<ORDER.indexOf(t);
  if(S.mode!=='sim')for(const u of S.units)if(u.side===i&&u.type===t&&!u.hide)emit(['u',Math.round(u.x),Math.round(u.y-(t==='dragon'?FLY:0))]);
  if(t==='grunt')for(const u of S.units)if(u.side===i&&u.type===t){u.hp*=LV2.hp;u.max*=LV2.hp}return true}
const pop=i=>S.units.reduce((a,u)=>a+(u.side===i),0)+S.sides[i].train.length;
const inTrain=(s,t)=>s.train.reduce((a,q)=>a+(q[0]===t),0);
function enqueue(i,t){const s=S.sides[i],T=TYPES[t];if(!open_(s,t)||!canPay(s,T.cost,T.wood)||pop(i)>=MAXPOP)return false;s.gold-=T.cost;s.wood-=T.wood;s.train.push([t,T.train]);return true} /* pas de file : tout ce qui est payé se forme en même temps */
function fortify(i){const s=S.sides[i],D=DEF[s.def+1];if(!D||!canPay(s,D.g,D.w))return false;s.gold-=D.g;s.wood-=D.w;s.def++;s.base.max+=DEF_HP;s.base.hp+=DEF_HP;return true}
function spawn(i,t){
  const T=TYPES[t],d=i?-1:1,P=t==='peon',hp=T.hp*hpMul(i,t);
  S.units.push({id:++S.uid,side:i,type:t,x:EDGE[i]+d*12,y:MID+(rnd()-.5)*90,py:MID+(rnd()-.5)*(P?120:230),hp,max:hp,moat:0,rc:0,cd:rnd()*.4,atk:0,walk:rnd()*6,face:d,dead:false,hitT:0,
    root:0,cast:0,raised:false,flee:false,still:0,calm:9,hide:0,scared:false,run:0,stun:0,vx:0,vy:0,shield:false,carry:0,load:0,job:null,node:-1,work:0,working:false});
  if(!P)S.sides[i].trained++;return S.units[S.units.length-1];
}

/* ---------- combat ---------- */
function damage(src,side,tgt,amount){
  if(tgt.isBase){tgt.hp=Math.max(0,tgt.hp-amount*BASEMULT[src]);tgt.hitT=.15;return}
  if(tgt.dead||tgt.type==='peon')return; /* les paysans ne meurent pas, ils fuient */
  tgt.calm=0;
  if(tgt.shield&&(src==='archer'||src==='mage'||src==='tower'||src==='catapult')){amount*=src==='catapult'?SHIELD_ROCK:SHIELD;emit(['s','tink'])}
  else if(amount>=25)text(tgt.x,tgt.y-34,'-'+Math.round(amount),'#ffd34d',amount>=45?16:13);
  tgt.hp-=amount;tgt.hitT=.12;
  if(tgt.hp<=0){tgt.dead=true;if(side!==tgt.side)S.sides[side].kills++;
    const last=tgt.type==='zombie'||tgt.type==='mage'||tgt.type==='catapult'; /* rien à relever */
    if(!last)S.corpses.push({side:tgt.side,type:tgt.type,x:tgt.x,y:tgt.y,face:tgt.face,t:CORPSE});
    emit(['d',Math.round(tgt.x),Math.round(tgt.y),tgt.side,tgt.face,KIND.indexOf(tgt.type),last?1:0]);
  }
}
function text(x,y,s,col,sz){emit(['t',Math.round(x),Math.round(y),s,col,sz])}
/* effets visuels et sonores : la page remplace play() ; l'hôte les transmet aussi à l'invité */
let outbox=[],play=()=>{},onOver=()=>{};
function emit(e){if(S.mode==='sim')return;play(e);if(S.mode==='host')outbox.push(e)}
const posOf=(t,u)=>t.isBase?{x:t.edge,y:clamp(u.y,MID-70,MID+70)}:t;
const galloping=u=>u.type==='cavalry'&&u.run>90;
function attack(u,t){
  const T=TYPES[u.type],pw=u.type==='cavalry'&&lvOf(u.side,'cavalry')?LV2.dmg:1,p=posOf(t,u),charge=u.type==='cavalry'&&u.run>100&&!t.isBase;
  u.cd=u.type==='catapult'&&lvOf(u.side,'catapult')?T.cd/LV2.rate:T.cd;u.atk=.35;if(Math.abs(p.x-u.x)>1)u.face=Math.sign(p.x-u.x);
  if(charge){ /* la collision : gros choc, cible repoussée et sonnée */
    const d=hyp(t.x-u.x,t.y-u.y)||1;u.run=0;t.stun=.35;t.x=clamp(t.x+(t.x-u.x)/d*22,EDGE[0]+2,EDGE[1]-2);t.y=clamp(t.y+(t.y-u.y)/d*22,LT,LB);
    emit(['c',Math.round(t.x),Math.round(t.y),26]);damage('cavalry',u.side,t,T.charge*pw);
    for(const e of S.units)if(e.side!==u.side&&!e.dead&&e!==t&&e.type!=='dragon'&&e.type!=='peon'&&hyp(e.x-t.x,e.y-t.y)<30){damage('cavalry',u.side,e,T.charge*pw*.2)}
  }else if(MELEE[u.type]){damage(u.type,u.side,t,T.dmg*pw);emit(['s','hit'])}
  else if(u.type==='dragon'){const zone=isLv2(S.sides[u.side],'dragon')?T.splash:0; /* niveau 2 : le souffle embrase toute une zone */
    emit(['f',Math.round(u.x+u.face*20),Math.round(u.y-FLY-7),Math.round(p.x),Math.round(p.y-4),zone]);damage('dragon',u.side,t,T.dmg*pw);
    if(zone)for(const e of S.units)if(e.side!==u.side&&!e.dead&&e!==t&&e.type!=='dragon'&&hyp(e.x-p.x,e.y-p.y)<zone)damage('dragon',u.side,e,T.dmg*pw*.7)}
  else if(u.type==='archer'||u.type==='mage'){const close=S.units.some(e=>e.side!==u.side&&!e.dead&&MELEE[e.type]&&hyp(e.x-u.x,e.y-u.y)<CLOSE); /* gêné au corps à corps */
    S.proj.push({k:'arrow',src:u.type,side:u.side,x:u.x+u.face*10,y:u.y-(u.type==='mage'?26:12),t,close,dmg:T.dmg*pw*(close?CLOSE_DMG:1),sp:u.type==='mage'?330:460,id:++S.uid});emit(['s',u.type==='mage'?'bolt':'bow'])}
  else{ /* la catapulte vise là où la cible sera, à peu près */
    u.root=T.root;const e=9,d0=hyp(p.x-u.x,p.y-u.y),dur=Math.max(.75,d0/210); /* boulet lent : précis sur une cible immobile, facile à éviter en courant */
    const tx=t.isBase?p.x+(u.side?-T.splash+12:T.splash-12):p.x+t.vx*dur*LEAD+(rnd()-.5)*2*e,ty=p.y+(t.isBase?0:t.vy*dur*LEAD)+(rnd()-.5)*2*e;
    S.proj.push({k:'rock',side:u.side,x0:u.x,y0:u.y-24,tx,ty,t:0,dur,h:Math.max(40,d0*.35),dmg:T.dmg*pw,splash:T.splash,id:++S.uid})}
}
const FLY=36; /* altitude du dragon à l'écran */
function allyNear(side,e){for(const o of S.units)if(o.side===side&&!o.dead&&o.type!=='peon'){const x=o.x-e.x,y=o.y-e.y;if(x*x+y*y<1764)return true}return false}
const arrowSees=(u,e)=>u.type==='dragon'||e.type==='dragon'; /* un dragon voit et se voit par-dessus les buissons */
function findTarget(u){
  const T=TYPES[u.type],def=S.sides[u.side].stance==='defend';let best=null,bs=1e9;
  const wall=def&&u.type==='grunt',far=Math.max(T.sight,reach(u)+45); /* en défense les grunts tiennent la ligne derrière leur bouclier, et n'interceptent que ce qui vient au contact */
  const arch=u.type==='archer'||u.type==='mage',cat=T.minRange>0,lo=def?(u.side===0?-1e9:RALLY[1]-ZONE):-1e9,hi=def?(u.side===0?RALLY[0]+ZONE:1e9):1e9,us=S.units;
  for(let k=0;k<us.length;k++){const e=us[k];
    if(e.side===u.side||e.dead||e.type==='peon'||e.type==='dragon'&&!arch||e.x>=hi||e.x<=lo)continue; /* seuls les archers et les mages touchent un dragon ; en défense on ne quitte pas sa zone */
    const mx=wall?(MELEE[e.type]?200:70):far,dx=e.x-u.x,dy=e.y-u.y;if(dx>mx||dx<-mx)continue;
    const d2=dx*dx+dy*dy;if(d2>mx*mx)continue;const d=Math.sqrt(d2);
    if(d>55&&!arrowSees(u,e)&&bushBetween(u,e))continue;
    let s=d;
    if(cat){if(d<T.minRange)s+=500;else if(allyNear(u.side,e))continue} /* pas de tir dans la mêlée : elle toucherait les siens */
    if(arch&&(e.shield||galloping(e)))s+=60;
    if(e.type==='dragon')s-=60;
    if(s<bs){bs=s;best=e}
  }
  return best;
}
/* déplacement avec contournement des obstacles (gisements, rochers) et rivière qui ralentit */
function moveTo(u,tx,ty,sp,dt){
  const dx=tx-u.x,dy=ty-u.y,d=hyp(dx,dy);if(d<1)return;
  if(u.type==='dragon'){const s=Math.min(d,sp*dt);u.x+=dx/d*s;u.y+=dy/d*s;u.moving=true;if(Math.abs(dx)>2)u.face=Math.sign(dx);return} /* il vole */
  if(inRiver(u.x,u.y)){sp*=MUD;u.run=0}
  const s=Math.min(d,sp*dt);let nx=u.x+dx/d*s,ny=u.y+dy/d*s;
  const N=S.map.nodes,K=S.map.rocks,nn=N.length,nk=nn+K.length+(S.map.well?1:0);
  for(let i=0;i<nk;i++){
    let o;if(i<nn){if(S.nodes[i]<=0)continue;o=N[i]}else o=i<nn+K.length?K[i-nn]:S.map.well;
    const ox=nx-o.x,R=(o.r||WELL_R)+6;if(ox>=R||ox<=-R)continue;const oy=ny-o.y;if(ox*ox+oy*oy>=R*R)continue;
    const q=hyp(ox,oy)||1,ax=ox/q,ay=oy/q;let px=-ay,py=ax,dt2=px*dx+py*dy;
    if(Math.abs(dt2)<d*.08)dt2=(Math.abs(py)>.3?py:px)*(o.y<LT+5?1:o.y>LB-5?-1:u.id%2?1:-1); /* pile en face : on choisit un côté et on s'y tient */
    if(dt2<0){px=-px;py=-py}nx=o.x+ax*R+px*s;ny=o.y+ay*R+py*s;
  }
  u.x=nx;u.y=ny;u.moving=true;if(Math.abs(dx)>2)u.face=Math.sign(dx);
}

/* paysan : va au gisement le plus proche du château, récolte, rapporte ; fuit si un soldat approche */
function pickNode(u){
  const me=S.sides[u.side],N=S.map.nodes,home=EDGE[u.side];let wood=0,n=1,well=false;
  for(const o of S.units)if(o.side===u.side&&o.type==='peon'&&o!==u){n++;if(o.job==='w')wood++;if(o.node===WELL)well=true}
  /* le puits est plein et personne n'y court : ce paysan tente sa chance */
  if(S.well.full&&!well&&me.harv!==2&&!danger(u.side,S.map.well.x,S.map.well.y,CLEAR)){u.node=WELL;u.job='g';return}
  /* gisement sûr le plus proche, d'abord dans sa moitié de carte */
  const near=k=>{let b=-1,bd=1e9;for(let i=0;i<N.length;i++){const q=N[i];if(q.k!==k||S.nodes[i]<=0||danger(u.side,q.x,q.y,CLEAR))continue;
    const far=Math.abs(q.x-home),d=hyp(far,(q.y-MID)*.8)+(far>480?1000:0);if(d<bd){bd=d;b=i}}return b};
  const left=k=>N.some((q,i)=>q.k===k&&S.nodes[i]>0&&Math.abs(q.x-home)<480);
  let want=wood<HARV_W[me.harv]*n-.3?'w':'g';
  if(!left(want)&&left(want==='g'?'w':'g'))want=want==='g'?'w':'g'; /* on ne change de ressource que si elle est épuisée de son côté, jamais par simple peur */
  u.job=want;u.node=near(want);
}
const WELL=99;
/* changement de consigne : ceux qui partent à vide se réorientent tout de suite */
function harvestChanged(s){if(s.harv===s.wasH)return;s.wasH=s.harv;for(const u of S.units)if(u.side===s.i&&u.type==='peon'&&!u.carry&&!u.scared&&u.hide<=0&&u.node!==WELL){u.node=-1;u.job=null;u.work=0}}
function updWell(dt){
  const w=S.map.well,q=S.well;if(!w)return;
  if(!q.full){if(S.t>=q.next){q.full=true;emit(['w',w.x,w.y,1])}return}
  for(const u of S.units)if(!u.dead&&u.hide<=0&&hyp(u.x-w.x,u.y-w.y)<WELL_R+15){
    S.sides[u.side].gold+=WELL_GOLD;q.full=false;q.next=S.t+WELL_MIN+rnd()*WELL_VAR;if(u.node===WELL)u.node=-1;
    emit(['w',w.x,w.y,0,u.side]);return}
}
function danger(side,x,y,d){const us=S.units;for(let k=0;k<us.length;k++){const e=us[k];if(e.side===side||e.dead||e.type==='peon')continue;const a=e.x-x;if(a>=d||a<=-d)continue;const b=e.y-y;if(a*a+b*b<d*d)return true}return false}
function updPeon(u,dt){
  const T=TYPES.peon,home=EDGE[u.side],me=S.sides[u.side],atHome=Math.abs(u.x-home)<14;u.working=false;
  if(u.carry&&atHome){const load=u.load,v=load*bonus(me);if(u.carry===1)me.gold+=v;else me.wood+=v;
    if(u.side===0||S.mode!=='solo')text(u.x,u.y-26,'+'+load,u.carry===1?'#ffd34d':'#b9e08a',13);u.carry=0;u.node=-1}
  if(u.hide>0){ /* à l'abri : il ressort quand la voie est libre */
    u.hide-=dt;if(u.hide>0)return;
    if(danger(u.side,home,MID,CLEAR)){u.hide=.4;return}
    pickNode(u);if(u.node<0){u.hide=.6;return}u.scared=false;
  }
  if(!u.scared&&danger(u.side,u.x,u.y,FEAR)){u.scared=true;u.work=0}
  if(u.scared){if(atHome){u.hide=HIDE;return}moveTo(u,home,MID+(u.py-MID)*.6,T.speed*2.1,dt);return}
  if(u.carry){moveTo(u,home,MID+(u.py-MID)*.8,T.speed,dt);return}
  if(u.node===WELL){if(S.well.full){moveTo(u,S.map.well.x,S.map.well.y,T.speed,dt);return}u.node=-1}
  if(u.node<0||S.nodes[u.node]<=0){u.work=0;pickNode(u);if(u.node<0){if(atHome)u.hide=1;else moveTo(u,home,u.py,T.speed,dt);return}if(u.node===WELL)return}
  const n=S.map.nodes[u.node],d=hyp(n.x-u.x,n.y-u.y);
  if(d<=n.r+10){u.working=true;u.face=Math.sign(n.x-u.x)||1;u.work+=dt;
    if(u.work>=WORK){u.work=0;u.load=Math.min(S.nodes[u.node],CARRY+(isLv2(me,'peon')?CARRY2:0));S.nodes[u.node]-=u.load;u.carry=n.k==='g'?1:2}}
  else moveTo(u,n.x,n.y+(u.id%5-2)*8,T.speed,dt);
}
/* ordre de défense : les cavaliers avancés décrochent, même en pleine mêlée, et galopent jusqu'à la ligne */
const FALLBACK=70; /* au-delà de cette avance sur la ligne de défense, un cavalier prend la fuite */
const lineX=(side,off)=>RALLY[side]+(side?-off:off);
function orderChanged(s){
  if(s.stance===s.was)return;const back=s.was==='attack'&&s.stance==='defend';s.was=s.stance;
  for(const u of S.units)if(u.side===s.i&&u.type==='cavalry')u.flee=back&&(s.i?RALLY[1]-u.x:u.x-RALLY[0])>FALLBACK;
}
/* mage : suit l'armée en retrait, et change les morts de son camp en zombies ; au niveau 2, il tire entre deux sorts */
function updMage(u,dt){
  const T=TYPES.mage,me=S.sides[u.side],dir=u.side?-1:1,C=S.corpses,war=isLv2(me,'mage');
  u.rc-=dt;if(u.cast>0){u.cast-=dt;u.atk=.35;if(u.cast>0)return;
    const near=C.filter(c=>c.side===u.side&&hyp(c.x-u.x,c.y-u.y)<T.reachDead+15).sort((a,b)=>a.t-b.t).slice(0,1); /* le plus ancien d'abord : il va disparaître */
    if(!near.length){u.rc=1;return}
    for(const c of near){if(pop(u.side)>=MAXPOP)break;C.splice(C.indexOf(c),1);const r=spawn(u.side,'zombie');me.trained--;r.x=c.x;r.y=c.y;r.face=c.face;r.raised=true;r.stun=.5;
      emit(['z',Math.round(c.x),Math.round(c.y),u.side,Math.round(u.x),Math.round(u.y)])}
    u.rc=T.raise;return}
  let foe=1e9,fx=0,fy=0,best=null,bs=0,lead=null;
  for(const e of S.units){if(e.dead||e.type==='peon')continue;if(e.side!==u.side){const d=hyp(e.x-u.x,e.y-u.y);if(d<foe){foe=d;fx=e.x;fy=e.y}}else if(e.type!=='mage'&&e.type!=='dragon'&&!e.flee&&(!lead||(e.x-lead.x)*dir>0))lead=e}
  u.esc=foe<(u.esc?120:75); /* une fois en fuite, il prend vraiment ses distances au lieu d'hésiter */
  if(u.esc&&!(war&&u.cd<=.1)){moveTo(u,u.x-dir*30,u.y+(u.y<fy?-9:9),T.speed,dt);return} /* il fuit le contact */
  if(u.rc<=1.5&&pop(u.side)<MAXPOP){for(const c of C){if(c.side!==u.side)continue;const d=hyp(c.x-u.x,c.y-u.y);if(d>T.sight)continue;const v=1/(60+d);if(v>bs){bs=v;best=c}}
    if(best){if(hyp(best.x-u.x,best.y-u.y)<T.reachDead){if(u.rc<=0){u.face=Math.sign(best.x-u.x)||dir;u.cast=CAST;return}}
      else if(foe>150){moveTo(u,best.x,best.y,T.speed,dt);return}}}
  if(war){updSoldier(u,dt);return}
  const atk=me.stance==='attack'&&lead,rx=atk?Math.min(Math.max(lead.x-dir*85,EDGE[0]+20),EDGE[1]-20):RALLY[u.side]-dir*62,ry=MID+(u.py-MID)*.45;
  if(Math.abs(rx-u.x)>14||Math.abs(ry-u.y)>18)moveTo(u,rx,ry,T.speed,dt);else u.face=dir;
}
function updSoldier(u,dt){
  if(u.flee){const x=lineX(u.side,-55);if(Math.abs(u.x-x)>25){moveTo(u,x,MID+(u.py-MID)*.5,TYPES.cavalry.speed,dt);return}u.flee=false}
  if(u.root>0){u.root-=dt;return} /* la catapulte se recale après son tir */
  const T=TYPES[u.type],me=S.sides[u.side],dir=u.side?-1:1,t=findTarget(u),rg=reach(u);
  if(t){
    const d=hyp(t.x-u.x,t.y-u.y),look=()=>{u.face=Math.sign(t.x-u.x)||u.face};
    if(T.minRange&&d<T.minRange){moveTo(u,u.x-dir*30,u.y+(u.y<t.y?-10:10),T.speed*.6,dt);look()} /* trop près : la catapulte ne peut que reculer */
    else if((u.type==='archer'||u.type==='mage')&&d<85&&u.cd>.1&&(t.type==='grunt'||t.type==='zombie')){moveTo(u,u.x-dir*30,u.y+(u.y<t.y?-8:8),T.speed*.65,dt);look()}
    else if(d<=rg){if(u.cd<=0||u.type==='cavalry'&&u.run>100)attack(u,t);else look()}
    else moveTo(u,t.x,t.y,T.speed,dt);
  }else if(me.stance==='attack'){
    const eb=S.sides[1-u.side].base,d=Math.abs(eb.edge-u.x);
    if(d<=rg){if(u.cd<=0)attack(u,eb)}
    else if(S.well.full&&u.type!=='catapult'&&hyp(u.x-600,u.y-MID)<150)moveTo(u,600,MID,T.speed,dt); /* un puits plein, ça ne se refuse pas */
    else moveTo(u,eb.edge,u.py,T.speed,dt);
  }else{
    const rx=RALLY[u.side]+dir*{grunt:25,archer:-30,cavalry:-55,catapult:-75,dragon:-40,mage:-62,zombie:40}[u.type];
    const ry=MID+(u.py-MID)*.5; /* ligne serrée : solide au contact, mais belle cible pour une catapulte */
    const n=S.units.reduce((q,o)=>q+(o.side===u.side&&o.type===u.type),0),tol=6+n*1.8+(u.still>0?14:0); /* une fois en place, on ne bouge plus pour un coup d'épaule */
    if(Math.abs(rx-u.x)>tol||Math.abs(ry-u.y)>tol)moveTo(u,rx,ry,T.speed,dt);
    else u.face=dir;
  }
}
function updUnit(u,dt0){
  const me=S.sides[u.side],dt=dt0,x0=u.x,y0=u.y;
  u.cd-=dt;u.atk-=dt;u.hitT-=dt;u.moving=false;
  if(u.stun>0)u.stun-=dt0;else if(u.type==='peon')updPeon(u,dt);else if(u.type==='mage')updMage(u,dt);else updSoldier(u,dt);
  if(u.moving){u.walk+=dt*TYPES[u.type].speed*(u.type==='cavalry'?.12:.25);u.still=0;if(!inRiver(u.x,u.y))u.run+=hyp(u.x-x0,u.y-y0)}else{u.still+=dt0;u.run=0}
  u.calm+=dt0;if(u.atk>0)u.calm=0;
  if(u.hp<u.max&&u.still>REST&&u.calm>REST)u.hp=Math.min(u.max,u.hp+u.max*HEAL*dt0);
  u.vx+=((u.x-x0)/dt0-u.vx)*.2;u.vy+=((u.y-y0)/dt0-u.vy)*.2;
  u.shield=u.type==='grunt'&&me.stance==='defend'&&u.still>.2&&u.atk<=0&&u.stun<=0;
  u.y=clamp(u.y,LT,LB);u.x=clamp(u.x,EDGE[0]+2,EDGE[1]-2);
  const foe=S.sides[1-u.side];u.moat-=dt0;
  if(foe.def>=2&&u.moat<=0&&MELEE[u.type]&&Math.abs(u.x-foe.base.edge)<MOAT){u.moat=MOAT_CD;emit(['m',Math.round(u.x),Math.round(u.y)]);damage('moat',foe.i,u,MOAT_DMG)}
}
function separate(){
  const U=S.units,n=U.length;
  for(let i=0;i<n;i++){const a=U[i];if(a.type==='peon')continue;const ba=a.type==='catapult'||a.type==='cavalry',fa=a.type==='dragon';
    for(let j=i+1;j<n;j++){const b=U[j];if(a.side!==b.side)continue;
      let dx=b.x-a.x;if(dx>=28||dx<=-28)continue;let dy=b.y-a.y;if(dy>=28||dy<=-28||b.type==='peon'||fa!==(b.type==='dragon'))continue;
      const r=ba||b.type==='catapult'||b.type==='cavalry'?28:21;let d=Math.sqrt(dx*dx+dy*dy);if(d>=r)continue;
      if(d<.01){dy=rnd()-.5;dx=rnd()-.5;d=hyp(dx,dy)}
      const p=(r-d)/2;dx/=d;dy/=d;a.x-=dx*p*.4;a.y-=dy*p;b.x+=dx*p*.4;b.y+=dy*p;
    }}
}
function updProj(p,dt){
  if(p.k==='arrow'){
    const tp=posOf(p.t,p);const dx=tp.x-p.x,dy=(tp.y-(p.t.isBase?0:p.t.type==='dragon'?FLY+4:10))-p.y,d=hyp(dx,dy);
    p.ang=Math.atan2(dy,dx);
    if(d<p.sp*dt||(!p.t.isBase&&p.t.dead&&d<10)){p.done=true;if(p.t.dead)return;
      if(!p.t.isBase&&(galloping(p.t)||p.close&&p.t.type==='cavalry')&&rnd()<DODGE)return; /* flèche ratée : il galope, ou l'archer tire à bout portant */
      damage(p.src,p.side,p.t,p.dmg);return}
    p.x+=dx/d*p.sp*dt;p.y+=dy/d*p.sp*dt;
  }else{
    p.t+=dt;if(p.t<p.dur)return;p.done=true;emit(['r',Math.round(p.tx),Math.round(p.ty),p.splash]);
    for(const e of S.units){if(e.dead||e.type==='dragon')continue; /* le boulet ne fait pas de différence entre amis et ennemis */
      const d=hyp(e.x-p.tx,e.y-p.ty);
      if(d<p.splash)damage('catapult',p.side,e,p.dmg*(1-.6*d/p.splash))}
    const eb=S.sides[1-p.side].base;if(p.side===0?p.tx>eb.edge-p.splash:p.tx<eb.edge+p.splash)damage('catapult',p.side,eb,p.dmg);
  }
}
function updBase(s,dt){
  const b=s.base,D=DEF[s.def];b.cd-=dt*fireRate(garrison(s.i));b.hitT=(b.hitT||0)-dt;if(b.cd>0)return;
  if(b.cd>0)return;const near=S.units.filter(e=>e.side!==s.i&&!e.dead&&e.type!=='peon'&&Math.abs(e.x-b.edge)<D.range).sort((a,c)=>Math.abs(a.x-b.edge)-Math.abs(c.x-b.edge));
  if(!near.length)return;b.cd=D.cd;
  for(let n=0;n<D.n;n++)S.proj.push({k:'arrow',src:'tower',side:s.i,x:b.edge-(s.i?-8:8),y:MID+[-70,70,-40,40][n],t:near[n%near.length],dmg:D.dmg,sp:480,id:++S.uid});
}

/* ---------- AI ---------- */
const price=t=>TYPES[t].cost+TYPES[t].wood;
function val(list){return list.reduce((a,u)=>a+price(u.type)*(u.hp/u.max),0)}
function countBy(list){const c={grunt:0,archer:0,cavalry:0,catapult:0,dragon:0,mage:0,zombie:0,peon:0};for(const u of list)c[u.type]++;return c}
const GOOD={grunt:{catapult:.8,cavalry:1.1,dragon:-1},archer:{grunt:.8,cavalry:.1,catapult:-.6,dragon:2.5},cavalry:{catapult:1,archer:.6,grunt:-.4,dragon:-1},catapult:{archer:.9,grunt:.5,cavalry:-.7,dragon:-1},dragon:{grunt:.5,catapult:.8,cavalry:.6,archer:-.9}};
function aiPick(theirs,mine,smart,me){
  const A=ARMY.filter(t=>open_(me,t)||S.t>25&&rnd()<.35);
  if(rnd()>smart||!theirs.length)return A[Math.floor(rnd()*A.length)];
  const pc=countBy(theirs),mc=countBy(mine);let best='grunt',bs=-1e9;
  for(const t of A){let s=t==='mage'?mine.length*.14-1-mc.mage*1.6+rnd():-mc[t]*.3+rnd()*1.2;for(const k in GOOD[t]||{})s+=pc[k]*GOOD[t][k];if(s>bs){bs=s;best=t}}
  return best;
}
function aiThink(i){
  const me=S.sides[i],d=S.demo?DIFF.normal:DIFF[S.diff],army=u=>!u.dead&&u.type!=='peon';
  const mine=S.units.filter(u=>u.side===i&&army(u)).concat(me.train.filter(q=>q[0]!=='peon').map(q=>({type:q[0],hp:1,max:1}))),theirs=S.units.filter(u=>u.side!==i&&army(u)),peons=S.units.filter(u=>u.side===i&&u.type==='peon').length+inTrain(me,'peon');
  const mv=val(mine),pv=val(theirs);
  const threat=theirs.some(u=>Math.abs(u.x-me.base.edge)<300);
  if(S.t<=SUDDEN){
    if((mv>pv*1.3+80&&mine.length>=5)||(S.t>80&&mv>pv*1.05&&mine.length>=5))me.stance='attack';
    else if(mv<pv*.9||(threat&&mv<pv*1.4))me.stance='defend';
  }
  me.harv=me.wood>150?0:me.wood<60?1:me.harv;
  if(!threat&&peons<Math.min(9,4+S.t/18)&&(mv>=pv*.7||peons<4)){enqueue(i,'peon');return}
  if(me.def<3&&rnd()<(threat?.3:.06)*d.smart&&fortify(i))return;
  const c=countBy(mine);
  if(theirs.some(u=>u.type==='dragon')&&c.archer<4&&me.want!=='archer'){me.want='archer';me.wait=0}
  if(S.t>40&&rnd()<.1*d.smart){const t=ARMY.filter(t=>open_(me,t)&&!isLv2(me,t)&&c[t]>=3).sort((a,b)=>c[b]-c[a])[0];if(t&&levelUp(i,t))return}
  if(me.want&&!open_(me,me.want)){if(learn(i,TOF[me.want]))return;if(++me.wait>9||threat){me.want=null;enqueue(i,'grunt')}return}
  if(!me.want){me.want=aiPick(theirs,mine,d.smart,me);me.wait=0}
  if(open_(me,me.want)){if(enqueue(i,me.want))me.want=null;else if(++me.wait>5)me.want=me.wood<TYPES[me.want].wood?'grunt':null}
}

/* ---------- update ---------- */
function update(dt){
  S.t+=dt;S.tick++;
  for(const s of S.sides){
    orderChanged(s);harvestChanged(s);
    s.gold+=income(s)*dt;
    if(s.train.length){let out=false;for(const q of s.train)if((q[1]-=dt)<=0)out=true;if(out){const go=s.train.filter(q=>q[1]<=0);s.train=s.train.filter(q=>q[1]>0);for(const q of go)spawn(s.i,q[0])}}

    if(s.ai&&!s.bot){s.think-=dt;if(s.think<=0){s.think=(S.demo?DIFF.normal:DIFF[S.diff]).think*(s.i===0?1:1);aiThink(s.i)}}
  }
  /* ordre alterné : aucun camp ne frappe toujours en premier */
  const U=S.units,nU=U.length;if(S.tick%2)for(let k=0;k<nU;k++){if(!U[k].dead)updUnit(U[k],dt)}else for(let k=nU-1;k>=0;k--)if(!U[k].dead)updUnit(U[k],dt);
  separate();updWell(dt);
  if(S.corpses.length){let z=false;for(const c of S.corpses)if((c.t-=dt)<=0)z=true;if(z)S.corpses=S.corpses.filter(c=>c.t>0)}
  for(const p of S.proj)updProj(p,dt);
  for(const s of S.sides)updBase(s,dt);
  if(S.units.some(u=>u.dead))S.units=S.units.filter(u=>!u.dead);if(S.proj.some(p=>p.done))S.proj=S.proj.filter(p=>!p.done);
  if(S.t>SUDDEN)for(const s of S.sides){s.stance='attack';s.base.hp=Math.max(0,s.base.hp-SUDDEN_DPS*dt)}
  const a=S.sides[0].base.hp,b=S.sides[1].base.hp;
  if(a<=0||b<=0){
    if(S.demo){newGame('demo');return}
    S.over=true;const ka=S.sides[0].kills,kb=S.sides[1].kills;S.winner=a<=0&&b<=0?(ka>kb?0:kb>ka?1:2):b<=0?0:1;
    onOver();
  }
}
