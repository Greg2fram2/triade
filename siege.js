/* Le Siège, 2 contre 1 : moteur sans affichage. Un méchant compose ses vagues et choisit le chemin ; deux défenseurs tiennent chacun le leur, pour un seul château.
   Places : 0 = méchant, 1 = défenseur du haut, 2 = défenseur du bas. Utilise engine.js pour les constantes de terrain. */
const SG=(()=>{
const DUR=360,LAST=75, /* assaut final : le méchant gagne deux fois plus d'or, ses troupes sont plus résistantes */
 CASTLE=1200,CAP=70,STAGE=18;
/* chemins : du portail (droite) au château (gauche), adoucis en une courbe découpée tous les 4 pixels */
const RAW=[[[1088,268],[1010,252],[935,168],[850,118],[740,110],[655,150],[560,172],[455,122],[350,120],[275,170],[225,240],[176,282]],[[1088,268],[1010,284],[935,352],[850,390],[740,392],[655,350],[560,330],[455,384],[350,388],[275,346],[225,304],[176,282]]];
const LANE=RAW.map(P=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<24;k++){const t=k/24,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)])}}o.push(P[P.length-1]);
  const r=[o[0]];let acc=0;for(let i=1;i<o.length;i++){let dx=o[i][0]-o[i-1][0],dy=o[i][1]-o[i-1][1],l=Math.hypot(dx,dy),s=0;while(acc+l-s>=4){s+=4-acc;acc=0;r.push([o[i-1][0]+dx*s/l,o[i-1][1]+dy*s/l])}acc+=l-s}return r});
const LEN=LANE.map(l=>(l.length-1)*4);
function at(l,d){const L=LANE[l],i=Math.max(0,Math.min(L.length-1.001,d/4)),k=Math.floor(i),f=i-k,a=L[k],b=L[k+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,b[0]-a[0],b[1]-a[1]]}
/* emplacements de tours : z = 0 chemin du haut, 1 chemin du bas, 2 milieu (ouvert aux deux défenseurs, porte sur les deux chemins) */
const PADS=[[800,172,0],[655,92,0],[508,96,0],[400,182,0],[292,92,0],[800,334,1],[655,412,1],[508,414,1],[400,328,1],[292,418,1],[905,262,2],[655,250,2],[318,258,2]];
/* unités du méchant. t = palier du portail ; cast = dégâts au château par coup */
const V={
 gob:{name:'Gobelin',t:1,g:9,hp:42,sp:80,dmg:6,cd:.7,cast:3},
 sque:{name:'Squelette',t:1,g:18,hp:105,sp:52,dmg:10,cd:.8,cast:6},
 orc:{name:'Orc',t:1,g:30,hp:215,sp:48,dmg:15,cd:.85,cast:10},
 loup:{name:'Loup',t:1,g:34,hp:150,sp:112,dmg:15,cd:.7,cast:10},
 arc:{name:'Chasseur',t:2,g:32,hp:95,sp:52,dmg:13,cd:.95,cast:8,r:125},
 lich:{name:'Liche',t:2,g:60,hp:150,sp:46,dmg:0,cd:3.6,cast:10,raise:110},
 wyv:{name:'Wyverne',t:2,g:62,hp:185,sp:62,dmg:0,cd:.9,cast:13,fly:1},
 cata:{name:'Catapulte',t:2,g:68,hp:210,sp:38,dmg:0,cd:4.4,cast:26,jam:175},
 ogre:{name:'Ogre',t:3,g:135,hp:1050,sp:31,dmg:44,cd:1.35,cast:32,splash:34},
 drag:{name:'Dragon d\'os',t:3,g:230,hp:1050,sp:41,dmg:30,cd:1.1,cast:36,fly:1,burn:95}
},VK=Object.keys(V);
const ZOMB={name:'Zombie',g:6,hp:70,sp:46,dmg:8,cd:.9,cast:4},SOL={name:'Soldat',hp:115,sp:70,dmg:9,cd:.75};
const KIND=[...VK,'zomb','sol'],DEF=k=>V[k]||(k==='zomb'?ZOMB:SOL);
const PORTAL=[null,{inc:8,hp:1},{inc:15,g:110,hp:1.25},{inc:23,g:300,hp:1.55}];
/* tours : prix d'achat puis des deux améliorations */
const T={
 fle:{name:'Flèches',g:[60,75,130],dmg:[11,18,26],cd:.55,r:[135,145,158]},
 roc:{name:'Rochers',g:[90,110,190],dmg:[28,46,74],cd:1.9,r:[132,140,150],splash:[42,46,54]},
 gel:{name:'Givre',g:[75,85,150],dmg:[5,9,15],cd:1.5,r:[102,112,124],slow:[.6,.5,.4]},
 cas:{name:'Caserne',g:[70,80,140],hp:[1,1.7,2.7],dmg:[1,1.5,2.2],r:[80,80,80]}
},TK=Object.keys(T);
const FIRE={cd:28,r:62,dmg:150},RAGE={cd:36,dur:5,k:1.55,heal:.22},GIFT=50;
let S=null,uid=1;
const hyp=Math.hypot,rnd=Math.random;
const val=(tk,l)=>T[tk].g.slice(0,l).reduce((a,b)=>a+b,0);
function make(n=1){return S={n,t:0,count:3,over:false,win:-1,hp:CASTLE,units:[],tow:PADS.map(()=>null),gold:[60,170,170],cool:[RAGE.cd*.5,8,8],port:1,stage:[],rage:0,graves:[],shots:[],ev:[],cas:0,dealt:0,kills:[0,0,0],sent:0,think:[0,1.2,1.7],mem:{}}}
const emit=(...e)=>{if(S.ev.length<400)S.ev.push(e)};
const inc=i=>i?2.6+S.t*.004:(PORTAL[S.port].inc+S.t*.06)*(S.t>DUR-LAST?2:1);
const bounty=k=>Math.max(1,Math.round(DEF(k).g*(k==='zomb'?.1:.15)));
function spawn(k,lane,d,o={}){const D=DEF(k),hp=D.hp*(k==='sol'?1:PORTAL[S.port].hp*(S.t>DUR-LAST?1.35:1)),u={id:uid++,k,side:k==='sol'?0:1,lane,d,off:(rnd()-.5)*24,hp,max:hp,cd:rnd()*.4,atk:0,slow:1,slowT:0,stun:0,face:-1,x:0,y:0,...o};place(u);S.units.push(u);return u}
function place(u){const p=at(u.lane,u.d),l=hyp(p[2],p[3])||1;u.x=p[0]-p[3]/l*u.off;u.y=p[1]+p[2]/l*u.off;if(u.d<0)u.x-=u.d;if(Math.abs(p[2])>.6)u.face=Math.sign(p[2])}
function hurt(u,n){if(u.dead)return;u.hp-=n;if(u.hp<=0){u.dead=true;
  if(u.side){const o=u.lane+1;if(!u.free){const b=bounty(u.k);S.gold[o]+=b;emit('g',Math.round(u.x),Math.round(u.y-34),b,o)}S.kills[o]++;if(!DEF(u.k).fly&&u.k!=='zomb'&&u.k!=='cata')S.graves.push({x:u.x,y:u.y,lane:u.lane,d:u.d,t:S.t})}
  else if(u.home){u.home.n--;u.home.back.push(S.t+7)}
  emit('d',Math.round(u.x),Math.round(u.y),KIND.indexOf(u.k),u.face,u.lv||0)}}
/* ---- actions, communes aux humains et à l'ordi ---- */
function act(seat,a,v,w){
  if(!S||S.over||S.count>0)return false;
  if(seat===0){
    if(a==='u'){const D=V[v];if(!Object.hasOwn(V,v)||D.t>S.port||S.gold[0]<D.g||S.stage.length>=STAGE)return false;S.gold[0]-=D.g;S.stage.push(v);return true}
    if(a==='x'){const k=S.stage.pop();if(!k)return false;S.gold[0]+=V[k].g;return true}
    if(a==='go'){if(v!==0&&v!==1||!S.stage.length||S.units.length>CAP)return false;
      const o=[...S.stage].sort((p,q)=>V[q].sp-V[p].sp||V[q].hp-V[p].hp);let d=0;for(const k of o){spawn(k,v,-d);d+=k==='gob'?10:DEF(k).hp>900?46:18}S.sent+=o.length;S.stage=[];emit('w',v,o.length);return true}
    if(a==='port'){const P=PORTAL[S.port+1];if(!P||S.gold[0]<P.g)return false;S.gold[0]-=P.g;S.port++;emit('p',S.port);return true}
    if(a==='pow'){if(S.cool[0]>0)return false;S.cool[0]=RAGE.cd;S.rage=RAGE.dur;for(const u of S.units)if(u.side)u.hp=Math.min(u.max,u.hp+u.max*RAGE.heal);emit('rage');return true}
    return false}
  if(seat!==1&&seat!==2)return false;
  if(a==='b'){const p=PADS[v];if(!p||S.tow[v]||!Object.hasOwn(T,w)||p[2]!==2&&p[2]!==seat-1||S.gold[seat]<T[w].g[0])return false;S.gold[seat]-=T[w].g[0];
    const t=S.tow[v]={k:w,lv:1,own:seat,cd:.3,jam:0,n:0,back:[]};if(w==='cas'){let lane=p[2]===2?seat-1:p[2],b=1e9;for(let i=0;i<LANE[lane].length;i++){const q=LANE[lane][i],d=hyp(q[0]-p[0],q[1]-p[1]);if(d<b){b=d;t.d=i*4}}t.lane=lane;t.back=[0,0,0]}emit('b',v);return true}
  const t=S.tow[v];
  if(a==='l'){if(!t||t.own!==seat||t.lv>2||S.gold[seat]<T[t.k].g[t.lv])return false;S.gold[seat]-=T[t.k].g[t.lv];t.lv++;if(t.k==='cas')for(const u of S.units)if(u.home===t){u.max=SOL.hp*T.cas.hp[t.lv-1];u.hp=u.max;u.lv=t.lv}emit('b',v);return true}
  if(a==='s'){if(!t||t.own!==seat)return false;S.gold[seat]+=Math.round(val(t.k,t.lv)*.6);for(const u of S.units)if(u.home===t)u.dead=true;S.tow[v]=null;emit('x',v);return true}
  if(a==='gift'){const n=Math.min(GIFT,Math.floor(S.gold[seat]));if(n<10)return false;S.gold[seat]-=n;S.gold[3-seat]+=n;emit('gift',seat,n);return true}
  if(a==='pow'){if(S.cool[seat]>0||!isFinite(v)||!isFinite(w))return false;v=Math.max(0,Math.min(1200,v));w=Math.max(0,Math.min(490,w));S.cool[seat]=FIRE.cd;S.shots.push({t:.45,x:v,y:w,r:FIRE.r,dmg:(FIRE.dmg+S.t*.35)/4,n:4,air:1});emit('f',Math.round(v),Math.round(w));return true}
  return false}
/* ---- un pas de simulation ---- */
function step(dt){
  if(S.over)return;if(S.count>0){S.count=Math.max(0,S.count-dt);return}
  S.t+=dt;for(const i of[0,1,2]){S.gold[i]+=inc(i)*dt;S.cool[i]=Math.max(0,S.cool[i]-dt)}S.rage=Math.max(0,S.rage-dt);
  S.graves=S.graves.filter(g=>S.t-g.t<9);const U=S.units,foes=U.filter(u=>u.side&&!u.dead&&u.d>0),sols=U.filter(u=>!u.side&&!u.dead);
  /* tours */
  S.tow.forEach((t,i)=>{if(!t)return;t.jam=Math.max(0,t.jam-dt);const D=T[t.k],p=PADS[i],l=t.lv-1;
    if(t.k==='cas'){if(t.jam<=0)for(let k=t.back.length-1;k>=0;k--)if(S.t>=t.back[k]&&t.n<3){t.back.splice(k,1);const u=spawn('sol',t.lane,t.d,{home:t,slot:t.n,lv:t.lv,off:0});u.max=u.hp=SOL.hp*D.hp[l];u.x=p[0];u.y=p[1]+8;t.n++}return}
    t.cd-=dt;if(t.cd>0||t.jam>0)return;const y0=p[1]-58,inR=u=>hyp(u.x-p[0],(u.y-p[1])*1.15)<D.r[l],C=foes.filter(u=>!u.dead&&inR(u)&&!(t.k==='roc'&&DEF(u.k).fly));if(!C.length)return;
    C.sort((a,b)=>b.d/LEN[b.lane]-a.d/LEN[a.lane]);t.cd=D.cd;
    if(t.k==='fle')for(const u of C.slice(0,l===2?2:1)){const f=.16+hyp(u.x-p[0],u.y-y0)/900,ty=u.y-(DEF(u.k).fly?52:16);S.shots.push({t:f,id:u.id,dmg:D.dmg[l]});emit('a',p[0],y0,Math.round(u.x),Math.round(ty),Math.round(f*100)/100)}
    else if(t.k==='roc'){const u=C[0],f=.75,q=Math.min(LEN[u.lane],u.d+(u.block?0:speed(u)*f)),z=at(u.lane,q);S.shots.push({t:f,x:z[0],y:z[1],r:D.splash[l],dmg:D.dmg[l],n:1});emit('r',p[0],y0,Math.round(z[0]),Math.round(z[1]),f)}
    else{for(const u of C){u.slow=D.slow[l];u.slowT=1.7;hurt(u,D.dmg[l])}emit('i',p[0],p[1],D.r[l])}});
  /* projectiles et pluie de feu */
  for(const s of S.shots){s.t-=dt;if(s.t>0)continue;if(s.id){const u=foes.find(u=>u.id===s.id);if(u)hurt(u,s.dmg);s.n=0}
    else{for(const u of foes)if(!u.dead&&(s.air||!DEF(u.k).fly)&&hyp(u.x-s.x,(u.y-s.y)*1.3)<s.r)hurt(u,s.dmg);s.n--;s.t=.3}}S.shots=S.shots.filter(s=>s.n!==0||s.t>0);
  /* château : quelques flèches sur ce qui arrive à la porte */
  S.cas-=dt;if(S.cas<=0){const u=foes.filter(u=>!u.dead&&u.d>LEN[u.lane]-120).sort((a,b)=>a.hp-b.hp)[0];if(u){S.cas=.7;S.shots.push({t:.2,id:u.id,dmg:14,n:1});emit('a',96,185,Math.round(u.x),Math.round(u.y-16),.2)}}
  /* soldats */
  for(const s of sols){const t=s.home;s.cd-=dt;s.atk-=dt;let e=s.tgt&&foes.find(u=>u===s.tgt&&!u.dead);const R=at(t.lane,t.d),l=hyp(R[2],R[3])||1,o=[0,-15,15][s.slot%3],rx=R[0]-R[3]/l*o+(s.slot%3?9:0),ry=R[1]+R[2]/l*o;
    if(e&&hyp(e.x-R[0],e.y-R[1])>95)e=null;
    if(!e){let b=1e9;for(const u of foes){if(u.dead||DEF(u.k).fly)continue;const d=hyp(u.x-R[0],u.y-R[1]);if(d>72)continue;const w=d+(sols.some(q=>q!==s&&q.tgt===u)?55:0);if(w<b){b=w;e=u}}}
    s.tgt=e||null;const gx=e?e.x-(e.x>s.x?1:-1)*21:rx,gy=e?e.y+[0,-7,7][s.slot%3]:ry,d=hyp(gx-s.x,gy-s.y);
    if(d>3){const m=Math.min(d,SOL.sp*(e?1.5:1)*dt);s.x+=(gx-s.x)/d*m;s.y+=(gy-s.y)/d*m;if(Math.abs(gx-s.x)>2)s.face=Math.sign(gx-s.x)}
    if(e&&d<9){s.face=Math.sign(e.x-s.x)||1;s.hold=true;if(s.cd<=0){s.cd=SOL.cd;s.atk=.35;hurt(e,SOL.dmg*T.cas.dmg[s.lv-1]);emit('s','hit')}}else s.hold=false;
    if(!e){s.hp=Math.min(s.max,s.hp+s.max*.06*dt);if(d<4)s.face=1}}
  /* assaillants */
  for(const u of U){if(!u.side||u.dead)continue;const D=DEF(u.k),L=LEN[u.lane];u.cd-=dt;u.atk-=dt;u.slowT-=dt;if(u.slowT<=0)u.slow=1;if(u.stun>0){u.stun-=dt;continue}
    u.block=false;let foe=null;
    if(u.d>0&&!D.fly){foe=sols.find(s=>!s.dead&&s.tgt===u&&s.hold)||null;
      if(!foe&&D.r){let b=D.r;for(const s of sols){const d=hyp(s.x-u.x,s.y-u.y);if(!s.dead&&d<b){b=d;foe=s}}}}
    if(foe&&D.dmg){u.block=true;u.face=Math.sign(foe.x-u.x)||-1;if(u.cd<=0){u.cd=D.cd;u.atk=.35;if(D.splash)for(const s of sols){if(hyp(s.x-u.x,s.y-u.y)<D.splash+14)hurt(s,D.dmg)}else hurt(foe,D.dmg);
      if(D.r)emit('a',Math.round(u.x),Math.round(u.y-20),Math.round(foe.x),Math.round(foe.y-14),.2);else emit('s',D.splash?'rock':'hit')}continue}
    if(foe&&!D.dmg&&!D.raise)u.block=true;
    if(D.raise&&u.cd<=0&&U.length<CAP){const g=S.graves.find(g=>hyp(g.x-u.x,g.y-u.y)<D.raise);if(g){S.graves.splice(S.graves.indexOf(g),1);const z=spawn('zomb',g.lane,g.d,{stun:.5,free:1});u.cd=D.cd;u.atk=.5;emit('z',Math.round(z.x),Math.round(z.y),Math.round(u.x),Math.round(u.y))}}
    if(D.jam&&u.cd<=0){let b=D.jam,w=-1;S.tow.forEach((t,i)=>{if(t&&t.jam<=0){const d=hyp(PADS[i][0]-u.x,PADS[i][1]-u.y);if(d<b){b=d;w=i}}});if(w>=0){u.cd=D.cd;u.atk=.35;S.tow[w].jam=3.8;emit('r',Math.round(u.x),Math.round(u.y-24),PADS[w][0],PADS[w][1]-30,.7);emit('k',w)}}
    if(D.burn&&u.cd<=0){const s=sols.filter(s=>!s.dead&&hyp(s.x-u.x,s.y-u.y)<D.burn);if(s.length){u.cd=D.cd;u.atk=.35;for(const q of s.slice(0,3))hurt(q,D.dmg);emit('fl',Math.round(u.x),Math.round(u.y-50),Math.round(s[0].x),Math.round(s[0].y))}}
    const stop=L-4-(u.id%5)*9-(D.r?46:0);
    if(u.d>=stop){u.face=-1;if(u.cd<=0||D.raise&&u.cd<=D.cd-1){u.cd=D.jam||D.raise?1.2:D.cd;u.atk=.35;S.hp-=D.cast;S.dealt+=D.cast;S.gold[0]+=D.cast*.12;emit('h',Math.round(u.x-34),Math.round(u.y-30-(D.fly?30:0)),D.cast);if(S.hp<=0){S.hp=0;S.over=true;S.win=0;emit('end')}}continue}
    if(!u.block){u.d+=speed(u)*dt;place(u)}}
  S.units=U.filter(u=>!u.dead);
  if(!S.over&&S.t>=DUR){S.over=true;S.win=1;emit('end')}
}
const speed=u=>DEF(u.k).sp*u.slow*(S.rage>0?RAGE.k:1);
/* ---- l'ordi : il joue avec les mêmes actions et le même or que les humains ---- */
function laneDef(l,air){let s=0;S.tow.forEach((t,i)=>{if(!t)return;const z=PADS[i][2],k=z===l?1:z===2?.75:0;if(!k||air&&(t.k==='roc'||t.k==='cas'))return;s+=k*val(t.k,t.lv)*(t.k==='gel'?.7:1)});return s}
function bot(i,dt){
  if(S.over||S.count>0)return;S.think[i]-=dt;if(S.think[i]>0)return;S.think[i]=.35+rnd()*.3;const m=S.mem[i]||(S.mem[i]={});
  if(i===0){
    const g=S.gold[0],P=PORTAL[S.port+1],mine=S.units.filter(u=>u.side&&u.d>0);
    if(S.cool[0]<=0&&(mine.filter(u=>u.d>130&&u.hp<u.max*.85).reduce((a,u)=>a+DEF(u.k).g,0)>140||mine.some(u=>u.d>LEN[u.lane]-60))){act(0,'pow')}
    if(P&&S.t>(S.port===1?24:85)&&!m.plan){act(0,'port');return} /* il économise pour agrandir son portail */
    if(!m.plan){const w=[laneDef(0,0),laneDef(1,0)],a=[laneDef(0,1),laneDef(1,1)],air=S.port>1&&Math.min(...a)<Math.min(...w)*.5&&rnd()<.75,q=air?a:w;m.lane=rnd()<.82?(q[0]<=q[1]?0:1):+(rnd()<.5);
      const B=Math.min(620,inc(0)*(9+rnd()*13)),mix=air?(S.port>2&&B>330?['drag','wyv']:['wyv']):S.port===1?[['orc','sque'],['loup'],['gob'],['orc','loup']][rnd()*4|0]:S.port===2?[['orc','lich','sque'],['orc','cata','arc'],['loup','orc'],['wyv','orc','gob'],['orc','cata']][rnd()*5|0]:[['ogre','lich','orc'],['ogre','cata'],['ogre','wyv','orc'],['drag'],['ogre','loup','gob']][rnd()*5|0];m.plan={B,mix,n:0,use:0,t:S.t}}
    const p=m.plan;for(let k=0;k<4;k++){const c=p.mix[p.n%p.mix.length],one=c==='lich'||c==='cata',cnt=S.stage.filter(x=>x===c).length,pick=one&&cnt>=2?p.mix[0]:c;if(p.use<p.B&&S.stage.length<STAGE&&act(0,'u',pick)){p.use+=V[pick].g;p.n++}else break}
    if(p.use>=p.B||S.stage.length>=STAGE||S.t-p.t>26&&S.stage.length>2){if(act(0,'go',m.lane))m.plan=null}
    return}
  const l=i-1,al=2-i,g=S.gold[i],foe=S.units.filter(u=>u.side&&u.d>0);
  if(S.cool[i]<=0){let b=0,X=0,Y=0;for(const u of foe){if(u.d<120)continue;const s=foe.reduce((a,q)=>a+(hyp(q.x-u.x,(q.y-u.y)*1.3)<FIRE.r?Math.min(q.hp,170):0),0)*(u.lane===l?1:.8)*(u.d>LEN[u.lane]-160?1.6:1);if(s>b){b=s;const v=u.block||u.d>LEN[u.lane]-60?0:speed(u)*.7,z=at(u.lane,u.d+v);X=z[0];Y=z[1]}}if(b>380+rnd()*120)act(i,'pow',X,Y)}
  const thr=k=>foe.filter(u=>u.lane===k).reduce((a,u)=>a+DEF(u.k).g*u.hp/u.max,0);
  if(g>150&&thr(al)>thr(l)+190&&laneDef(al,0)<laneDef(l,0)*1.1&&S.t-(m.g||0)>6){m.g=S.t;act(i,'gift')}
  const own=PADS.map((p,k)=>k).filter(k=>PADS[k][2]===l||PADS[k][2]===2),free=own.filter(k=>!S.tow[k]),mine=own.filter(k=>S.tow[k]&&S.tow[k].own===i),cnt=k=>mine.filter(q=>S.tow[q].k===k).length;
  const air=foe.some(u=>DEF(u.k).fly)||m.air;if(foe.some(u=>DEF(u.k).fly))m.air=1;
  if(!m.want){const n=mine.length,up=mine.filter(k=>S.tow[k].lv<3);
    if(free.length&&(n<3||rnd()<.45||!up.length)){let k=n===0?'fle':air&&cnt('fle')<Math.ceil(n*.55)?'fle':!cnt('roc')?'roc':!cnt('cas')?'cas':!cnt('gel')?'gel':cnt('fle')<=cnt('roc')?'fle':'roc';
      const pr={fle:[1,0,3,2],roc:[0,2,3,1],gel:[3,2,1,0],cas:[2,3,1,0]}[k],o=[...free].sort((a,b)=>{const q=z=>PADS[z][2]===2?(k==='cas'?9:k==='gel'?1.5:2.5):Math.max(0,pr.indexOf(z%5));return q(a)-q(b)});m.want=['b',o[0],k,T[k].g[0]]}
    else if(up.length){const k=up.sort((a,b)=>(S.tow[a].lv-S.tow[b].lv)*2+(S.tow[a].k==='cas')-(S.tow[b].k==='cas')+(air?(S.tow[b].k==='fle')-(S.tow[a].k==='fle'):0))[0];m.want=['l',k,0,T[S.tow[k].k].g[S.tow[k].lv]]}}
  if(m.want&&S.gold[i]>=m.want[3]){act(i,m.want[0],m.want[1],m.want[2]);m.want=null}
}
return{DUR,LAST,CASTLE,LANE,LEN,PADS,V,VK,KIND,DEF,T,TK,PORTAL,FIRE,RAGE,GIFT,STAGE,SOL,ZOMB,at,val,inc,make,act,step,bot,speed,get S(){return S},set S(v){S=v}};
})();
