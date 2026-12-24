/* Le Siège : affichage, commandes et réseau. L'hôte simule (war.js) et envoie des instantanés ; tout le monde voit la même carte, seule la barre du bas dépend du rôle. */
(()=>{
const $=id=>document.getElementById(id),cv=$('cv'),ctx=cv.getContext('2d'),clamp=(v,a,b)=>v<a?a:v>b?b:v,fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const {V,VK,A,AK,KIND:KD,CX,CY,GX,GY,MAPS,EV}=SG,ROLE=['Le méchant','Allié du haut','Allié du bas'];
/* chaque unité du méchant : comportement d'animation, planche, taille */
const LOOK={gob:['peon','peon_o',1.12],sque:['grunt','grunt_m',1],orc:['grunt','grunt_o',1.12],arc:['archer','archer_o',1],sap:['peon','peon_o',1.2],pil:['cavalry','cavalry2_o',1],giv:['archer','archer_m',1],cham:['mage','mage_o',1.05],champ:['grunt','grunt2_o',1.28],chev:['cavalry','cavalry2_m',1.18],loup:['cavalry','cavalry_o',1],lich:['mage','mage_m',1.05],cata:['catapult','catapult_o',1],wyv:['dragon','dragon_o',.95],ogre:['grunt','ogre',1],drag:['dragon','dragon2_m',1.4],zomb:['zombie','zombie',1]};
for(const k of AK)LOOK[k]=[k,k,1];
const TALL={champ:54,pil:58,chev:68,cham:52,ogre:78,loup:58,lich:52,cata:50,wyv:86,drag:112,cavalry:58,catapult:50,dragon:88,mage:52},COL=['#e5534b','#6ea2ff','#f2b632'];
let G=null,me=0,n0=1; /* G : partie affichée (celle de SG chez l'hôte, reconstituée chez l'invité) */
S={units:[],fx:[],t:0,sides:[{i:0,lv:0,tech:0},{i:1,lv:0,tech:0}],demo:false,map:{nodes:[]},nodes:[]};
/* ---- images ---- */
let K=null,ART=null,mapSeen='';const BG=document.createElement('canvas');
/* planche à dessiner : celle du camp, avec bouclier et niveau 2 pour les alliés (le niveau 1 en attendant que l'autre soit chargée) */
skinOf=(k,side,t,u)=>{if(!u||!u.kk)return t;if(!u.own)return LOOK[u.kk][1];if(u.kk==='zomb')return'zombie';const P=POSE.get(u.id),b=u.kk==='grunt'&&(u.shield||P&&P.sh>0)?'gshield':u.kk,q=b+(u.lv?'2':'')+'_'+u.own;return k.side[side][q]?q:k.side[side][b+'_'+u.own]?b+'_'+u.own:u.kk+'_'+u.own};
const pixels=(img,f)=>{const c=mkCv(img.width,img.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const D=g.getImageData(0,0,c.width,c.height),d=D.data;for(let i=0;i<d.length;i+=4)if(d[i+3])f(d,i);g.putImageData(D,0,0);return c};
/* second allié : tout ce qui est bleu devient or */
const gold=wat=>(d,i)=>{const r=d[i],v=d[i+1],b=d[i+2],mn=Math.min(r,v),k=b-mn;if(b<v||b<r||k<18||k<b*.22||v-r>k*(wat?.62:.9)||r>v+k*.3)return;const l=b*1.02+10;d[i]=Math.min(255,l);d[i+1]=Math.min(255,l*.72);d[i+2]=mn*.45};
/* couleurs des cartes : l'herbe devient cendre ou neige */
const isGreen=(r,v,b)=>v>=r*.86&&v>b*1.12;
const THEME={vallee:null,volcan:{g:l=>[l*.62+16,l*.5+9,l*.45+8],e:l=>[l*.72+8,l*.5,l*.4],tuft:[['rgba(20,12,8,.7)',.8],['rgba(120,74,48,.8)',0]]},neige:{f:l=>[l*.95+48,l*1+58,l*1.02+74],g:l=>[l*.75+112,l*.78+118,l*.8+130],e:l=>[l*.7+52,l*.72+56,l*.76+66],tuft:[['rgba(80,92,110,.4)',.8],['rgba(150,150,140,.7)',0]]}};
async function loadArt(){
  const k={s:SKINS.s,side:[{f:'h'},{f:'x'}],want:[],tex:{}},put=(side,f,n,key,rec=side)=>skinSheet(f,n,rec).then(q=>{k.side[side][key]=q}),J=[skinSheet('c','decor',0).then(q=>k.decor=q)];
  for(const n of['herbe','terre','eau'])J.push(new Promise((ok,no)=>{const i=new Image;i.onload=()=>{k.tex[n]=i;ok()};i.onerror=no;i.src=skinUrl('c',n)}));
  const ally=n=>skinSheet('h',n,0).then(q=>{k.side[0][n+'_1']=q;const w=n==='castle';k.side[0][n+'_2']={...q,img:pixels(q.img,gold(w))}});
  for(const n of['castle','gshield',...AK])J.push(ally(n));J.push(put(0,'s','portail','portail'),put(0,'c','zombie','zombie',0));
  for(const[f,n]of[['o','peon'],['m','grunt'],['o','grunt'],['o','cavalry'],['o','cavalry2'],['m','cavalry2'],['o','grunt2'],['m','archer'],['o','mage'],['o','archer'],['m','mage'],['o','dragon'],['o','catapult'],['m','dragon2']])J.push(put(1,f,n,n+'_'+f));
  J.push(put(1,'s','ogre','ogre'),put(1,'c','zombie','zombie'));await Promise.all(J);ART=k;K={...k};setMap(SG.genMap('vallee',7));uiKey='';drawSeats();
  for(const n of['grunt2','gshield2','archer2','cavalry2','catapult2','dragon2','mage2'])await ally(n).catch(()=>{}); /* équipements de niveau 2, en tâche de fond */
}
/* habille le terrain d'une carte : textures, chemins, décor */
const themed={};
function themeOf(key){if(themed[key])return themed[key];const T=THEME[key];if(!T)return themed[key]={tex:ART.tex,decor:ART.decor};
  const L=(d,i)=>d[i]*.3+d[i+1]*.59+d[i+2]*.11,all=f=>(d,i)=>{const c=f(L(d,i));d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]},leaf=(d,i)=>{if(isGreen(d[i],d[i+1],d[i+2]))all(T.f||T.g)(d,i)};
  return themed[key]={tex:{herbe:pixels(ART.tex.herbe,all(T.g)),terre:pixels(ART.tex.terre,all(T.e)),eau:ART.tex.eau},decor:{...ART.decor,img:pixels(ART.decor.img,leaf)}}}
function setMap(M){
  if(!ART)return;const t=themeOf(M.key),id=M.key+M.seed;if(mapSeen===id)return;mapSeen=id;K.tex=t.tex;K.decor=t.decor;K.side.forEach(s=>s.decor=t.decor);S.map=M;S.nodes=M.nodes.map(n=>n.amt);shStatic='';
  const B={...M,tuft:THEME[M.key]&&THEME[M.key].tuft,trace(m,el){m.strokeStyle='#fff';m.lineJoin=m.lineCap='round';
    const road=(w,...p)=>{m.lineWidth=w;m.beginPath();m.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)m.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);m.stroke()};
    for(const s of[0,1]){const y=CY[s+1]+34;road(46,CX,y,330,y,470,s?300:206,600,MID,GX+20,GY+44);road(30,CX,y,400,s?440:92,640,s?396:120,860,s?372:140,GX+10,GY+44);el(CX-60,y+8,96,44,1)}road(26,CX-10,CY[1]+30,CX+90,MID,CX-10,CY[2]+20);
    el(1110,300,92,50,1);el(600,MID,120,62,1);for(const n of M.nodes){road(17,n.x<560?CX+40:GX-90,n.x<560?CY[n.y<MID?1:2]+34:GY+30,n.x-40,n.y+30,n.x,n.y+16);el(n.x,n.y+n.r*.72,n.r*1.5,n.r*.75,1)}for(const o of M.rocks)el(o.x,o.y+o.r*.6,o.r*1.4,o.r*.7,.8)}};
  skinBg(K,B,BG);
}
/* ---- son ---- */
let AC=null;const last={};
function audio(){MUSIQUE.unlock();if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}AC?.resume?.()}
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
  const[k,a,b,c,d,f,g]=e;
  if(k==='a'){fx({k:'ar',x:a,y:b,X:c,Y:d,life:f,max:f,m:g});sfx('bow')}
  else if(k==='r')fx({k:'ro',x:a,y:b,X:c,Y:d,life:f,max:f});
  else if(k==='b'){puff(a,b,c*.8,9);sfx('rock');shake=Math.max(shake,.08)}
  else if(k==='c')puff(a,b,20,5);
  else if(k==='f'){for(let i=0;i<13;i++)fx({k:'me',x:a+rd()*104,y:b+rd()*74,d:i*.07,life:.5+i*.07,max:.5+i*.07});sfx('fire')}
  else if(k==='me'){fx({k:'me3',x:a,y:b,life:.95,max:.95});sfx('fire')}
  else if(k==='d'){const kk=KD[c],big=TALL[kk]||0,q=kk==='gob'||kk==='sap'||kk==='zomb'?4:9;fx({k:'corpse',x:a,y:b,kk,face:d,own:f,lv:g,life:q,max:q});if(big>70)puff(a,b,30,10)}
  else if(k==='g'){if(d===me)fx({k:'t',x:a,y:b,s:'+'+c,col:f===2?'#b9e08a':'#ffe08a',sz:14,life:.8,max:.8})}
  else if(k==='z'){fx({k:'soul',x:a,y:b,x0:c,y0:d-26,life:.9,max:.9});sfx('soul')}
  else if(k==='w'){const m=me&&(a===me||!G||!G.al[me].alive);say('Vague '+c+(a===1?' : en haut !':' : en bas !'),m?'#ff9a7a':'#f2c14e',2);sfx('horn');puff(GX+30,GY+40,70,14)}
  else if(k==='ev'){say(EV[a].name+' !','#ffb35c',2.6);if(a==='seisme')shake=1.6;sfx('bad')}
  else if(k==='h'){hurt[a]=.15;fx({k:'t',x:CX-50+rd()*60,y:CY[a]-50+rd()*20,s:'-'+b,col:'#ff8c7a',sz:b>30?20:14,life:.7,max:.7});sfx('hit')}
  else if(k==='hp'){hurt[0]=.12;if(b>18)fx({k:'t',x:GX+40+rd()*60,y:170+rd()*30,s:'-'+b,col:'#ffd9a0',sz:14,life:.7,max:.7});sfx('hit')}
  else if(k==='fall'){say('Un château est tombé !','#ff7a5c',3);shake=1;for(let i=0;i<4;i++)puff(CX-60+rd()*90,CY[a]+rd()*70,60,12);sfx('bad')}
  else if(k==='soin')fx({k:'t',x:a,y:b-34,s:'+',col:'#8dff9a',sz:22,life:.7,max:.7});
  else if(k==='vol'){fx({k:'t',x:a,y:b-30,s:'-'+c+' or',col:'#ffb35c',sz:18,life:1,max:1});if(d===me)sfx('coin')}
  else if(k==='uni'){say('Alliés côte à côte : plus forts !','#a8e0ff',2.4);sfx('up')}
  else if(k==='storm'){say('Tempête de feu !','#ffd34d',2.4);shake=.9;for(let i=0;i<20;i++)fx({k:'me',x:a+rd()*200,y:b+rd()*150,d:i*.05,life:.6+i*.05,max:.6+i*.05});sfx('fire')}
  else if(k==='pile'){if(c===2)say('Un trésor !','#ffe08a',2);fx({k:'ring',x:a,y:b,r:34,life:.5,max:.5,col:'#ffe08a'})}
  else if(k==='loot'){fx({k:'t',x:a,y:b-18,s:'+'+c+' or',col:COL[d],sz:c>200?32:22,life:1.4,max:1.4});if(d===me||c>200)sfx('coin')}
  else if(k==='well'){if(!a&&b===me)say(me?'+150 or !':'+4 points !','#ffe08a');sfx('coin')}
  else if(k==='gift'){if(me)say(a===me?'Tu donnes '+b+' or':nameOf(a)+' te donne '+b+' or');sfx('coin')}
  else if(k==='up'){if(a===me||!me)sfx('up')}
  else if(k==='fl'){for(let i=0;i<12;i++)fx({k:'me2',x:a,y:b,X:c+rd()*20,Y:d+rd()*12,d:i*.025,life:.4+i*.025,max:.4+i*.025});sfx('fire')}
  else if(k==='s')sfx(a==='tink'?'hit':a);
  else if(k==='end')sfx((net.role==='guest'?G.win:SG.S.win)===(me?1:0)?'win':'bad');
}
const TRESOR=new Image;TRESOR.src='skins/s-tresor.webp?v=1';
const hurt=[0,0,0];let shake=0;
/* ---- rendu ---- */
const HURT=new Map(),GORE={sang:['#8e0d0d','#b51a14','#5f0808'],os:['#e2d7b4','#b9ab84','#8b7f60'],bois:['#b98a52','#7d5630','#d9b27a']},BONE={giv:1,chev:1,sque:1,lich:1,drag:1,zomb:1};
function drawHurt(u){
  let h=HURT.get(u.id);if(!h)HURT.set(u.id,h={hp:u.hp,t:-9,b:[],bar:0});h.f=frameN;const fly=u.type==='dragon'?FLY:0,big=u.type==='cavalry'||u.type==='catapult'||fly||u.kk==='ogre',cy=u.y-(fly?fly+4:big?24:15),col=GORE[u.type==='catapult'?'bois':BONE[u.kk]?'os':'sang'];
  if(u.hp<h.hp-.5&&S.t-h.t>.12){const q=big?13:7;h.t=S.t;h.b=[];for(let i=0;i<2;i++)h.b.push([rd()*q,rd()*q*1.3,.8+Math.random()*(big?1:.6),i]);if(S.fx.length<260)for(let i=0;i<3;i++)fx({k:'bl',x:u.x,y:cy,g:u.y+4+Math.random()*7,vx:rd()*80,vy:-30-Math.random()*60,r:.5+Math.random()*.7,col:col[i%3],life:1,max:1})}
  h.hp=u.hp;const a=1-(S.t-h.t)/.4;if(a>0&&a<=1){ctx.globalAlpha=Math.min(.9,a*1.5);for(const[x,y,r,c]of h.b){ctx.fillStyle=col[c];ctx.beginPath();ctx.ellipse(u.x+x,cy+y,r*2.6,r*.75,-.7,0,7);ctx.fill()}ctx.globalAlpha=1}
}
function bar(x,y,w,r,col){ctx.fillStyle='rgba(27,19,11,.62)';ctx.fillRect(x-w/2-.5,y-.5,w+1,2.9);ctx.fillStyle=col;ctx.fillRect(x-w/2,y,w*clamp(r,0,1),1.9)}
let frameN=0,shStatic='';
const PL=()=>G.wave<3?0:G.wave<6?1:2,KEEP=.84;
function shadows(){
  skinPoses();let g=SHS.getContext('2d');const key=mapSeen+PL()+G.al.map(a=>a?a.def+(a.alive?'v':'x'):'').join()+S.nodes.map(n=>n>0?1:0).join('');
  if(key!==shStatic){shStatic=key;g.clearRect(0,0,W,H);for(const i of[1,2])if(G.al[i].alive)skinCast(g,K,0,'castle_'+i,G.al[i].def+1,CX,CY[i]+58,false,KEEP,.62);skinCast(g,K,0,'portail',PL(),1112,306,false,1,.5);
    S.map.nodes.forEach((n,i)=>{if(S.nodes[i]>0)skinCast(g,K,0,'decor',n.k==='g'?DEC.mine:DEC.grove,n.x,n.y+n.r*.8,n.x>600,n.r/27,.8)});for(const o of S.map.rocks)skinCast(g,K,0,'decor',DEC.rock,o.x,o.y+o.r*.8,o.x>600,o.r/19,.8);skinInk(g,SHS.width,SHS.height)}
  g=shx;g.clearRect(0,0,W,H);for(const u of S.units){const d=u.type==='dragon';skinCast(g,K,u.side,skinOf(K,u.side,u.type,u),skinFrame(u.type,u),u.x+(d?26:0),u.y+(d?10:7),(POSE.get(u.id)||u).face<0,(d?.8:1)*u.z,d?.8:1)}
  skinInk(g,SHC.width,SHC.height);g.drawImage(SHS,0,0,W,H);ctx.globalAlpha=.34;ctx.drawImage(SHC,0,0,W,H);ctx.globalAlpha=1;
}
const topOf=u=>TALL[u.kk]||42;
function gauge(x,y,w,r,col,s){ctx.fillStyle='rgba(20,13,7,.75)';ctx.fillRect(x-w/2-2,y-2,w+4,9);ctx.fillStyle=col;ctx.fillRect(x-w/2,y,w*clamp(r,0,1),5);if(s)text(s,x,y-6,14,'#f3e7cf')}
function render(){
  if(!K){ctx.fillStyle='#2f3a1c';ctx.fillRect(0,0,W,H);ctx.fillStyle='#f3e7cf';ctx.font='700 26px Cinzel,serif';ctx.textAlign='center';ctx.fillText('Chargement...',W/2,H/2);return}
  frameN++;if(G&&G.map)setMap(G.map);ctx.save();if(shake>0){const q=Math.min(1,shake)*5;ctx.translate(rd()*q,rd()*q)}
  ctx.drawImage(BG,0,0,W,H);if(!G){ctx.restore();return}
  if(G.evt.crue>0)flood();shadows();
  for(const f of S.fx)if(f.k==='corpse'){const el=f.max-f.life,L=LOOK[f.kk],fly=L[0]==='dragon',q=fly?Math.min(1,el*2.2):1,side=f.own?0:1,sk=skinOf(K,side,L[0],{kk:f.kk,own:f.own,lv:f.lv,id:-1});ctx.globalAlpha=Math.min(1,f.life/2);
    if(f.kk==='gob'||f.kk==='sap'){const D=K.side[1].grunt_o;skinShade(ctx,f.x,f.y+7,12,4,.12);ctx.drawImage(D.dead,D.at[17],0,D.m[17][2],D.m[17][3],f.x-15,f.y-6,30,30*D.m[17][3]/D.m[17][2])}else{skinShade(ctx,f.x,f.y+7,16*L[2],5,.12);skinPut(ctx,K,side,sk,12+Math.min(5,Math.floor(el*8)),f.x,f.y+8-(fly?(1-q*q)*FLY:0),f.face<0,L[2],0,1,true)}ctx.globalAlpha=1}
  /* tout ce qui tient debout, d'arrière en avant */
  const Z=[{y:290,f(){const s=hurt[0]>0?rd()*3:0;skinShade(ctx,1112,302,76,24,.4);skinPut(ctx,K,0,'portail',PL(),1112+s,322,false);const p=.5+.5*Math.sin(S.t*3);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.16+.12*p;ctx.drawImage(FIRE[1],1112-52,212,104,104);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}];
  for(const i of[1,2])Z.push({y:CY[i]+40,f(){const a=G.al[i],s=hurt[i]>0?rd()*3:0;skinShade(ctx,CX-62,CY[i]+30,80,32,.4);if(a.alive)skinPut(ctx,K,0,'castle_'+i,a.def+1,CX+s,CY[i]+58,false,KEEP);else{ctx.globalAlpha=.9;skinPut(ctx,K,0,'castle_'+i,0,CX,CY[i]+58,false,KEEP,0,.38);ctx.globalAlpha=1;if(frameN%9===0)fx({k:'du',x:CX-60+rd()*80,y:CY[i]+20,vx:rd()*10,vy:-26,life:1.8,max:1.8,r:9,c:'rgba(50,46,42,'})}}});
  S.map.nodes.forEach((n,i)=>Z.push({y:n.y+8,f(){skinNode(ctx,K,n,S.nodes[i])}}));for(const o of S.map.rocks)Z.push({y:o.y+4,f(){skinRock(ctx,K,o)}});for(const o of S.map.bushes)Z.push({y:o.y+o.r*.6,f(){skinBush(ctx,K,o,S.units.some(u=>hyp(u.x-o.x,u.y-o.y)<o.r))}});
  for(const p of G.piles)Z.push({y:p.y+6,f(){if(p.t<5&&Math.floor(p.t*5)%2)return;const w=[34,52,66][p.z],q=w/[72,112,140][p.z],u=.5+.5*Math.sin(S.t*4+p.id);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25+.25*u;ctx.drawImage(FIRE[1],p.x-w*.8,p.y-w*.75,w*1.6,w*1.5);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';skinShade(ctx,p.x,p.y+5,w*.5,w*.17,.35);ctx.drawImage(TRESOR,p.z*140,0,140,150,p.x-70*q,p.y+9-146*q,140*q,150*q)}});
  if(S.map.well)Z.push({y:S.map.well.y+8,f(){skinWell(ctx,K,S.map.well,G.wf)}});
  for(const u of S.units)Z.push({y:u.y+(u.type==='dragon'?1000:0),f(){skinUnit(ctx,K,u,u.z);if(G.evt.blizz>0&&u.own&&u.type!=='dragon'){ctx.globalAlpha=.7;ctx.fillStyle='#d8f1ff';for(let k=0;k<3;k++){const a=k*2.1+u.id;ctx.beginPath();ctx.arc(u.x+Math.cos(a)*9,u.y+4+Math.sin(a)*3,2,0,7);ctx.fill()}ctx.globalAlpha=1}drawHurt(u);
    if(u.kk==='sap'&&u.hp>0){const x=u.x-u.face*5,y=u.y-33;ctx.fillStyle='#17130f';ctx.beginPath();ctx.arc(x,y,6.5,0,7);ctx.fill();ctx.fillStyle='#5c554c';ctx.beginPath();ctx.arc(x-2,y-2,2,0,7);ctx.fill();ctx.globalCompositeOperation='lighter';const s=5+Math.random()*4;ctx.drawImage(FIRE[0],x+3-s,y-9-s,s*2,s*2);ctx.globalCompositeOperation='source-over'}
    if(u.cold){ctx.globalAlpha=.8;ctx.fillStyle='#bfeaff';for(let k=0;k<3;k++){const a=k*2.1+u.id;ctx.beginPath();ctx.arc(u.x+Math.cos(a)*9,u.y+3+Math.sin(a)*3,2,0,7);ctx.fill()}ctx.globalAlpha=1}
    if(u.uni){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.16+.06*Math.sin(S.t*5+u.id);const y=u.y-(u.type==='dragon'?FLY:0);ctx.drawImage(FIRE[0],u.x-20,y-44,40,52);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}});
  Z.sort((a,b)=>a.y-b.y);for(const z of Z)z.f();
  /* la vague qui se prépare, visible de tous */
  G.plan.forEach((k,i)=>{const L=LOOK[k],x=1026+(i%7)*24+(Math.floor(i/7)%2)*10,y=356+Math.floor(i/7)*24,fly=L[0]==='dragon';skinShade(ctx,x,y+4,9,4,.25);skinPut(ctx,K,1,L[1],fly?Math.floor(S.t*8+i)%6:6,x,y+8-(fly?14:0),true,L[2]*(k==='ogre'||k==='drag'?.55:.72))});
  for(const u of S.units){const h=HURT.get(u.id);if(!h)continue;const r=u.hp/u.max,big=TALL[u.kk]>70;h.bar+=((r<(big?.98:.6)?1:0)-h.bar)*.12;if(h.bar>.04){ctx.globalAlpha=h.bar;bar(u.x,u.y-topOf(u),big?34:14,r,r>.3?'#d3b472':'#bf5a45');ctx.globalAlpha=1}}
  if(frameN%120===0)for(const[k,h]of HURT)if(h.f<frameN-200)HURT.delete(k);
  for(const p of G.piles)if(p.t>=5||Math.floor(p.t*5)%2===0)text(String(p.n),p.x,p.y+24,p.z===2?18:14,'#ffe08a');
  drawFx();weather();for(const i of[1,2]){const a=G.al[i];gauge(CX-64,CY[i]-78,86,a.hp/a.max,COL[i],nameOf(i));if(!me&&a.alive&&G.goal===i&&started){const y=CY[i]-8+Math.sin(performance.now()/220)*4;text('▼',CX+52,y-28,26,'#ff7a5c');text('CIBLE',CX+52,y,15,'#ffb09a')}}
  gauge(1112,150,104,G.ph/SG.HPP,COL[0]);ctx.restore();overlay();
}
/* ---- événements du méchant, à l'écran ---- */
function flood(){const a=Math.min(1,G.evt.crue,EV.crue.d-G.evt.crue+.1);for(const v of S.map.rivers){const w=v.w*(1+1.6*a);ctx.globalAlpha=.72*a;ctx.fillStyle='#2f6f80';ctx.beginPath();for(let y=-10;y<=H+10;y+=14)ctx.lineTo(v.x-w/2+Math.sin(y*.05+S.t*3)*5,y);for(let y=H+10;y>=-10;y-=14)ctx.lineTo(v.x+w/2+Math.sin(y*.045-S.t*3)*5,y);ctx.fill();ctx.strokeStyle='#d5eef0';ctx.lineWidth=2;ctx.globalAlpha=.5*a;for(let i=0;i<26;i++){const y=(i*53+S.t*150)%(H+40)-20,x=v.x+Math.sin(i*7.3)*w*.42;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+4,y+9,x,y+20);ctx.stroke()}ctx.globalAlpha=1}}
const FOG=glow([0,'rgba(226,230,226,.85)'],[.5,'rgba(214,220,216,.45)'],[1,'rgba(210,216,212,0)']);
function weather(){const E=G.evt;
  if(E.brume>0){const a=Math.min(1,E.brume,(EV.brume.d-E.brume)*1.2+.05);ctx.globalAlpha=.5*a;for(let i=0;i<13;i++){const x=(i*173+S.t*(12+i%4*5))%(W+500)-250,y=40+i*97%H;ctx.drawImage(FOG,x-230,y-105,460,210)}ctx.globalAlpha=1}
  if(E.blizz>0){const a=Math.min(1,E.blizz,EV.blizz.d-E.blizz+.05);ctx.globalAlpha=.2*a;ctx.fillStyle='#cfe6ff';ctx.fillRect(0,0,W,H);ctx.globalAlpha=.85*a;ctx.fillStyle='#fff';for(let i=0;i<190;i++){const q=1+i%3,x=W-(i*71+S.t*(160+q*70))%(W+40),y=(i*37+S.t*(50+q*28))%H;ctx.fillRect(x,y,q*2.4,q)}ctx.globalAlpha=1}}
function drawFx(){
  for(const f of S.fx){const a=f.life/f.max,q=1-a;
    if(f.k==='ar'&&f.m===4){const x=f.x+(f.X-f.x)*q,y=f.y+(f.Y-f.y)*q,A=Math.atan2(f.Y-f.y,f.X-f.x);ctx.strokeStyle='#e4f8ff';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x-Math.cos(A)*9,y-Math.sin(A)*9);ctx.lineTo(x+Math.cos(A)*6,y+Math.sin(A)*6);ctx.stroke();ctx.fillStyle='#8fd8ff';ctx.beginPath();ctx.arc(x,y,3.5,0,7);ctx.fill()}
    else if(f.k==='ar'&&f.m===1||f.k==='ar'&&f.m===3){const x=f.x+(f.X-f.x)*q,y=f.y+(f.Y-f.y)*q;ctx.globalCompositeOperation='lighter';ctx.drawImage(f.m===1?SOUL:FIRE[1],x-11,y-11,22,22);ctx.drawImage(FIRE[0],x-4,y-4,8,8);ctx.globalCompositeOperation='source-over'}
    else if(f.k==='me3'){const g=(f.max-f.life)/.8;ctx.globalCompositeOperation='lighter';if(g<1){const x=f.x+(1-g)*150,y=f.y-(1-g)*420;for(let i=4;i>=0;i--){ctx.globalAlpha=1-i*.18;const s=30-i*4;ctx.drawImage(FIRE[i?2:1],x+i*9-s,y-i*25-s,s*2,s*2)}ctx.globalAlpha=1;ctx.drawImage(FIRE[0],x-12,y-12,24,24)}else if(!f.b){f.b=1;puff(f.x,f.y,40,10);shake=Math.max(shake,.22);sfx('rock')}else{const s=48*(1-(g-1)/.19);if(s>0)ctx.drawImage(FIRE[1],f.x-s,f.y-s,s*2,s*2)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.strokeStyle='rgba(255,140,70,.6)';ctx.lineWidth=2;if(g<1){ctx.beginPath();ctx.ellipse(f.x,f.y,40,28,0,0,7);ctx.stroke()}}
    else if(f.k==='ar'){const x=f.x+(f.X-f.x)*q,y=f.y+(f.Y-f.y)*q-Math.sin(q*Math.PI)*8;ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(f.Y-f.y,f.X-f.x));ctx.strokeStyle='#2a1c10';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(5,0);ctx.stroke();ctx.strokeStyle='#e2c48c';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle='#eef2f5';ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(3,-2.4);ctx.lineTo(3,2.4);ctx.fill();ctx.restore()}
    else if(f.k==='ro'){const x=f.x+(f.X-f.x)*q,y=f.y+(f.Y-f.y)*q-Math.sin(q*Math.PI)*70;ctx.fillStyle='#6f6a60';ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();ctx.fillStyle='#b9b3a6';ctx.beginPath();ctx.arc(x-2,y-2.2,3.4,0,7);ctx.fill();if(f.life<.03&&!f.b){f.b=1;0}}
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
  if(arm==='pow'&&mouse){ctx.strokeStyle='#ff9a5a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(mouse[0],mouse[1],SG.RAIN.r,SG.RAIN.r/1.1,0,0,7);ctx.stroke();ctx.globalAlpha=.18;ctx.fillStyle='#ff6a20';ctx.fill();ctx.globalAlpha=1}
  if(!G.over&&G.count>0&&started){text(String(Math.ceil(G.count)),W/2,285,110,'#f2c14e','Cinzel,serif',900);if(me)text('Ton château',CX+130,CY[me]+12,26,COL[me],'Cinzel,serif',900);else text('Détruis les deux châteaux',W/2,150,30,'#ffb09a','Cinzel,serif',900)}
  if(tip&&!me&&started){ctx.globalAlpha=Math.min(1,tip.t*2);text(tip.s,W/2,430,21,'#f3e7cf');ctx.globalAlpha=1}
  if(banner){ctx.globalAlpha=Math.min(1,banner.t*2.5);text(banner.s,W/2,PH.on?104:74,34,banner.col,'Cinzel,serif',900);ctx.globalAlpha=1}
}
/* ---- barre du bas : ressources, troupes de part et d'autre, ordres au centre ---- */
let tip=null,arm=null,mouse=null,uiKey='',btns=[];
const playing=()=>!!G&&!G.over&&!paused&&!(G.count>0)&&started;
function pic(c,side,key,n){const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth||48,h=c.clientHeight||44;c.width=w*d;c.height=h*d;if(!K||!K.side[side][key])return;const q=K.side[side][key],f=q.m[n],k=Math.min(w*d/f[2],h*d/f[3]),g=c.getContext('2d');g.drawImage(q.img,f[0],f[1],f[2],f[3],(w*d-f[2]*k)/2,h*d-f[3]*k,f[2]*k,f[3]*k)}
const el=(h,cls,html,f)=>{const b=document.createElement(h);b.className=cls;b.innerHTML=html;if(f)b.onclick=f;return b},set=(e,s)=>{if(e.textContent!==s)e.textContent=s};
const face=k=>LOOK[k][0]==='dragon'?0:6;
function buildUi(){
  const L=$('lcol'),A1=$('ua'),M=$('mid'),A2=$('ub'),R=$('rcol');for(const e of[L,A1,M,A2,R])e.replaceChildren();btns=[];if(!G)return;$('panel').className=me?'ally':'vil';
  if(me===0){
    const g=el('div','gold','<i class="pt"></i><span></span><small>points</small>');L.append(g);btns.push(()=>set(g.children[1],String(Math.floor(G.pts))));
    const st=el('div','','');st.id='strip';L.append(st);let sk='-';btns.push(()=>{const k=G.plan.join();if(k===sk)return;sk=k;st.replaceChildren();if(!k)st.append(el('span','','Compose ta vague'));const c={};for(const u of G.plan)c[u]=(c[u]||0)+1;for(const u in c){const b=el('button','chip','<canvas></canvas><b>'+c[u]+'</b>',()=>act('x',u));b.title='Retirer';st.append(b);pic(b.firstChild,1,LOOK[u][1],face(u))}});
    const re=el('button','b','↻ Même vague',()=>act('re'));L.append(re);btns.push(()=>re.disabled=!playing()||!G.prev||G.wave>=SG.WAVES);
    const SIGN={sap:'💣',pil:'💰',giv:'❄️',lich:'💀',cham:'💚',champ:'🛡️',wyv:'🪽',drag:'🪽',ogre:'🔨',cata:'🎯',loup:'⚡',chev:'⚡',arc:'🏹'};
    VK.forEach((k,i)=>{const D=V[k],b=el('button','b u',`<canvas></canvas><em>${SIGN[k]||''}</em><b>${D.name}</b><span class="p"></span>`,()=>{tip={s:D.name+' : '+D.txt,t:3};act('u',k)});b.title=D.txt;b.onpointerenter=e=>{if(e.pointerType==='mouse')tip={s:D.name+' : '+D.txt,t:9}};b.onpointerleave=()=>{if(tip&&tip.t>3)tip=null};(i<8?A1:A2).append(b);pic(b.firstChild,1,LOOK[k][1],face(k));btns.push(()=>{const lock=D.w>G.wave;b.classList.toggle('lock',lock);set(b.lastChild,lock?'🔒'+(D.w+1):String(D.p));b.disabled=!playing()||lock||G.pts<D.p||G.wave>=SG.WAVES})});
    for(const i of[1,2]){const b=el('button','b act red',(i===1?'▲ Haut':'▼ Bas'),()=>act('goal',i));M.append(b);btns.push(()=>{b.classList.toggle('sel',G.goal===i);b.disabled=!playing()||!G.al[i].alive})}
    const go=el('button','b act go2','Lâcher la vague<small></small>',()=>act('go'));M.append(go);btns.push(()=>{set(go.lastChild,G.wave>=SG.WAVES?'dernière vague lancée':'sinon départ dans '+Math.max(0,Math.ceil(G.next))+' s');go.disabled=!playing()||!G.plan.length});
    MAPS[G.map.key].ev.forEach((k,i)=>{const b=el('button','b evt',`${{crue:'🌊',brume:'🌫️',meteo:'☄️',seisme:'💥',blizz:'❄️',morts:'⚰️'}[k]} ${EV[k].name}<small>${EV[k].txt}</small><i class="cd"></i>`,()=>act('ev',i));R.append(b);btns.push(()=>{const c=G.evcd[i];b.lastChild.style.width=c>0?(1-c/SG.EVCD)*100+'%':'0';b.disabled=!playing()||c>0||G.evlock>0})});
    return}
  const a=()=>G.al[me],lv=k=>!!(a().lv>>AK.indexOf(k)&1),open=k=>!SG.UNLOCK[k]||!!(a().tech>>TKEYS.indexOf(SG.UNLOCK[k])&1);
  const g=el('div','gold','<i class="coin"></i><span></span><i class="log"></i><span></span>');L.append(g);btns.push(()=>{set(g.children[1],String(Math.floor(a().gold)));set(g.children[3],String(Math.floor(a().wood)))});
  const hv=el('div','seg','');HARV.forEach((n,i)=>{const b=el('button','b',n,()=>act('h',i));hv.append(b);btns.push(()=>b.classList.toggle('on',a().harv===i))});L.append(hv);
  const gb=el('button','b',`Donner ${SG.GIFT} or<small>à ${esc(nameOf(3-me))}</small>`,()=>act('gift'));L.append(gb);btns.push(()=>gb.disabled=!playing()||a().gold<10);
  AK.forEach((k,i)=>{const D=A[k],TC=SG.TECHC[SG.UNLOCK[k]],T=TC&&{g:TC[0],w:TC[1]},o=open(k),w=el('div','unit',''),b=el('button','b u',`<canvas></canvas><b>${D.name}</b><span class="c">${o?D.g:T.g}${(o?D.wd:T.w)?'<i>'+(o?D.wd:T.w)+'</i>':''}</span><em></em>`,()=>act(o?'u':'t',k));w.append(b);if(!o)b.classList.add('lock');(i<4?A1:A2).append(w);
    pic(b.firstChild,0,skinOf(K||{side:[{}]},0,k,{kk:k,own:me,lv:lv(k),id:-1}),face(k));const n=b.lastChild;btns.push(()=>{b.disabled=!playing()||a().gold<(o?D.g:T.g)||a().wood<(o?D.wd:T.w)||o&&G.pop>=SG.CAPA;set(n,o?(a().q[i]?'+'+a().q[i]:''):'🔒')});
    if(o){const c=SG.LVC[k],up=el('button','b up',lv(k)?'★★':`▲ <span class="c">${c[0]}<i>${c[1]}</i></span>`,()=>act('l',k));up.title='Niveau 2';w.append(up);btns.push(()=>up.disabled=!playing()||lv(k)||a().gold<c[0]||a().wood<c[1])}});
  const c=SG.CASTLES[a().def+1],w=el('div','unit',''),cb=el('button','b u',`<canvas></canvas><b>Château</b><span class="c">${c?c.g+'<i>'+c.w+'</i>':'max'}</span>`,()=>act('c'));w.append(cb);A2.append(w);pic(cb.firstChild,0,'castle_'+me,Math.min(3,a().def+2));btns.push(()=>cb.disabled=!playing()||!c||!a().alive||a().gold<c.g||a().wood<c.w);
  for(const[k,n,s,cl]of[['def','🛡 Défendre','mon château','blue'],['aide','🤝 Aider','l\'autre château','green'],['atk','⚔ Attaquer','le portail','red']]){const b=el('button','b act '+cl,n+'<small>'+s+'</small>',()=>act('st',k));M.append(b);btns.push(()=>{b.classList.toggle('sel',a().stance===k);b.disabled=!playing()})}
  const f=el('button','b evt'+(arm==='pow'?' on':''),'☄️ Pluie de feu<small>'+(arm==='pow'?'touche la carte':'où tu veux')+'</small><i class="cd"></i>',()=>{arm=arm==='pow'?null:'pow';uiKey=''});R.append(f);btns.push(()=>{const q=a().rain;f.lastChild.style.width=q>0?(1-q/SG.RAIN.cd)*100+'%':'0';f.disabled=!playing()||q>0});
  const pp=el('div','muted pop','');R.append(pp);btns.push(()=>set(pp,G.pop+' / '+SG.CAPA+' troupes'));
}
function hud(){
  if(!G)return;const A0=me?G.al[me]:null,key=[me,A0?[A0.tech,A0.lv,A0.def]:'',arm,!!K,PH.key,names.join(),G.map.key,!!(K&&K.side[0].mage2_1)].join('|');if(key!==uiKey){uiKey=key;buildUi()}
  for(const f of btns)f();for(const i of[1,2]){const a=G.al[i];$('hp'+i).style.width=a.hp/a.max*100+'%';set($('nm'+i),nameOf(i)+(i===me?' (toi)':''))}$('hp0').style.width=G.ph/SG.HPP*100+'%';set($('nm0'),nameOf(0)+(me===0?' (toi)':''));
  const last=G.wave>=SG.WAVES;set($('clock'),fmt(Math.max(0,Math.ceil(G.next))));set($('wv'),last?'Tenez bon !':'Vague '+(G.wave+1)+' / '+SG.WAVES);$('clock').classList.toggle('last',last||G.next<6);
}
function act(a,v,w){if(!playing())return false;if(net.role==='guest'){send(net.conn,{k:'c',a,v,w});if(a==='u')sfx('spawn');return true}const ok=SG.act(me,a,v,w);if(ok&&(a==='u'||a==='st'||a==='goal'))sfx('spawn');return ok}
cv.onpointermove=e=>{mouse=[e.offsetX/cv.clientWidth*W,e.offsetY/cv.clientHeight*H]};cv.onpointerleave=()=>mouse=null;
cv.onclick=e=>{if(!playing())return;const x=e.offsetX/cv.clientWidth*W,y=e.offsetY/cv.clientHeight*H;if(me&&arm==='pow'){if(act('pow',x,y))arm=null;uiKey=''}else if(me){let p=null,d=44;for(const o of G.piles){const q=hyp(o.x-x,o.y-6-y);if(q<d){d=q;p=o}}if(p&&act('pile',p.id)){sfx('spawn');fx({k:'ring',x:p.x,y:p.y,r:40,life:.5,max:.5,col:COL[me]})}}else if(!me&&x<300)act('goal',y<MID?1:2)};
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;const d=/^(Digit|Numpad)(\d)$/.exec(e.code),k=e.key.toLowerCase();
  if(k==='escape'||k==='p'){if(arm){arm=null;uiKey=''}else pause()}
  else if(me===0){if(d)act('u',VK[(+d[2]+9)%10]);else if(k==='arrowup'||k==='arrowdown'){act('goal',k==='arrowup'?1:2);e.preventDefault()}else if(k==='enter'){act('go');e.preventDefault()}else if(k==='backspace')act('x');else if(k==='e')act('ev',0);else if(k==='r')act('ev',1)}
  else if(d&&+d[2]>=1&&+d[2]<=7){const u=AK[+d[2]-1],a=G&&G.al[me];if(a)act(e.shiftKey?'l':!SG.UNLOCK[u]||a.tech>>TKEYS.indexOf(SG.UNLOCK[u])&1?'u':'t',u)}else if(k==='d')act('st','def');else if(k==='s')act('st','aide');else if(k==='a')act('st','atk');else if(k===' '){arm=arm==='pow'?null:'pow';uiKey='';e.preventDefault()}});
/* ---- réseau : un hôte, jusqu'à deux invités ---- */
window.jeuOccupe=()=>!!net.role;
const PRE='triade-siege2-',VERSION=4,SNAP=.066,DELAY=.14,TIMEOUT=7000;
const PEER_OPTS=window.PEER_OPTS||{config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}],sdpSemantics:'unified-plan'}};
const net={role:null,peer:null,conn:null,code:'',me:'',token:'',last:0,left:'',joined:false,retry:0,msg:'',snaps:[],rt:0,acc:0};
/* places : {name,token,conn,last,host} ou null = ordi */
let seats=[null,null,null],names=['Ordi','Ordi','Ordi'],started=false,mapKey='vallee',paused=false,pauseBy='',results=[],card='';
const nameOf=i=>names[i],cleanName=(n,d)=>(typeof n==='string'?n.trim().slice(0,14):'')||d,now=()=>performance.now();
const send=(c,m)=>{if(c&&c.open)try{c.send(m)}catch(e){console.warn(e)}},live=s=>!!s&&(s.host||s.conn&&s.conn.open&&now()-s.last<TIMEOUT);
const guests=()=>seats.filter(s=>s&&!s.host);
function myName(d){const n=cleanName($('name').value,'');try{localStorage.triadeName=n}catch(e){}return n||d}
function newPeer(id){if(typeof Peer==='undefined'){net.msg='Le module réseau ne s\'est pas chargé. Recharge la page.';return null}const p=id?new Peer(id,PEER_OPTS):new Peer(PEER_OPTS);net.peer=p;p.on('disconnected',()=>setTimeout(()=>{if(net.peer===p&&!p.destroyed&&p.disconnected)p.reconnect()},1000));return p}
function sync(){names=seats.map(s=>s?s.name+(live(s)?'':' (ordi)'):'Ordi');me=seats.findIndex(s=>s&&s.host);for(const s of guests())send(s.conn,{k:'room',names,you:seats.indexOf(s),started,results,code:net.code,map:mapKey});drawSeats()}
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
  SG.make(++n0,mapKey);started=true;paused=false;reset();sync();
}
function reset(){S.fx=[];S.units=[];HURT.clear();POSE.clear();arm=null;uiKey='';banner=null;shake=0;net.snaps=[];shStatic=''}
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;let out=[];
function snapshot(){const s=SG.S;const m={k:'s',n:s.n,mp:[s.key,s.seed],t:r2(s.t),c:r2(s.count),p:paused?pauseBy||'?':0,o:s.over?s.win:-1,ph:Math.ceil(s.ph),pt:r1(s.pts),wv:s.wave,nx:r1(s.next),pl:s.plan.map(k=>VK.indexOf(k)),pv:s.prev.length?1:0,gl:s.goal,et:Object.fromEntries(Object.entries(s.evt).map(([k,v])=>[k,r1(v)])),ec:s.evcd.map(r1),el:r1(s.evlock),nd:s.nodes,pi:s.piles.map(p=>[p.id,p.x,p.y,p.n,p.z,r1(p.t)]),wf:s.well.full?1:0,
  a:s.al.slice(1).map(a=>[Math.floor(a.gold),Math.floor(a.wood),a.tech,a.lv,a.def,Math.ceil(a.hp),a.max,a.alive?1:0,a.stance,a.harv,r1(a.rain),AK.map(k=>a.train.reduce((n,q)=>n+(q[0]===k),0))]),
  u:s.units.filter(u=>!(u.hide>0)).map(u=>[u.id,KD.indexOf(u.k),r1(u.x),r1(u.y),Math.ceil(u.hp),Math.ceil(u.max),u.face,r2(Math.max(0,u.atk)),r2(Math.max(0,u.cd)),(u.working?1:0)|(u.stun>0?2:0)|(u.shield?4:0)|(u.scared?8:0)|(u.run>90?16:0)|(lvl(u)?32:0)|(u.uni?64:0)|(u.cold>0?128:0),u.own,u.carry]),pp:[0,SG.count(1),SG.count(2)],e:out.slice(-140)};out=[];return m}
const lvl=u=>u.own&&AK.includes(u.k)&&!!(SG.S.al[u.own].lv>>AK.indexOf(u.k)&1);
function join(code){code=(code||'').toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4){$('code').focus();return}net.role='guest';net.code=code;net.left='';net.joined=false;net.me=myName('Invité');net.msg='Recherche du salon '+code+'...';try{net.token=sessionStorage.triadeToken||(sessionStorage.triadeToken=crypto.getRandomValues(new Uint32Array(2)).join('-'))}catch(e){net.token=net.token||String(Math.random())}dial()}
const gLive=()=>!!(net.conn&&net.conn.open&&now()-net.last<TIMEOUT);
function dial(){if(net.role!=='guest'||net.left)return;net.retry=now()+12000;let p=net.peer;
  if(!p||p.destroyed){p=newPeer();if(!p)return;p.on('error',e=>{if(net.peer!==p)return;net.msg=e.type==='peer-unavailable'?'Salon '+net.code+' introuvable pour l\'instant. Vérifie le code. Je réessaie...':'Problème de réseau ('+e.type+'). Je réessaie...';net.retry=Math.min(net.retry,now()+2500)});p.on('open',()=>{if(net.peer===p&&!gLive())link(p)});return}
  if(p.disconnected){p.reconnect();return}if(p.open)link(p)}
function link(p){const old=net.conn,c=p.connect(PRE+net.code,{reliable:true,serialization:'json'});if(!c)return;net.conn=c;if(old)old.close();
  c.on('open',()=>{if(net.conn!==c)return;net.last=now();c.send({k:'hello',v:VERSION,token:net.token,name:net.me})});
  c.on('data',m=>{if(net.conn!==c||net.role!=='guest'||!m)return;net.last=now();
    if(m.k==='room'){net.joined=true;names=m.names;if(me!==m.you)uiKey='';me=m.you;started=m.started;results=m.results;mapKey=m.map;drawSeats()}
    else if(m.k==='full')net.left=m.m;else if(m.k==='bye')net.left='L\'hôte a fermé le salon.';else if(m.k==='s')onSnap(m)});
  c.on('close',()=>{if(net.conn===c){net.last=-1e9;net.retry=Math.min(net.retry,now()+1500)}})}
function onSnap(m){
  if(!G||G.n!==m.n||net.fresh){reset();net.fresh=false;net.rt=m.t;G={n:m.n,tow:[]}}
  if(!G.map||G.map.key!==m.mp[0]||G.map.seed!==m.mp[1])G.map=SG.genMap(m.mp[0],m.mp[1]);
  Object.assign(G,{t:m.t,count:m.c,over:m.o>=0,win:m.o,ph:m.ph,pts:m.pt,wave:m.wv,next:m.nx,plan:m.pl.map(i=>VK[i]),prev:m.pv,goal:m.gl,evt:m.et,evcd:m.ec,evlock:m.el,wf:!!m.wf,piles:m.pi.map(p=>({id:p[0],x:p[1],y:p[2],n:p[3],z:p[4],t:p[5]})),pop:m.pp[me],al:[null,...m.a.map(a=>({gold:a[0],wood:a[1],tech:a[2],lv:a[3],def:a[4],hp:a[5],max:a[6],alive:!!a[7],stance:a[8],harv:a[9],rain:a[10],q:a[11]}))]});S.nodes=m.nd;paused=!!m.p;pauseBy=m.p||'';net.snaps.push(m);if(net.snaps.length>40)net.snaps.shift()}
function view(u){const k=KD[u.i],L=LOOK[k];return Object.assign(u,{kk:k,side:u.own?0:1,type:L[0],z:L[2],hitT:0,moving:true,walk:S.t*9,run:u.run?99:0,working:k==='peon'?u.working:(k==='gob'||k==='sap')&&u.atk>0})}
function guestStep(dt){
  const Q=net.snaps;if(!Q.length||!G)return;const L=Q[Q.length-1],run=!paused&&!G.over&&!(G.count>0),target=run?L.t-DELAY:L.t;if(run)net.rt+=dt;const err=target-net.rt;net.rt+=Math.abs(err)>.7?err:err*Math.min(1,dt*(run?3:12));net.rt=Math.min(net.rt,L.t);S.t=Math.max(0,net.rt);
  for(const s of Q)if(s.t<=net.rt+.001&&s.e.length){for(const e of s.e)play(e);s.e=[]}
  while(Q.length>2&&Q[1].t<=net.rt)Q.shift();const a=Q[0],b=Q[1]&&Q[0].t<=net.rt?Q[1]:a,k=b.t>a.t?clamp((net.rt-a.t)/(b.t-a.t),0,1):1,el=Math.max(0,net.rt-a.t),mix=(x,y)=>x+(y-x)*k,B=new Map(b.u.map(u=>[u[0],u]));
  S.units=[];for(const u of a.u){const v=B.get(u[0]);if(v)S.units.push(view({id:u[0],i:u[1],x:mix(u[2],v[2]),y:mix(u[3],v[3]),hp:v[4],max:v[5],face:v[6],atk:u[7]-el,cd:u[8]-el,working:v[9]&1,stun:v[9]&2?.3:0,shield:!!(v[9]&4),scared:!!(v[9]&8),run:v[9]&16,lv:v[9]&32?1:0,uni:v[9]&64,cold:v[9]&128,own:v[10],carry:v[11]}))}
}
function hostView(){const s=SG.S;G=s;G.wf=s.well.full;G.pop=me?SG.count(me):0;S.nodes=s.nodes;for(const i of[1,2])s.al[i].q=AK.map(k=>s.al[i].train.reduce((n,q)=>n+(q[0]===k),0));S.t=s.t;S.units=s.units.filter(u=>!u.dead&&!(u.hide>0)).map(u=>view({id:u.id,i:KD.indexOf(u.k),x:u.x,y:u.y,hp:u.hp,max:u.max,face:u.face,atk:u.atk,cd:Math.max(0,u.cd),working:u.working,stun:u.stun,shield:u.shield,scared:u.scared,run:u.run>90,lv:lvl(u)?1:0,uni:u.uni,cold:u.cold>0,own:u.own,carry:u.carry}))}
let ended=0;
function advance(){
  const t=now();let dt=Math.min((t-lastSim)/1000,1);lastSim=t;if(net.role!=='host'||!started)return;const nd=dt;
  if(!paused)while(dt>1e-6&&!SG.S.over){const h=Math.min(dt,1/40);SG.step(h);for(const i of[1,2])SG.S.al[i].team=live(seats[3-i]);for(const i of[0,1,2])if(!live(seats[i]))SG.bot(i,h);dt-=h}
  if(SG.S.ev.length){for(const e of SG.S.ev)play(e);out.push(...SG.S.ev);SG.S.ev=[]}
  if(SG.S.over&&ended!==SG.S.n){ended=SG.S.n;results.push({v:nameOf(0),w:SG.S.win===0,t:SG.S.t,wv:SG.S.wave,p:SG.S.ph<=0?1:0});results=results.slice(-6);sync()}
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
  MUSIQUE.to(!net.role||net.left?'':!started?'salon':G&&G.over?'fin':G&&G.wave>=SG.WAVES?'final':G?'jeu':'salon',G&&G.map?G.map.seed+G.n:0);MUSIQUE.pause(started&&paused&&!(G&&G.over));
  let c='';if(!net.role)c='home';else if(net.left)c='left';else if(net.role==='guest'&&!net.joined)c='join';else if(net.role==='guest'&&!gLive())c='lost';else if(!started)c='room';else if(G&&G.over)c='end';else if(paused)c='pause';
  $('joinMsg').textContent=net.msg;$('leftMsg').textContent=net.left;$('roomMsg').textContent=net.role==='host'?net.msg:'L\'hôte lance la partie. Touche une place libre pour changer de rôle.';if(c==='pause')$('pauseMsg').textContent=pauseBy===net.me?'Tu as mis la partie en pause.':pauseBy+' a mis la partie en pause.';
  if(c==='room'){const h=net.role==='host';$('startBtn').hidden=!h;$('codeBig').textContent=net.code;$('link').textContent=roomUrl();$('shareBtn').hidden=!navigator.share}
  if(c==='end'&&card!=='end')endCard();if(c==='end'){const h=net.role==='host';$('nextBtn').hidden=$('sameBtn').hidden=!h;$('endMsg').textContent=h?'':'L\'hôte lance la suite...'}
  if(c!==card){card=c;$('ov').hidden=!c;for(const n of CARDS)$(n).hidden=n!==c;if(c==='room'||c==='home')requestAnimationFrame(drawSeats)}
}
function endCard(){const w=G.win===0,mine=me===0?w:!w;$('endTitle').textContent=mine?'Victoire !':'Défaite';$('endText').textContent=w?`Les deux châteaux sont tombés à la vague ${G.wave}.`:G.ph<=0?'Les alliés ont détruit le portail !':`Les alliés ont survécu aux ${SG.WAVES} vagues.`;
  $('endTab').innerHTML=results.map(r=>`<tr><td>Méchant : ${esc(r.v)}</td><td>${r.w?'gagne, vague '+r.wv+' ('+fmt(r.t)+')':r.p?'portail détruit en '+fmt(r.t):'repoussé'}</td></tr>`).join('')}
function scene(c,i){const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth;if(!w||!K)return;const h=w*120/220;c.width=w*d;c.height=h*d;const g=c.getContext('2d'),k=w*d/220;g.setTransform(k,0,0,k,0,0);g.drawImage(BG,(i===0?1000:i===1?330:330)*2,(i===0?212:i===1?48:296)*2,i===0?400:520,i===0?218:284,0,0,220,120);
  if(i===0){skinPut(g,K,0,'portail',2,142,112,false,.68);skinPut(g,K,1,'ogre',8,70,112,true,.95);skinPut(g,K,1,'peon_o',1,28,114,true,.9)}else{skinPut(g,K,0,'castle_'+i,2,128,112,false,.72);skinPut(g,K,0,'grunt_'+i,8,168,110,false,1.05);skinPut(g,K,0,'archer_'+i,6,198,106,false,.95)}}
function drawSeats(){
  const txt=['Répartis tes points, lâche tes vagues.','Récolte, recrute, défends, attaque.','Récolte, recrute, défends, attaque.'];$('maps').innerHTML='';for(const k in MAPS){const b=el('button','b'+(k===mapKey?' on':''),MAPS[k].name+'<small>'+MAPS[k].ev.map(q=>EV[q].name).join(', ')+'</small>',()=>{if(net.role==='host'){mapKey=k;sync()}});b.disabled=net.role!=='host'&&k!==mapKey;$('maps').append(b)}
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
  if(!paused){for(const i of[0,1,2])hurt[i]-=dt;shake=Math.max(0,shake-dt);if(banner&&(banner.t-=dt)<=0)banner=null;if(tip&&(tip.t-=dt)<=0)tip=null;for(const f of S.fx)f.life-=dt;S.fx=S.fx.filter(f=>f.life>0)}
  $('panel').hidden=$('top').hidden=!started;$('panel').style.display=$('top').style.display=started?'':'none';
  layout();render();if(started)hud();cards();requestAnimationFrame(frame)}
$('hostBtn').onclick=()=>{audio();host()};$('joinBtn').onclick=()=>{audio();join($('code').value)};$('code').onkeydown=e=>{if(e.key==='Enter')$('joinBtn').click()};
$('startBtn').onclick=()=>{audio();start()};$('nextBtn').onclick=()=>start(true);$('sameBtn').onclick=()=>start();$('resumeBtn').onclick=pause;$('pb').onclick=pause;const NOTE=['♫','♪','✕ ♪'],mb=$('mb'),mbs=()=>{mb.textContent=NOTE[MUSIQUE.lv];mb.title='Musique : '+['forte','douce','coupée'][MUSIQUE.lv]};mb.onclick=()=>{MUSIQUE.volume();mbs()};mbs();document.querySelectorAll('[data-quit]').forEach(b=>b.onclick=quit);
$('copyBtn').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(roomUrl())}catch(e){ok=false;getSelection().selectAllChildren($('link'))}$('copyBtn').textContent=ok?'Copié !':'Fais Ctrl+C';setTimeout(()=>$('copyBtn').textContent='Copier le lien',2000)};
$('shareBtn').onclick=()=>navigator.share({title:'Triade : le Siège',text:'Viens jouer au Siège, à 2 contre 1 !',url:roomUrl()}).catch(()=>{});
try{$('name').value=localStorage.triadeName||''}catch(e){}
const rq=new URLSearchParams(location.search).get('r');if(rq){$('code').value=rq.toUpperCase().slice(0,4);$('joinBtn').classList.add('main');$('hostBtn').classList.remove('main');$('joinBtn').textContent='Rejoindre la partie'}
fit();loadArt().catch(e=>{console.error(e);$('homeMsg').textContent='Une image n\'a pas pu se charger. Recharge la page.'});
if(window.TRIADE_TEST)window.Q={net,resync:()=>sync(),get G(){return G},get me(){return me},get seats(){return seats},get names(){return names},get results(){return results},S,start,SG,act};
requestAnimationFrame(frame);
})();
