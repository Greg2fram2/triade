/* Le Siège : affichage, commandes et réseau. L'hôte simule (siege.js) et envoie des instantanés ; tout le monde voit la même carte, seule la barre du bas dépend du rôle. */
(()=>{
const $=id=>document.getElementById(id),cv=$('cv'),ctx=cv.getContext('2d'),clamp=(v,a,b)=>v<a?a:v>b?b:v,fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const {V,VK,KIND:KD,T:TW,TK,PADS,PORTAL,LANE}=SG,ROLE=['Le méchant','Défenseur du haut','Défenseur du bas'],RSHORT=['Méchant','Haut','Bas'];
/* chaque unité du siège réutilise une planche d'animation existante */
const LOOK={gob:['peon','peon_o',1.18],sque:['grunt','grunt_m',1],orc:['grunt','grunt_o',1.1],loup:['cavalry','cavalry_o',1],arc:['archer','archer_o',1],lich:['mage','mage_m',1.05],wyv:['dragon','dragon_o',.95],cata:['catapult','catapult_o',1],ogre:['grunt','ogre',1],drag:['dragon','dragon2_m',1.4],zomb:['zombie','zombie',1],sol:['grunt','grunt_h',.95]};
const SOLK=['grunt_h','gshield_h','gshield2_h'],TALL={ogre:78,loup:58,lich:52,cata:50,wyv:86,drag:112};
let G=null,me=0,n0=1; /* G : partie affichée (celle de SG chez l'hôte, reconstituée chez l'invité) */
S={units:[],fx:[],t:0,sides:[{i:0,lv:0,tech:0},{i:1,lv:0,tech:0}],demo:false,map:{},nodes:[]};
/* ---- images ---- */
let K=null;const BG=document.createElement('canvas');
skinOf=(k,side,t,u)=>u&&u.sk||t;
async function loadArt(){
  const k={s:SKINS.s,side:[{f:'h'},{f:'x'}],want:[],tex:{}},put=(side,f,n,key)=>skinSheet(f,n,side).then(q=>{k.side[side][key]=q}),J=[skinSheet('c','decor',0).then(q=>k.decor=q)];
  for(const n of['herbe','terre','eau'])J.push(new Promise((ok,no)=>{const i=new Image;i.onload=()=>{k.tex[n]=i;ok()};i.onerror=no;i.src=skinUrl('c',n)}));
  J.push(put(0,'h','castle','castle'),put(0,'h','grunt','grunt_h'),put(0,'h','gshield','gshield_h'),put(0,'h','gshield2','gshield2_h'),put(0,'s','tours','tours'),put(0,'s','portail','portail'));
  for(const[f,n]of[['o','peon'],['m','grunt'],['o','grunt'],['o','cavalry'],['o','archer'],['m','mage'],['o','dragon'],['o','catapult'],['m','dragon2']])J.push(put(1,f,n,n+'_'+f));
  J.push(put(1,'s','ogre','ogre'),put(1,'c','zombie','zombie'));await Promise.all(J);
  /* carte : deux chemins qui serpentent, de la terre usée autour de chaque emplacement */
  const M={seed:4711,rivers:[],nodes:[],rocks:[],bushes:[],well:null,trace(m,el){m.strokeStyle='#fff';m.lineJoin=m.lineCap='round';m.lineWidth=40;for(const L of LANE){m.beginPath();for(const p of L)m.lineTo(p[0],p[1]+6);m.stroke()}el(84,292,122,62,1);el(1110,292,92,50,1);for(const p of PADS)el(p[0],p[1]+4,38,20,.95)}};
  S.map=M;skinBg(k,M,BG);const b=BG.getContext('2d'),R=rng(99),near=(x,y,d)=>LANE.some(L=>L.some(p=>hyp(p[0]-x,(p[1]-y)*1.2)<d))||PADS.some(p=>hyp(p[0]-x,p[1]-y)<56)||x<215||x>1010;b.setTransform(2,0,0,2,0,0);
  const D=[];for(let i=0;i<900&&D.length<30;i++){const x=200+R()*820,y=62+R()*370;if(near(x,y,50)||D.some(q=>hyp(q[0]-x,q[1]-y)<46))continue;const c=R();D.push([x,y,c<.32?DEC.tree:c<.55?DEC.pine:c<.8?DEC.bush:DEC.rock,R()<.5,c<.55?.72+R()*.25:c<.8?.55+R()*.2:.55+R()*.25])}
  D.sort((a,c)=>a[1]-c[1]);const l=mkCv(W*2,H*2),g=l.getContext('2d');g.setTransform(2,0,0,2,0,0);for(const[x,y,q,f,z]of D)skinCast(g,k,0,'decor',q,x,y-2,f,z,.8);skinInk(g,W*2,H*2);b.globalAlpha=.4;b.drawImage(l,0,0,W,H);b.globalAlpha=1;for(const[x,y,q,f,z]of D){skinShade(b,x,y-2,18*z,7*z,.4);skinPut(b,k,0,'decor',q,x,y,f,z)}
  K=k;uiKey='';drawSeats();
}
/* ---- son ---- */
let AC=null;const last={};
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}AC?.resume?.()}
function sfx(k){
  if(!AC)return;const now=AC.currentTime;if(last[k]&&now-last[k]<.06)return;last[k]=now;const g=AC.createGain();g.connect(AC.destination);const env=(v,d)=>{g.gain.setValueAtTime(v,now);g.gain.exponentialRampToValueAtTime(.0001,now+d)};
  if(k==='hit'||k==='rock'){const d=k==='hit'?.06:.3,b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type=k==='hit'?'bandpass':'lowpass';f.frequency.value=k==='hit'?2200:500;s.connect(f);f.connect(g);env(k==='hit'?.04:.15,d);s.start(now);return}
  const P={bow:['triangle',700,200,.022,.09],spawn:['square',440,660,.025,.08],up:['triangle',500,1000,.05,.25],win:['triangle',400,800,.06,.6],fire:['sawtooth',260,55,.045,.35],soul:['sine',220,880,.6,.35],coin:['triangle',900,1700,.04,.2],ice:['sine',1500,700,.022,.25],horn:['sawtooth',196,294,.07,.7],bad:['sawtooth',150,70,.08,.8]}[k];if(!P)return;
  const o=AC.createOscillator();o.connect(g);o.type=P[0];o.frequency.setValueAtTime(P[1],now);o.frequency.exponentialRampToValueAtTime(P[2],now+P[4]);env(P[3],P[4]);o.start(now);o.stop(now+P[4]);
}
/* ---- effets ---- */
const glow=(...st)=>{const c=mkCv(64,64),g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);st.forEach(([o,k])=>q.addColorStop(o,k));g.fillStyle=q;g.fillRect(0,0,64,64);return c};
const SOUL=glow([0,'rgba(220,255,235,1)'],[.4,'rgba(80,240,170,.65)'],[1,'rgba(20,140,110,0)']),FIRE=[glow([0,'rgba(255,255,235,1)'],[.35,'rgba(255,236,140,.9)'],[1,'rgba(255,170,40,0)']),glow([0,'rgba(255,225,120,.95)'],[.45,'rgba(255,140,30,.75)'],[1,'rgba(255,70,0,0)']),glow([0,'rgba(255,130,40,.8)'],[.5,'rgba(220,50,10,.5)'],[1,'rgba(150,20,0,0)'])];
const fx=f=>{if(S.fx.length<420)S.fx.push(f)},rd=()=>Math.random()-.5;
let banner=null;const say=(s,col='#f2c14e',d=1.7)=>banner={s,col,t:d,m:d};
function puff(x,y,r,n=8){fx({k:'ring',x,y,r,life:.4,max:.4,col:'#e8d9b0'});for(let i=0;i<n;i++)fx({k:'du',x:x+rd()*r,y:y+rd()*r*.5,vx:rd()*50,vy:-10-Math.random()*20,life:.6,max:.6,r:3+Math.random()*5})}
function play(e){
  const[k,a,b,c,d,f]=e;
  if(k==='a'){fx({k:'ar',x:a,y:b,X:c,Y:d,life:f,max:f});sfx('bow')}
  else if(k==='r'){fx({k:'ro',x:a,y:b,X:c,Y:d,life:f,max:f})}
  else if(k==='i'){fx({k:'ice',x:a,y:b,r:c,life:.55,max:.55});sfx('ice')}
  else if(k==='f'){for(let i=0;i<13;i++)fx({k:'me',x:a+rd()*96,y:b+rd()*58,d:i*.085,life:.5+i*.085,max:.5+i*.085});sfx('fire')}
  else if(k==='d'){const kk=KD[c],L=LOOK[kk],big=TALL[kk]||0;fx({k:'corpse',x:a,y:b,kk,face:d,lv:f,sk:kk==='sol'?SOLK[Math.max(0,f-1)]:L[1],life:kk==='gob'?4:7,max:kk==='gob'?4:7});if(big>70)puff(a,b,30,10)}
  else if(k==='g'){if(d===me)fx({k:'t',x:a,y:b,s:'+'+c,col:'#ffe08a',sz:15,life:.8,max:.8})}
  else if(k==='z'){fx({k:'soul',x:a,y:b,x0:c,y0:d-26,life:.9,max:.9});sfx('soul')}
  else if(k==='k'){const p=PADS[a];for(let i=0;i<5;i++)fx({k:'du',x:p[0]+rd()*30,y:p[1]-30+rd()*30,vx:rd()*20,vy:-22,life:1.3,max:1.3,r:6,c:'rgba(60,54,48,'})}
  else if(k==='b'){puff(PADS[a][0],PADS[a][1]+8,30,9);sfx('up')}
  else if(k==='x'){puff(PADS[a][0],PADS[a][1],34,12);sfx('rock')}
  else if(k==='w'){if(me)say((a?'Horde en bas':'Horde en haut')+' : '+b,a+1===me?'#ff9a7a':'#d9c49a');sfx('horn')}
  else if(k==='p'){say(a===2?'Le portail grandit !':'Le portail se déchaîne !','#ff9a5a',2.4);puff(1110,300,70,16);sfx('bad')}
  else if(k==='rage'){say('Frénésie !','#ff7a5c');sfx('bad')}
  else if(k==='h'){fx({k:'t',x:120+rd()*50,y:200+rd()*30,s:'-'+c,col:'#ff8c7a',sz:c>30?24:16,life:.8,max:.8});hitT=.15;sfx('rock')}
  else if(k==='gift'){if(3-a===me||a===me)say(a===me?'Tu donnes '+b+' or':(nameOf(a)+' te donne '+b+' or'));sfx('coin')}
  else if(k==='fl'){for(let i=0;i<12;i++)fx({k:'me2',x:a,y:b,X:c+rd()*20,Y:d+rd()*12,d:i*.025,life:.4+i*.025,max:.4+i*.025});sfx('fire')}
  else if(k==='s')sfx(a);
  else if(k==='end')sfx((SG.S&&net.role!=='guest'?SG.S.win:G.win)===(me?1:0)?'win':'bad');
}
let hitT=0;
/* ---- rendu ---- */
const HURT=new Map(),GORE={sang:['#8e0d0d','#b51a14','#5f0808'],os:['#e2d7b4','#b9ab84','#8b7f60'],bois:['#b98a52','#7d5630','#d9b27a']},BONE={sque:1,lich:1,drag:1};
function drawHurt(u){
  let h=HURT.get(u.id);if(!h)HURT.set(u.id,h={hp:u.hp,t:-9,b:[],bar:0});h.f=frameN;const fly=u.type==='dragon'?FLY:0,big=u.type==='cavalry'||u.type==='catapult'||fly||u.kk==='ogre',cy=u.y-(fly?fly+4:big?24:15),col=GORE[u.kk==='cata'?'bois':BONE[u.kk]?'os':'sang'];
  if(u.hp<h.hp-.5&&S.t-h.t>.12){const q=big?13:7;h.t=S.t;h.b=[];for(let i=0;i<2;i++)h.b.push([rd()*q,rd()*q*1.3,.8+Math.random()*(big?1:.6),i]);if(S.fx.length<260)for(let i=0;i<3;i++)fx({k:'bl',x:u.x,y:cy,g:u.y+4+Math.random()*7,vx:rd()*80,vy:-30-Math.random()*60,r:.5+Math.random()*.7,col:col[i%3],life:1,max:1})}
  h.hp=u.hp;const a=1-(S.t-h.t)/.4;if(a>0&&a<=1){ctx.globalAlpha=Math.min(.9,a*1.5);for(const[x,y,r,c]of h.b){ctx.fillStyle=col[c];ctx.beginPath();ctx.ellipse(u.x+x,cy+y,r*2.6,r*.75,-.7,0,7);ctx.fill()}ctx.globalAlpha=1}
}
function bar(x,y,w,r,col){ctx.fillStyle='rgba(27,19,11,.62)';ctx.fillRect(x-w/2-.5,y-.5,w+1,2.9);ctx.fillStyle=col;ctx.fillRect(x-w/2,y,w*clamp(r,0,1),1.9)}
let frameN=0,shStatic='';
function shadows(){
  skinPoses();let g=SHS.getContext('2d');const key=G.tow.map(t=>t?t.k+t.lv:'').join()+G.port;
  if(key!==shStatic){shStatic=key;g.clearRect(0,0,W,H);skinCast(g,K,0,'castle',3,158,323,false,1,.62);skinCast(g,K,0,'portail',G.port-1,1112,306,false,1,.5);G.tow.forEach((t,i)=>{if(t)skinCast(g,K,0,'tours',(t.lv-1)*4+TK.indexOf(t.k),PADS[i][0],PADS[i][1]+12,false,1,.75)});skinInk(g,SHS.width,SHS.height)}
  g=shx;g.clearRect(0,0,W,H);for(const u of S.units){const d=u.type==='dragon';skinCast(g,K,u.side,u.sk,skinFrame(u.type,u),u.x+(d?26:0),u.y+(d?10:7),(POSE.get(u.id)||u).face<0,(d?.8:1)*u.z,d?.8:1)}
  skinInk(g,SHC.width,SHC.height);g.drawImage(SHS,0,0,W,H);ctx.globalAlpha=.34;ctx.drawImage(SHC,0,0,W,H);ctx.globalAlpha=1;
}
const topOf=u=>(TALL[u.kk]||42)*(u.kk==='gob'?.95:1);
function render(){
  if(!K){ctx.fillStyle='#2f3a1c';ctx.fillRect(0,0,W,H);ctx.fillStyle='#f3e7cf';ctx.font='700 26px Cinzel,serif';ctx.textAlign='center';ctx.fillText('Chargement...',W/2,H/2);return}
  frameN++;ctx.drawImage(BG,0,0,W,H);if(!G)return;
  /* emplacements */
  PADS.forEach((p,i)=>{if(!G.tow[i]){const mine=me&&(p[2]===me-1||p[2]===2);ctx.globalAlpha=mine||!me?1:.6;skinPut(ctx,K,0,'portail',3,p[0],p[1]+17,false);ctx.globalAlpha=1;
    if(mine&&(arm&&TW[arm]||sel===i)&&playing()){const q=.5+.5*Math.sin(performance.now()/180);ctx.strokeStyle=`rgba(255,214,110,${sel===i?1:.45+.4*q})`;ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(p[0],p[1]+1,31,16,0,0,7);ctx.stroke()}}});
  shadows();
  for(const f of S.fx)if(f.k==='corpse'){const el=f.max-f.life,L=LOOK[f.kk],fly=L[0]==='dragon',q=fly?Math.min(1,el*2.2):1,side=f.kk==='sol'?0:1;ctx.globalAlpha=Math.min(1,f.life/2);if(f.kk==='gob'){const D=K.side[1].grunt_o;skinShade(ctx,f.x,f.y+7,12,4,.12);ctx.drawImage(D.dead,D.at[17],0,D.m[17][2],D.m[17][3],f.x-15,f.y-6,30,30*D.m[17][3]/D.m[17][2])}else{skinShade(ctx,f.x,f.y+7,16*L[2],5,.12);skinPut(ctx,K,side,f.sk,12+Math.min(5,Math.floor(el*8)),f.x,f.y+8-(fly?(1-q*q)*FLY:0),f.face<0,L[2],0,1,true)}ctx.globalAlpha=1}
  /* tout ce qui tient debout, d'arrière en avant */
  const sh=hitT>0?rd()*3:0,Z=[{y:300,f(){skinShade(ctx,84,302,92,40,.42);skinPut(ctx,K,0,'castle',3,158+sh,337,false)}},{y:240,f(){skinShade(ctx,1112,302,76,24,.4);skinPut(ctx,K,0,'portail',G.port-1,1112,322,false);const p=.5+.5*Math.sin(S.t*3);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.16+.12*p+(G.rage>0?.3:0);ctx.drawImage(FIRE[1],1112-52,212,104,104);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}];
  G.tow.forEach((t,i)=>{if(t)Z.push({y:PADS[i][1]+10,f(){const p=PADS[i],n=(t.lv-1)*4+TK.indexOf(t.k);skinShade(ctx,p[0],p[1]+7,25,10,.36);const hide=S.units.some(u=>Math.abs(u.x-p[0])<26&&u.y<p[1]&&u.y>p[1]-52);ctx.globalAlpha=t.jam>0?.8:hide?.72:1;skinPut(ctx,K,0,'tours',n,p[0],p[1]+17,false);ctx.globalAlpha=1;
    if(t.jam>0){for(let k=0;k<3;k++){const a=S.t*6+k*2.1;ctx.fillStyle='#ffe27a';ctx.beginPath();ctx.arc(p[0]+Math.cos(a)*16,p[1]-58+Math.sin(a)*5,2.4,0,7);ctx.fill()}}
    if(p[2]===2||sel===i){ctx.font='800 11px "Alegreya Sans",sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';const s=nameOf(t.own);ctx.strokeText(s,p[0],p[1]+30);ctx.fillStyle='#f3e7cf';ctx.fillText(s,p[0],p[1]+30)}}})});
  for(const u of S.units)Z.push({y:u.y+(u.type==='dragon'?1000:0),f(){skinUnit(ctx,K,u,u.z);if(u.slow){ctx.globalAlpha=.75;ctx.fillStyle='#bfeaff';for(let k=0;k<3;k++){const a=k*2.1+u.id;ctx.beginPath();ctx.arc(u.x+Math.cos(a)*9*u.z,u.y+3+Math.sin(a)*3,2,0,7);ctx.fill()}ctx.globalAlpha=1}
    if(G.rage>0&&u.side){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.22;const y=u.y-(u.type==='dragon'?FLY:0);ctx.drawImage(FIRE[2],u.x-22*u.z,y-40*u.z,44*u.z,52*u.z);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}drawHurt(u)}});
  Z.sort((a,b)=>a.y-b.y);for(const z of Z)z.f();
  /* la horde qui se prépare, visible de tous */
  G.stage.forEach((k,i)=>{const L=LOOK[k],x=1034+(i%6)*27+(Math.floor(i/6)%2)*9,y=350+Math.floor(i/6)*30,fly=L[0]==='dragon';skinShade(ctx,x,y+4,9,4,.25);skinPut(ctx,K,1,L[1],fly?Math.floor(S.t*8+i)%6:6,x,y+8-(fly?14:0),true,L[2]*(k==='ogre'||k==='drag'?.6:.8))});
  for(const u of S.units){const h=HURT.get(u.id);if(!h)continue;const r=u.hp/u.max,big=TALL[u.kk]>60;h.bar+=((r<(big?.98:.6)?1:0)-h.bar)*.12;if(h.bar>.04){ctx.globalAlpha=h.bar;bar(u.x,u.y-topOf(u)*(u.kk==='sol'?1:1),big?34:14,r,r>.3?'#d3b472':'#bf5a45');ctx.globalAlpha=1}}
  if(frameN%120===0)for(const[k,h]of HURT)if(h.f<frameN-200)HURT.delete(k);
  drawFx();overlay();
}
function drawFx(){
  for(const f of S.fx){const a=f.life/f.max,q=1-a;
    if(f.k==='ar'){const x=f.x+(f.X-f.x)*q,y=f.y+(f.Y-f.y)*q-Math.sin(q*Math.PI)*8;ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(f.Y-f.y,f.X-f.x));ctx.strokeStyle='#2a1c10';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(5,0);ctx.stroke();ctx.strokeStyle='#e2c48c';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle='#eef2f5';ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(3,-2.4);ctx.lineTo(3,2.4);ctx.fill();ctx.restore()}
    else if(f.k==='ro'){const x=f.x+(f.X-f.x)*q,y=f.y+(f.Y-f.y)*q-Math.sin(q*Math.PI)*70;ctx.fillStyle='#6f6a60';ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();ctx.fillStyle='#b9b3a6';ctx.beginPath();ctx.arc(x-2,y-2.2,3.4,0,7);ctx.fill();if(f.life<.03&&!f.b){f.b=1;puff(f.X,f.Y,42);sfx('rock')}}
    else if(f.k==='ice'){const r=f.r*(1-(1-q)**3);ctx.globalAlpha=a*.55;ctx.strokeStyle='#c9f1ff';ctx.lineWidth=5*a+1;ctx.beginPath();ctx.ellipse(f.x,f.y,r,r*.8,0,0,7);ctx.stroke();ctx.globalAlpha=a*.14;ctx.fillStyle='#9fdcff';ctx.fill();ctx.globalAlpha=1}
    else if(f.k==='me'){const t=f.max-f.life-f.d;if(t<0)continue;const g=t/.3;ctx.globalCompositeOperation='lighter';if(g<1){const x=f.x+(1-g)*70,y=f.y-(1-g)*190;ctx.drawImage(FIRE[1],x-12,y-12,24,24);ctx.drawImage(FIRE[0],x-6,y-6,12,12)}else{if(!f.b){f.b=1;puff(f.x,f.y,20,3);sfx('rock')}const s=26*(1-(t-.3)/.2);if(s>0)ctx.drawImage(FIRE[1],f.x-s,f.y-s*1.3,s*2,s*2)}ctx.globalCompositeOperation='source-over'}
    else if(f.k==='me2'){const t=(f.max-f.life-f.d)/.4;if(t<0||t>1)continue;ctx.globalCompositeOperation='lighter';const s=5+15*t;ctx.globalAlpha=1-t*.7;ctx.drawImage(FIRE[t<.4?0:1],f.x+(f.X-f.x)*t-s,f.y+(f.Y-f.y)*t-s,s*2,s*2);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    else if(f.k==='bl'){const t=f.max-f.life,g=330,y=f.y+f.vy*t+g*t*t/2,E=(-f.vy+Math.sqrt(f.vy*f.vy+2*g*Math.max(0,f.g-f.y)))/g,dn=t>E;ctx.globalAlpha=Math.min(1,f.life*2.2)*(dn?.7:1);ctx.fillStyle=f.col;ctx.beginPath();if(dn)ctx.ellipse(f.x+f.vx*E,f.g,f.r*1.7,f.r*.65,0,0,7);else ctx.arc(f.x+f.vx*t,y,f.r,0,7);ctx.fill();ctx.globalAlpha=1}
    else if(f.k==='du'){skinDust(ctx,f);ctx.globalAlpha=1}
    else if(f.k==='ring'){ctx.globalAlpha=a;ctx.strokeStyle=f.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(f.x,f.y,f.r*(1.2-a*.5),f.r*(1.2-a*.5)*.6,0,0,7);ctx.stroke();ctx.globalAlpha=1}
    else if(f.k==='soul'){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.drawImage(SOUL,f.x-16,f.y-50,32,64);ctx.strokeStyle='#7df0b8';ctx.lineWidth=3*a+1;ctx.beginPath();ctx.moveTo(f.x0,f.y0);ctx.quadraticCurveTo((f.x0+f.x)/2,Math.min(f.y0,f.y)-34,f.x,f.y-4);ctx.stroke();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    else if(f.k==='t'){ctx.globalAlpha=Math.min(1,a*2);text(f.s,f.x,f.y-q*22,f.sz,f.col);ctx.globalAlpha=1}}
}
function text(s,x,y,sz,col,font='"Alegreya Sans",sans-serif',w=800){ctx.font=`${w} ${sz}px ${font}`;ctx.textAlign='center';ctx.lineWidth=Math.max(3,sz/9);ctx.lineJoin='round';ctx.strokeStyle='rgba(0,0,0,.65)';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)}
function overlay(){
  const ring=(x,y,r,c)=>{ctx.strokeStyle=c;ctx.lineWidth=2;ctx.setLineDash([7,6]);ctx.beginPath();ctx.ellipse(x,y,r,r/1.15,0,0,7);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=.1;ctx.fillStyle=c;ctx.fill();ctx.globalAlpha=1};
  if(sel>=0&&me){const p=PADS[sel],t=G.tow[sel],k=t?t.k:hov;if(k&&k!=='cas')ring(p[0],p[1],TW[k].r[t?t.lv-1:0],'#ffe9b8')}
  if(arm==='pow'&&mouse){ctx.strokeStyle='#ff9a5a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(mouse[0],mouse[1],SG.FIRE.r,SG.FIRE.r/1.3,0,0,7);ctx.stroke();ctx.globalAlpha=.18;ctx.fillStyle='#ff6a20';ctx.fill();ctx.globalAlpha=1}
  if(!playing()&&!G.over&&G.count>0){text(String(Math.ceil(G.count)),W/2,285,110,'#f2c14e','Cinzel,serif',900);if(me!=null&&me>0){const y=me===1?70:452;text('Ton chemin',600,y,30,'#ffe9b8','Cinzel,serif',900)}else if(me===0)text('Ta horde part de là',930,452,26,'#ffb09a','Cinzel,serif',900)}
  if(banner){ctx.globalAlpha=Math.min(1,banner.t*2.5);text(banner.s,W/2,70,34,banner.col,'Cinzel,serif',900);ctx.globalAlpha=1}
}
/* ---- barre du bas ---- */
let arm=null,sel=-1,hov=null,mouse=null,uiKey='',btns=[];
const playing=()=>!!G&&!G.over&&!paused&&!(G.count>0)&&started,own=(i)=>me&&(PADS[i][2]===me-1||PADS[i][2]===2);
function pic(c,side,key,n){const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth||48,h=c.clientHeight||44;c.width=w*d;c.height=h*d;if(!K)return;const q=K.side[side][key],f=q.m[n],k=Math.min(w*d/f[2],h*d/f[3]),g=c.getContext('2d');g.drawImage(q.img,f[0],f[1],f[2],f[3],(w*d-f[2]*k)/2,h*d-f[3]*k,f[2]*k,f[3]*k)}
const el=(h,cls,html,f)=>{const b=document.createElement(h);b.className=cls;b.innerHTML=html;if(f)b.onclick=f;return b};
function buildUi(){
  const L=$('lcol'),M=$('mid'),R=$('rcol');L.replaceChildren();M.replaceChildren();R.replaceChildren();btns=[];if(!G)return;
  const gold=el('div','gold','<i class="coin"></i><span></span><small></small>');L.append(gold);btns.push(()=>{gold.children[1].textContent=Math.floor(G.gold[me]);gold.children[2].textContent='+'+(me?(2.6+G.t*.004):G.inc||0).toFixed(1)+'/s'});
  const cool=(b,max)=>{const i=el('i','cd','');b.append(i);return()=>{const r=G.cool[me]/max;i.style.width=r>0?(1-r)*100+'%':'0';b.disabled=!playing()||r>0}};
  if(me===0){
    const P=PORTAL[G.port+1],pb=el('button','b',P?`Agrandir le portail <span class="c">${P.g}</span><small>${G.port===1?'chasseur, liche, vol, catapulte':'ogre et dragon'}</small>`:'Portail au maximum',()=>act('port'));L.append(pb);btns.push(()=>pb.disabled=!playing()||!P||G.gold[0]<P.g);
    const rb=el('button','b','🔥 Frénésie<small>vite, et soigne</small>',()=>act('pow'));L.append(rb);btns.push(cool(rb,SG.RAGE.cd));
    M.className='v';VK.forEach((k,i)=>{const D=V[k],lock=D.t>G.port,b=el('button','b'+(lock?' lock':''),`<canvas></canvas><b>${D.name}</b><span class="c">${lock?'🔒 '+D.t:D.g}</span>`,()=>act('u',k));b.title=(D.fly?'Vole : les rochers et les soldats ne le touchent pas. ':'')+(D.jam?'Met les tours en panne. ':'')+(D.raise?'Relève les morts. ':'')+(D.splash?'Écrase les soldats en zone. ':'');M.append(b);const L=LOOK[k];pic(b.firstChild,1,L[1],L[0]==='dragon'?0:6);btns.push(()=>b.disabled=!playing()||lock||G.gold[0]<D.g||G.stage.length>=SG.STAGE)});
    const st=el('div','','');st.id='strip';st.title='Touche pour retirer le dernier';st.onclick=()=>act('x');R.append(st);let sk='-';btns.push(()=>{const k=G.stage.join();if(k===sk)return;sk=k;st.replaceChildren();if(!k)st.append(el('span','','Compose ta horde'));for(const u of G.stage){const c=document.createElement('canvas');st.append(c);pic(c,1,LOOK[u][1],LOOK[u][0]==='dragon'?0:6)}});
    for(const l of[0,1]){const b=el('button','b act red',(l?'▼ En bas':'▲ En haut')+'<small>lâcher la horde</small>',()=>act('go',l));R.append(b);btns.push(()=>b.disabled=!playing()||!G.stage.length)}
  }else{
    const gb=el('button','b',`Donner ${SG.GIFT} or<small>à ${esc(nameOf(3-me))}</small>`,()=>act('gift'));L.append(gb);btns.push(()=>gb.disabled=!playing()||G.gold[me]<10);
    const t=sel>=0?G.tow[sel]:null;
    if(t){M.className='t';const D=TW[t.k],up=t.lv<3?D.g[t.lv]:0,c=el('div','info','<canvas></canvas>');M.append(c);pic(c.firstChild,0,'tours',(t.lv-1)*4+TK.indexOf(t.k));const mine=t.own===me;
      const u=el('button','b',up?`<b>Améliorer</b><small>${D.name} niveau ${t.lv+1}</small><span class="c">${up}</span>`:`<b>${D.name}</b><small>niveau maximum</small>`,()=>act('l',sel));M.append(u);btns.push(()=>u.disabled=!playing()||!mine||!up||G.gold[me]<up);
      const s=el('button','b',`<b>Vendre</b><span class="c">+${Math.round(SG.val(t.k,t.lv)*.6)}</span>`,()=>{act('s',sel);sel=-1;uiKey=''});M.append(s);btns.push(()=>s.disabled=!playing()||!mine);M.append(el('button','b','✕',()=>{sel=-1;uiKey=''}))}
    else{M.className='d';const H={fle:'touche tout',roc:'zone, au sol',gel:'ralentit',cas:'3 soldats bloquent'};TK.forEach((k,i)=>{const D=TW[k],b=el('button','b'+(arm===k?' on':''),`<canvas></canvas><b>${D.name}</b><small>${H[k]}</small><span class="c">${D.g[0]}</span>`,()=>{if(sel>=0&&!G.tow[sel]){if(act('b',sel,k)){sel=-1}}else arm=arm===k?null:k;uiKey=''});b.onpointerenter=()=>hov=k;b.onpointerleave=()=>hov=null;M.append(b);pic(b.firstChild,0,'tours',i);btns.push(()=>b.disabled=!playing()||G.gold[me]<D.g[0])})}
    const f=el('button','b act red'+(arm==='pow'?' on':''),'☄️ Pluie de feu<small>'+(arm==='pow'?'touche la carte':'où tu veux')+'</small>',()=>{arm=arm==='pow'?null:'pow';sel=-1;uiKey=''});R.append(f);btns.push(cool(f,SG.FIRE.cd));const tip=el('div','muted','');tip.style.cssText='font-size:13px;text-align:center;align-self:center';R.append(tip);btns.push(()=>tip.textContent=sel>=0&&!t?'Choisis une tour':arm&&TW[arm]?'Touche un emplacement':'');
  }
}
function hud(){
  if(!G)return;const key=[me,G.port,sel,sel>=0&&G.tow[sel]?G.tow[sel].k+G.tow[sel].lv:'',arm,!!K,PH.key,names.join()].join('|');if(key!==uiKey){uiKey=key;buildUi()}
  for(const f of btns)f();const r=G.hp/SG.CASTLE;$('hpBar').style.width=r*100+'%';$('hpTxt').textContent=Math.ceil(G.hp);const left=Math.max(0,SG.DUR-G.t),c=$('clock');c.textContent=fmt(Math.ceil(left));c.classList.toggle('last',left<=SG.LAST);
  if(left<=SG.LAST&&!lastSaid&&started){lastSaid=true;say('Assaut final !','#ff7a5c',3);sfx('horn')}
  const w=names.map((n,i)=>`<span class="${i===me?'me':''}"><i>${RSHORT[i]} : </i><b>${esc(n)}</b></span>`).join('')+'<button class="go sm" id="pb">Pause</button>';if(w!==whoKey){whoKey=w;$('who').innerHTML=w;$('pb').onclick=pause}
}
let whoKey='',lastSaid=false;
function act(a,v,w){if(!playing())return false;if(net.role==='guest'){send(net.conn,{k:'c',a,v,w});if(a==='b'||a==='u')sfx('spawn');return true}const ok=SG.act(me,a,v,w);if(ok&&(a==='u'))sfx('spawn');return ok}
cv.onpointermove=e=>{mouse=[e.offsetX/cv.clientWidth*W,e.offsetY/cv.clientHeight*H]};cv.onpointerleave=()=>mouse=null;
cv.onclick=e=>{if(!playing()||!me)return;const x=e.offsetX/cv.clientWidth*W,y=e.offsetY/cv.clientHeight*H;
  if(arm==='pow'){if(act('pow',x,y))arm=null;uiKey='';return}
  let b=52,i=-1;PADS.forEach((p,k)=>{const h=G.tow[k]?32:0,d=Math.min(hyp(p[0]-x,p[1]-y),h?hyp(p[0]-x,p[1]-h-y):1e9);if(d<b&&(own(k)||G.tow[k])){b=d;i=k}});
  if(i<0){sel=-1;arm=null}else if(arm&&!G.tow[i]){act('b',i,arm);if(!e.shiftKey)arm=null;sel=-1}else sel=sel===i?-1:i;uiKey=''};
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;const d=/^(Digit|Numpad)(\d)$/.exec(e.code),k=e.key;
  if(k==='Escape'||k==='p'){if(arm||sel>=0){arm=null;sel=-1;uiKey=''}else pause()}
  else if(me===0){if(d)act('u',VK[(+d[2]+9)%10]);else if(k==='ArrowUp'||k==='ArrowDown'){act('go',k==='ArrowUp'?0:1);e.preventDefault()}else if(k===' '){act('pow');e.preventDefault()}else if(k==='Backspace')act('x')}
  else if(d&&+d[2]>=1&&+d[2]<=4&&$('mid').children[+d[2]-1]&&$('mid').className==='d')$('mid').children[+d[2]-1].click();else if(k===' '){arm=arm==='pow'?null:'pow';uiKey='';e.preventDefault()}});
/* ---- réseau : un hôte, jusqu'à deux invités ---- */
const PRE='triade-siege-',VERSION=1,SNAP=.066,DELAY=.14,TIMEOUT=7000;
const PEER_OPTS=window.PEER_OPTS||{config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}],sdpSemantics:'unified-plan'}};
const net={role:null,peer:null,conn:null,code:'',me:'',token:'',last:0,left:'',joined:false,retry:0,msg:'',snaps:[],rt:0,acc:0};
/* places : {name,token,conn,last,host} ou null = ordi */
let seats=[null,null,null],names=['Ordi','Ordi','Ordi'],started=false,paused=false,pauseBy='',results=[],card='';
const nameOf=i=>names[i],cleanName=(n,d)=>(typeof n==='string'?n.trim().slice(0,14):'')||d,now=()=>performance.now();
const send=(c,m)=>{if(c&&c.open)try{c.send(m)}catch(e){console.warn(e)}},live=s=>!!s&&(s.host||s.conn&&s.conn.open&&now()-s.last<TIMEOUT);
const guests=()=>seats.filter(s=>s&&!s.host);
function myName(d){const n=cleanName($('name').value,'');try{localStorage.triadeName=n}catch(e){}return n||d}
function newPeer(id){if(typeof Peer==='undefined'){net.msg='Le module réseau ne s\'est pas chargé. Recharge la page.';return null}const p=id?new Peer(id,PEER_OPTS):new Peer(PEER_OPTS);net.peer=p;p.on('disconnected',()=>setTimeout(()=>{if(net.peer===p&&!p.destroyed&&p.disconnected)p.reconnect()},1000));return p}
function sync(){names=seats.map(s=>s?s.name+(live(s)?'':' (ordi)'):'Ordi');me=seats.findIndex(s=>s&&s.host);for(const s of guests())send(s.conn,{k:'room',names,you:seats.indexOf(s),started,results,code:net.code});drawSeats()}
function host(){net.role='host';net.left='';net.me=myName('Hôte');seats=[{name:net.me,host:true},null,null];started=false;results=[];openRoom();sync()}
function openRoom(){
  const L='ABCDEFGHJKLMNPQRSTUVWXYZ';net.code=Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>L[b%L.length]).join('');net.msg='Ouverture du salon...';const p=newPeer(PRE+net.code);if(!p)return;
  p.on('open',()=>{net.msg='Envoie le lien à tes adversaires, puis choisis ta place.'});
  p.on('error',e=>{if(net.peer!==p)return;const any=guests().length;if(e.type==='unavailable-id'&&!any){p.destroy();openRoom();return}if(!any)net.msg='Problème de réseau ('+e.type+'). Tu peux quand même jouer contre l\'ordi.';if(p.destroyed&&!any&&!started)setTimeout(()=>{if(net.peer===p)openRoom()},4000)});
  p.on('connection',c=>{
    c.on('data',m=>{if(!m||typeof m!=='object'||net.role!=='host')return;let s=seats.find(s=>s&&s.conn===c);
      if(m.k==='hello'){
        if(m.v!==VERSION||typeof m.token!=='string'){send(c,{k:'full',m:'Rechargez tous la page : vous n\'avez pas la même version du jeu.'});return}
        s=seats.find(s=>s&&!s.host&&s.token===m.token);
        if(!s){let i=seats.indexOf(null);if(i<0)i=seats.findIndex(s=>s&&!live(s));if(i<0){send(c,{k:'full',m:'Ce salon a déjà ses trois joueurs.'});return}s=seats[i]={token:m.token}}
        const old=s.conn;s.conn=c;if(old&&old!==c)old.close();s.name=cleanName(m.name,'Invité');s.last=now();s.was=true;sync();return}
      if(!s)return;s.last=now();const i=seats.indexOf(s);
      if(m.k==='c'){if(started&&!paused)SG.act(i,m.a,m.v,m.w)}
      else if(m.k==='seat'&&!started&&[0,1,2].includes(m.i)&&!seats[m.i]){seats[m.i]=s;seats[i]=null;sync()}
      else if(m.k==='p')setPause(!!m.on,s.name);
      else if(m.k==='bye'){seats[i]=null;sync()}});
    c.on('close',()=>{const s=seats.find(s=>s&&s.conn===c);if(s){s.last=-1e9}})});
}
function start(rot){
  if(net.role!=='host')return;if(rot)seats=[seats[1],seats[2],seats[0]];seats=seats.map(s=>s&&!s.host&&!live(s)?null:s);
  SG.make(++n0);started=true;paused=false;reset();sync();
}
function reset(){S.fx=[];S.units=[];HURT.clear();POSE.clear();sel=-1;arm=null;uiKey='';lastSaid=false;banner=null;net.snaps=[];shStatic=''}
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;let out=[];
function snapshot(){const s=SG.S;const m={k:'s',n:s.n,t:r2(s.t),c:r2(s.count),p:paused?pauseBy||'?':0,o:s.over?s.win:-1,hp:Math.ceil(s.hp),g:s.gold.map(Math.floor),cl:s.cool.map(r1),pt:s.port,rg:r1(s.rage),ic:r1(SG.inc(0)),st:s.stage.map(k=>VK.indexOf(k)),
  u:s.units.map(u=>[u.id,KD.indexOf(u.k),r1(u.x),r1(u.y),Math.ceil(u.hp),Math.ceil(u.max),u.face,r2(Math.max(0,u.atk)),r2(Math.max(0,u.cd)),(u.slow<1?1:0)|(u.stun>0?2:0)|(u.block?4:0),u.lv||0]),w:s.tow.map(t=>t?[TK.indexOf(t.k),t.lv,t.own,r1(t.jam)]:0),e:out.slice(-140)};out=[];return m}
function join(code){code=(code||'').toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4){$('code').focus();return}net.role='guest';net.code=code;net.left='';net.joined=false;net.me=myName('Invité');net.msg='Recherche du salon '+code+'...';try{net.token=sessionStorage.triadeToken||(sessionStorage.triadeToken=crypto.getRandomValues(new Uint32Array(2)).join('-'))}catch(e){net.token=net.token||String(Math.random())}dial()}
const gLive=()=>!!(net.conn&&net.conn.open&&now()-net.last<TIMEOUT);
function dial(){if(net.role!=='guest'||net.left)return;net.retry=now()+12000;let p=net.peer;
  if(!p||p.destroyed){p=newPeer();if(!p)return;p.on('error',e=>{if(net.peer!==p)return;net.msg=e.type==='peer-unavailable'?'Salon '+net.code+' introuvable pour l\'instant. Vérifie le code. Je réessaie...':'Problème de réseau ('+e.type+'). Je réessaie...';net.retry=Math.min(net.retry,now()+2500)});p.on('open',()=>{if(net.peer===p&&!gLive())link(p)});return}
  if(p.disconnected){p.reconnect();return}if(p.open)link(p)}
function link(p){const old=net.conn,c=p.connect(PRE+net.code,{reliable:true,serialization:'json'});if(!c)return;net.conn=c;if(old)old.close();
  c.on('open',()=>{if(net.conn!==c)return;net.last=now();c.send({k:'hello',v:VERSION,token:net.token,name:net.me})});
  c.on('data',m=>{if(net.conn!==c||net.role!=='guest'||!m)return;net.last=now();
    if(m.k==='room'){net.joined=true;names=m.names;if(me!==m.you)uiKey='';me=m.you;started=m.started;results=m.results;drawSeats()}
    else if(m.k==='full')net.left=m.m;else if(m.k==='bye')net.left='L\'hôte a fermé le salon.';else if(m.k==='s')onSnap(m)});
  c.on('close',()=>{if(net.conn===c){net.last=-1e9;net.retry=Math.min(net.retry,now()+1500)}})}
function onSnap(m){
  if(!G||G.n!==m.n||net.fresh){reset();net.fresh=false;net.rt=m.t;G={n:m.n,tow:[]}}
  Object.assign(G,{t:m.t,count:m.c,over:m.o>=0,win:m.o,hp:m.hp,gold:m.g,cool:m.cl,port:m.pt,rage:m.rg,inc:m.ic,stage:m.st.map(i=>VK[i]),tow:m.w.map(w=>w?{k:TK[w[0]],lv:w[1],own:w[2],jam:w[3]}:null)});paused=!!m.p;pauseBy=m.p||'';net.snaps.push(m);if(net.snaps.length>40)net.snaps.shift()}
function view(u){const k=KD[u.i],L=LOOK[k];return Object.assign(u,{kk:k,side:k==='sol'?0:1,type:L[0],sk:k==='sol'?SOLK[Math.max(0,(u.lv||1)-1)]:L[1],z:L[2],working:L[0]==='peon'&&u.atk>0,carry:0,run:k==='loup'&&!u.block?99:0,shield:false,hitT:0,moving:true,walk:0})}
function guestStep(dt){
  const Q=net.snaps;if(!Q.length)return;const L=Q[Q.length-1],run=!paused&&!G.over&&!(G.count>0),target=run?L.t-DELAY:L.t;if(run)net.rt+=dt;const err=target-net.rt;net.rt+=Math.abs(err)>.7?err:err*Math.min(1,dt*(run?3:12));net.rt=Math.min(net.rt,L.t);S.t=Math.max(0,net.rt);
  for(const s of Q)if(s.t<=net.rt+.001&&s.e.length){for(const e of s.e)play(e);s.e=[]}
  while(Q.length>2&&Q[1].t<=net.rt)Q.shift();const a=Q[0],b=Q[1]&&Q[0].t<=net.rt?Q[1]:a,k=b.t>a.t?clamp((net.rt-a.t)/(b.t-a.t),0,1):1,el=Math.max(0,net.rt-a.t),mix=(x,y)=>x+(y-x)*k,B=new Map(b.u.map(u=>[u[0],u]));
  S.units=[];for(const u of a.u){const v=B.get(u[0]);if(v)S.units.push(view({id:u[0],i:u[1],x:mix(u[2],v[2]),y:mix(u[3],v[3]),hp:v[4],max:v[5],face:v[6],atk:u[7]-el,cd:u[8]-el,slow:v[9]&1,stun:v[9]&2?.3:0,block:v[9]&4,lv:v[10]}))}
}
function hostView(){const s=SG.S;G=s;G.inc=SG.inc(0);S.t=s.t;S.units=s.units.filter(u=>!u.dead).map(u=>view({id:u.id,i:KD.indexOf(u.k),x:u.x,y:u.y,hp:u.hp,max:u.max,face:u.face,atk:u.atk,cd:Math.max(0,u.cd),slow:u.slow<1,stun:u.stun,block:u.block,lv:u.lv}))}
let ended=0;
function advance(){
  const t=now();let dt=Math.min((t-lastSim)/1000,1);lastSim=t;if(net.role!=='host'||!started)return;const nd=dt;
  if(!paused)while(dt>1e-6&&!SG.S.over){const h=Math.min(dt,1/40);SG.step(h);for(const i of[0,1,2])if(!live(seats[i]))SG.bot(i,h);dt-=h}
  if(SG.S.ev.length){for(const e of SG.S.ev)play(e);out.push(...SG.S.ev);SG.S.ev=[]}
  if(SG.S.over&&ended!==SG.S.n){ended=SG.S.n;results.push({v:nameOf(0),w:SG.S.win===0,t:SG.S.t,hp:Math.ceil(SG.S.hp)});results=results.slice(-6);sync()}
  net.acc+=nd;if(net.acc>=(SG.S.over||paused?.25:SNAP)){net.acc=0;const g=guests();if(g.length){const m=snapshot();for(const s of g){const dc=s.conn&&s.conn.dataChannel;if(!(dc&&dc.bufferedAmount>60000))send(s.conn,m);else s.miss=(s.miss||0)+1}}else out=[]}
}
function tick(){const t=now();
  if(net.role==='host'){let ch=false;for(const s of guests()){const l=live(s);if(s.was!==l){s.was=l;ch=true}send(s.conn,{k:'ping'})}if(ch)sync()}
  else if(net.role==='guest'&&!net.left){if(gLive())send(net.conn,{k:'ping'});else if(t>net.retry)dial()}}
setInterval(tick,1000);try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'])));w.onmessage=()=>{if(document.hidden)advance()}}catch(e){}
document.addEventListener('visibilitychange',()=>{const p=net.peer;if(!document.hidden&&p&&!p.destroyed&&p.disconnected)p.reconnect()});
addEventListener('beforeunload',e=>{if(net.role==='host'&&guests().length)e.preventDefault()});
function setPause(on,by){if(!started||SG.S.over||SG.S.count>0&&on)return;paused=on;pauseBy=by}
function pause(){if(!started||!G||G.over)return;if(net.role==='guest')send(net.conn,{k:'p',on:!paused});else setPause(!paused,net.me)}
function quit(){for(const s of guests())send(s.conn,{k:'bye'});if(net.role==='guest')send(net.conn,{k:'bye'});const p=net.peer;net.peer=null;net.conn=null;net.role=null;net.left='';net.joined=false;if(p)setTimeout(()=>p.destroy(),300);started=false;paused=false;seats=[null,null,null];names=['Ordi','Ordi','Ordi'];results=[];G=null;reset();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});if(location.search)history.replaceState(null,'',location.pathname)}
/* ---- cartes par-dessus la carte ---- */
const CARDS=['home','room','join','lost','left','pause','end'],roomUrl=()=>location.origin+location.pathname+'?r='+net.code;
function cards(){
  let c='';if(!net.role)c='home';else if(net.left)c='left';else if(net.role==='guest'&&!net.joined)c='join';else if(net.role==='guest'&&!gLive())c='lost';else if(!started)c='room';else if(G&&G.over)c='end';else if(paused)c='pause';
  $('joinMsg').textContent=net.msg;$('leftMsg').textContent=net.left;$('roomMsg').textContent=net.role==='host'?net.msg:'L\'hôte lance la partie. Touche une place libre pour changer de rôle.';if(c==='pause')$('pauseMsg').textContent=pauseBy===net.me?'Tu as mis la partie en pause.':pauseBy+' a mis la partie en pause.';
  if(c==='room'){const h=net.role==='host';$('startBtn').hidden=!h;$('codeBig').textContent=net.code;$('link').textContent=roomUrl();$('shareBtn').hidden=!navigator.share}
  if(c==='end'&&card!=='end')endCard();if(c==='end'){const h=net.role==='host';$('nextBtn').hidden=$('sameBtn').hidden=!h;$('endMsg').textContent=h?'':'L\'hôte lance la suite...'}
  if(c!==card){card=c;$('ov').hidden=!c;for(const n of CARDS)$(n).hidden=n!==c;if(c==='room'||c==='home')requestAnimationFrame(drawSeats)}
}
function endCard(){const w=G.win===0,mine=me===0?w:!w;$('endTitle').textContent=mine?'Victoire !':'Défaite';$('endText').textContent=w?`Le château est tombé après ${fmt(G.t)}.`:`Le château a tenu jusqu'au bout, avec ${Math.ceil(G.hp)} points de vie.`;
  $('endTab').innerHTML=results.map(r=>`<tr><td>Méchant : ${esc(r.v)}</td><td>${r.w?'château détruit en '+fmt(r.t):Math.round((1-r.hp/SG.CASTLE)*100)+' % de dégâts'}</td></tr>`).join('')}
function scene(c,i){const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth;if(!w||!K)return;const h=w*120/220;c.width=w*d;c.height=h*d;const g=c.getContext('2d'),k=w*d/220;g.setTransform(k,0,0,k,0,0);g.drawImage(BG,(i===0?1000:i===1?330:330)*2,(i===0?212:i===1?48:296)*2,i===0?400:520,i===0?218:284,0,0,220,120);
  if(i===0){skinPut(g,K,0,'portail',2,142,112,false,.68);skinPut(g,K,1,'ogre',8,70,112,true,.95);skinPut(g,K,1,'peon_o',1,28,114,true,.9)}else{skinPut(g,K,0,'tours',i===1?8:9,150,104,false,.98);skinPut(g,K,0,i===1?'gshield2_h':'gshield_h',8,72,106,false,1.1);skinPut(g,K,0,'tours',i===1?3:6,24,92,false,.72)}}
function drawSeats(){
  const txt=['Compose ta horde, choisis le chemin.','Bâtis tes tours, tiens le chemin du haut.','Bâtis tes tours, tiens le chemin du bas.'];
  for(const[id,live]of[['demoSeats',0],['seats',1]]){const B=$(id);if(!B.children.length)for(let i=0;i<3;i++){const e=el(live?'button':'div','seat',`<canvas></canvas><b>${ROLE[i]}</b><span>${txt[i]}</span>`+(live?'<em></em>':''),live?()=>pick(i):null);B.append(e)}
    [...B.children].forEach((e,i)=>{scene(e.firstChild,i);if(live){e.classList.toggle('me',i===me);e.querySelector('em').textContent=i===me?names[i]+' (toi)':names[i]}})}
}
function pick(i){if(net.role==='guest'){send(net.conn,{k:'seat',i});return}if(seats[i])return;const m=seats.findIndex(s=>s&&s.host);seats[i]=seats[m];seats[m]=null;sync()}
/* ---- téléphone, plein écran, boucle ---- */
const PH={on:false,key:null,full:0};
function layout(){const r=document.documentElement,w=innerWidth,h=innerHeight,L=Math.max(w,h),Hh=Math.min(w,h),on=started&&(Hh<=540&&matchMedia('(pointer:coarse)').matches||h<=540&&w>h),key=on?w+'x'+h:'';if(key===PH.key)return;PH.key=key;PH.on=on;r.classList.toggle('ph',on);r.classList.toggle('rot',on&&w<h);if(on){const mn=Math.max(80,Math.min(98,Hh*.25)),mw=Math.min(L,(Hh-mn)*1200/436);for(const[k,v]of[['L',L],['H',Hh],['mw',mw],['bar',Math.min(Hh-mw*436/1200,134)]])r.style.setProperty('--'+k,v+'px');scrollTo(0,0)}uiKey=''}
document.addEventListener('click',()=>{layout();if(!PH.on||PH.full===n0||document.fullscreenElement)return;PH.full=n0;const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;if(f)try{const q=f.call(e,{navigationUI:'hide'});if(q&&q.then)q.then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch(x){}});
function fit(){const d=Math.min(2,devicePixelRatio||1);cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
addEventListener('resize',()=>{fit();PH.key=null;layout();drawSeats()});
let lastT=now(),lastSim=lastT;
function frame(ts){
  const dt=clamp((ts-lastT)/1000,0,.1);lastT=ts;advance();if(started){if(net.role==='host')hostView();else guestStep(dt)}else if(net.role!=='guest')G=null;
  if(!paused){hitT-=dt;if(banner&&(banner.t-=dt)<=0)banner=null;for(const f of S.fx)f.life-=dt;S.fx=S.fx.filter(f=>f.life>0)}
  $('panel').hidden=$('top').hidden=!started;$('panel').style.display=$('top').style.display=started?'':'none';
  layout();render();if(started)hud();cards();requestAnimationFrame(frame)}
$('hostBtn').onclick=()=>{audio();host()};$('joinBtn').onclick=()=>{audio();join($('code').value)};$('code').onkeydown=e=>{if(e.key==='Enter')$('joinBtn').click()};
$('startBtn').onclick=()=>{audio();start()};$('nextBtn').onclick=()=>start(true);$('sameBtn').onclick=()=>start();$('resumeBtn').onclick=pause;document.querySelectorAll('[data-quit]').forEach(b=>b.onclick=quit);
$('copyBtn').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(roomUrl())}catch(e){ok=false;getSelection().selectAllChildren($('link'))}$('copyBtn').textContent=ok?'Copié !':'Fais Ctrl+C';setTimeout(()=>$('copyBtn').textContent='Copier le lien',2000)};
$('shareBtn').onclick=()=>navigator.share({title:'Triade : le Siège',text:'Viens jouer au Siège, à 2 contre 1 !',url:roomUrl()}).catch(()=>{});
try{$('name').value=localStorage.triadeName||''}catch(e){}
const rq=new URLSearchParams(location.search).get('r');if(rq){$('code').value=rq.toUpperCase().slice(0,4);$('joinBtn').classList.add('main');$('hostBtn').classList.remove('main');$('joinBtn').textContent='Rejoindre la partie'}
fit();loadArt().catch(e=>{console.error(e);$('homeMsg').textContent='Une image n\'a pas pu se charger. Recharge la page.'});
if(window.TRIADE_TEST)window.Q={net,get G(){return G},get me(){return me},get seats(){return seats},get names(){return names},get results(){return results},S,start,SG,act};
requestAnimationFrame(frame);
})();
