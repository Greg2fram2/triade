/* Habillage du jeu à base d'images. Une "peau" = 7 planches d'unités animées, 1 de châteaux (4 niveaux), 1 de décor.
   Le sol est dessiné ici, volontairement calme : c'est l'action qui doit se lire.
   Coordonnées d'une image : [x, y, largeur, hauteur, ancre x, ancre y] ; s = pixels par unité de jeu. */
const SKINS={data:{"a":{"s":2,"grunt":[[0,0,81,90,44.6,86.0],[83,0,79,92,43.7,87.3],[164,0,80,90,43.3,86.0],[246,0,79,90,42.4,85.6],[327,0,78,90,42.4,86.9],[407,0,80,89,43.3,85.6],[489,0,84,89,38.7,85.1],[575,0,90,92,45.9,87.7],[667,0,105,105,53.9,101.3],[774,0,104,80,51.8,75.5],[880,0,111,74,55.2,69.9],[993,0,83,96,37.6,92.1],[1078,0,93,93,48.5,89.1],[1173,0,100,86,60.5,81.6],[1275,0,101,74,60.9,70.3],[1378,0,103,69,51.5,64.6],[1483,0,113,55,56.6,51.1],[1598,0,116,48,57.9,44.1]],"archer":[[0,0,80,94,39.9,89.3],[82,0,82,94,43.4,89.8],[166,0,82,91,41.2,92.4],[250,0,82,93,40.3,88.9],[334,0,80,89,39.4,84.5],[416,0,82,89,41.6,84.9],[500,0,82,92,41.6,88.0],[584,0,82,94,38.6,90.2],[668,0,86,95,40.1,91.1],[756,0,106,97,42.7,93.2],[864,0,89,98,44.0,94.6],[955,0,83,92,41.8,88.4],[1040,0,92,97,50.8,92.8],[1134,0,88,96,51.9,92.4],[1224,0,86,86,49.9,82.3],[1312,0,92,84,46.2,80.1],[1406,0,107,64,53.7,60.0],[1515,0,125,46,62.6,42.1]],"cavalry":[[0,0,158,121,73.6,118.7],[160,0,161,121,76.9,117.3],[323,0,158,112,75.6,121.3],[483,0,162,123,74.3,118.0],[647,0,157,123,72.3,118.0],[806,0,150,123,68.3,118.7],[958,0,164,128,71.3,124.3],[1124,0,147,128,72.9,124.3],[1273,0,150,129,73.6,124.3],[1425,0,174,123,69.9,119.0],[1601,0,140,129,67.3,124.3],[0,131,162,127,71.3,123.6],[164,131,156,121,81.9,117.3],[322,131,160,157,52.7,153.1],[484,131,160,117,82.9,113.4],[646,131,184,73,91.8,69.0],[832,131,168,68,84.2,64.3],[1002,131,175,65,87.5,61.0]],"catapult":[[0,0,135,102,62.8,98.0],[137,0,135,102,62.2,98.0],[274,0,135,102,62.5,98.0],[411,0,134,102,61.9,98.0],[547,0,134,102,61.9,98.0],[683,0,135,102,62.2,98.0],[820,0,135,102,62.5,98.0],[957,0,134,107,62.2,103.5],[1093,0,135,128,62.5,124.2],[1230,0,145,106,62.5,100.2],[1377,0,134,130,61.9,125.9],[1513,0,135,102,62.2,98.0],[1650,0,135,101,62.2,97.5],[0,132,140,105,63.6,100.7],[142,132,144,101,67.7,97.5],[288,132,148,89,74.2,85.4],[438,132,147,78,73.7,74.5],[587,132,148,67,74.2,63.0]],"dragon":[[0,0,200,144,94.5,76.4],[202,0,197,118,91.3,49.8],[401,0,192,95,91.1,26.8],[595,0,195,115,94.5,26.1],[792,0,195,97,96.5,30.5],[989,0,197,137,97.0,68.3],[1188,0,194,141,92.3,71.0],[1384,0,190,140,90.6,70.2],[1576,0,190,135,93.3,71.7],[0,146,195,132,96.0,68.8],[197,146,195,129,98.7,65.8],[394,146,195,135,97.8,71.7],[591,146,183,143,81.7,139.4],[776,146,196,123,98.4,119.5],[974,146,160,135,107.6,130.6],[1136,146,177,124,88.7,120.2],[1315,146,196,95,98.0,90.6],[1513,146,196,72,98.0,67.7]],"mage":[[0,0,82,108,42.4,103.1],[84,0,83,107,43.3,102.7],[169,0,84,104,42.0,101.3],[255,0,86,104,44.6,100.0],[343,0,76,105,38.4,101.3],[421,0,80,107,39.8,102.2],[503,0,82,105,35.1,100.2],[587,0,86,103,37.3,98.9],[675,0,89,107,37.5,102.9],[766,0,88,122,38.7,117.9],[856,0,101,101,38.4,97.1],[959,0,82,103,34.2,98.9],[1043,0,82,109,43.5,105.1],[1127,0,95,108,51.9,103.8],[1224,0,87,91,36.2,87.0],[1313,0,102,84,50.8,79.9],[1417,0,133,65,66.5,60.5],[1552,0,145,52,72.6,48.1]],"peon":[[0,0,62,75,34.1,70.8],[64,0,62,74,34.5,70.5],[128,0,62,75,35.4,70.8],[192,0,62,74,36.1,69.8],[256,0,62,73,38.4,69.5],[320,0,62,73,39.0,69.2],[384,0,75,71,34.1,67.4],[461,0,66,73,26.9,68.7],[529,0,66,85,32.8,80.8],[597,0,76,70,30.5,65.7],[675,0,80,64,33.2,60.5],[757,0,74,71,30.2,67.1],[833,0,64,71,26.3,66.6],[899,0,63,70,25.0,66.2],[964,0,64,71,25.3,66.6],[1030,0,64,70,25.9,65.3],[1096,0,64,69,25.6,64.9],[1162,0,64,70,25.9,65.9],[1228,0,62,74,29.5,69.0],[1292,0,59,73,27.6,69.0],[1353,0,59,66,29.5,69.0],[1414,0,59,73,29.2,68.7],[1475,0,59,72,28.2,68.7],[1536,0,59,74,26.9,69.0]],"castle":[[0,0,314,334,326.4,336.5],[316,0,324,334,328.1,336.5],[642,0,336,343,332.0,339.3],[980,0,346,345,338.1,339.3]],"decor":[[0,0,154,128,77.0,124],[156,0,147,119,73.5,115],[305,0,182,156,91.0,152],[489,0,157,100,78.5,96],[648,0,117,128,58.5,124],[767,0,127,156,63.5,152],[896,0,124,100,62.0,96],[1022,0,154,108,77.0,104],[1178,0,123,144,61.5,140],[1303,0,123,144,61.5,140],[1428,0,48,64,24.0,60],[1478,0,120,63,60.0,59]]}},cache:{},cur:null,names:['grunt','archer','cavalry','catapult','dragon','mage','peon','castle','decor']};
/* couleur d'équipe : les bleus francs passent au rouge ; eau, pierre et chapeau violet ne bougent pas */
function skinRed(img){
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const D=g.getImageData(0,0,c.width,c.height),d=D.data;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i],v=d[i+1],b=d[i+2],mn=Math.min(r,v),k=b-mn;if(b<v||b<r||k<18||k<b*.22||v-r>k*.62||r>v+k*.3)continue;
    d[i]=Math.min(255,b*.98+4);d[i+1]=mn+(v-mn)*.36;d[i+2]=mn+(r-mn)*.3}
  g.putImageData(D,0,0);return c;
}
/* version éteinte pour les corps au sol : on ne les confond pas avec les vivants */
function skinDead(img){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(52,42,30,.52)';g.fillRect(0,0,c.width,c.height);return c}
function skinLoad(k){
  if(SKINS.cache[k])return SKINS.cache[k];const M=SKINS.data[k],K={k,s:M.s,M,img:[{},{},{},{}]};
  return SKINS.cache[k]=Promise.all(SKINS.names.map(n=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{K.img[0][n]=i;K.img[1][n]=n==='decor'?i:skinRed(i);if(n!=='decor'&&n!=='castle'){K.img[2][n]=skinDead(i);K.img[3][n]=skinDead(K.img[1][n])}ok()};i.onerror=no;i.src='skins/'+k+'-'+n+'.webp?v=1'}))).then(()=>K,e=>{delete SKINS.cache[k];throw e});
}
/* dessine l'image n de la planche p, pieds en (x,y) */
function skinPut(c,K,side,p,n,x,y,flip,z=1,rot=0,sy=1){
  if(p==='catapult')flip=!flip; /* sa planche regarde à gauche */
  const f=K.M[p][n],k=z/K.s;c.save();c.translate(x,y);if(flip)c.scale(-1,1);if(rot)c.rotate(rot);if(sy!==1)c.scale(1,sy);
  c.drawImage(K.img[side][p],f[0],f[1],f[2],f[3],-f[4]*k,-f[5]*k,f[2]*k,f[3]*k);c.restore();
}
/* ombre portée : la lumière vient d'en haut à gauche */
function skinShade(c,x,y,rx,ry=rx*.34,a=.3){c.fillStyle='rgba(18,14,8,'+a+')';c.beginPath();c.ellipse(x+rx*.35,y,rx,ry,0,0,7);c.fill()}
/* image d'animation : 0-5 marche, 6-11 attaque, 12-17 mort */
function skinFrame(t,u){
  const a=u.atk,cy=(w,n)=>((Math.floor(w)%n)+n)%n;
  if(t==='peon')return u.scared?18+cy(u.walk*.75,6):u.working?6+cy(S.t*8+u.id*1.7,6):(u.carry===1?12:0)+(u.moving?cy(u.walk*.62,6):0);
  if(t==='dragon')return a>0?(a>.27?7:a>.06?9:10):cy(S.t*9+u.id*2.3,6);
  if(t==='mage')return a>0?8+cy(S.t*7,2):u.moving?cy(u.walk*.5,6):6;
  if(t==='catapult'){const el=TYPES.catapult.cd-u.cd;if(u.cd>0){if(a>.2)return 8;if(el<1.15)return 10;if(!u.moving&&u.cd>.45)return 11}return u.moving?cy(u.walk*.5,6):6}
  if(a>0)return t==='archer'?(a>.14?10:11):t==='grunt'?(a>.24?9:a>.08?10:11):(a>.24?8:a>.1?9:10);
  if(u.moving)return cy(u.walk*(t==='cavalry'?.78:.6),6);
  const w=t==='archer'?.45:.26;if(u.cd>0&&u.cd<w&&!u.shield)return t==='archer'?9-Math.min(2,Math.floor(u.cd/w*3)):8-Math.min(1,Math.floor(u.cd/w*2));
  return 6;
}
/* au corps à corps, on écarte un peu les figurines à l'écran : la partie, elle, ne change pas */
const skinOff=new Map();let skinSweep=0;
function skinUnit(c,K,u,z){
  const t=u.type,sd=u.side,fl=u.face<0,f=skinFrame(t,u),melee=t==='grunt'||t==='cavalry',eng=melee&&!u.moving&&(u.atk>0||u.cd>.02)&&!u.shield;
  let o=skinOff.get(u.id)||0;o+=((eng?(t==='cavalry'?-13:-8):0)-o)*.18;skinOff.set(u.id,o);if(++skinSweep>4000){skinSweep=0;const live=new Set(S.units.map(q=>q.id));for(const k of skinOff.keys())if(!live.has(k))skinOff.delete(k)}
  let x=u.x+o*u.face,y=u.y+8;const big=t==='catapult'||t==='cavalry',R=big?21:t==='dragon'?22:t==='peon'?8:12;
  if(u.atk>.2&&melee)x+=u.face*(u.atk-.2)*40;                 /* élan du coup */
  if(u.hitT>0&&!u.shield)x-=u.face*3;                          /* recul du coup reçu */
  if(t==='dragon'){const b=Math.sin(S.t*9+u.id*2.3)*3;skinShade(c,u.x,u.y+8,24,7,.24);y=u.y-FLY-4-b;x-=u.face*8}else skinShade(c,x,y-1,R);
  /* socle de couleur : on sait tout de suite à qui est l'unité */
  if(t!=='peon'){c.globalAlpha=.34;c.fillStyle=TEAM[sd].main;c.beginPath();c.ellipse(t==='dragon'?u.x:x,u.y+7,R*.92,R*.32,0,0,7);c.fill();const l2=isLv2(S.sides[sd],t);c.globalAlpha=l2?1:.8;c.strokeStyle=l2?'#ffd34d':TEAM[sd].light;c.lineWidth=l2?2:1;c.stroke();c.globalAlpha=1}
  const run=t==='cavalry'&&u.run>90;if((run||t==='grunt'&&u.atk>.3)&&Math.random()<(run?.5:.6))S.fx.push({k:'du',x:x-u.face*(run?14:-12),y:y-1,vx:-u.face*(run?22:-10),life:.45,max:.45,r:3+Math.random()*3});
  skinPut(c,K,sd,t,f,x,y,fl,z,t==='cavalry'&&run?-.03:0);
  if(u.hitT>0){c.globalCompositeOperation='lighter';c.globalAlpha=.3;skinPut(c,K,sd,t,f,x,y,fl,z);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  if(t==='peon'&&u.carry===2)for(const[a,b,k]of[[-10,-22,0],[-9,-18,1],[-11,-26,2]]){c.lineCap='round';c.strokeStyle='#3c2412';c.lineWidth=5.4;c.beginPath();c.moveTo(x-9,y+b);c.lineTo(x+9,y+b+1);c.stroke();c.strokeStyle=k===2?'#b47a42':'#96602f';c.lineWidth=3.6;c.stroke()}
  if(u.shield){const sx=x+u.face*15,g=.55+.2*Math.sin(S.t*5+u.id);c.strokeStyle='rgba(255,246,214,'+g+')';c.lineWidth=2.6;c.beginPath();c.ellipse(sx-u.face*8,y-17,13,20,0,u.face>0?-1:Math.PI-1,u.face>0?1:Math.PI+1);c.stroke()}
}
function skinCorpse(c,K,f){const el=f.max-f.life,t=f.type,q=t==='dragon'?Math.min(1,el*2.2):1,n=12+Math.min(5,Math.floor(el*(t==='dragon'?7:9)));skinShade(c,f.x,f.y+7,t==='grunt'||t==='archer'?15:26,5,.22);skinPut(c,K,f.side+(el>.75?2:0),t,n,f.x,f.y+8-(t==='dragon'?(1-q*q)*FLY:0),f.face<0)}
/* petites scènes du menu */
function skinMini(c,K,t,side,x,y,face,walk,atk,z=1,o={}){skinShade(c,x,y+5*z,(t==='cavalry'||t==='catapult'?20:11)*z);skinPut(c,K,side,t,skinFrame(t,{type:t,id:1,atk,walk,moving:!!walk,cd:0,carry:0,face,...o}),x,y+7*z,face<0,z*.92)}
function skinIcon(c,K,t,sz){const f=K.M[t][t==='dragon'?0:t==='grunt'?6:t==='archer'?9:6],k=Math.min((sz+2)/f[2],(sz+2)/f[3]);c.drawImage(K.img[0][t],f[0],f[1],f[2],f[3],(sz-f[2]*k)/2,sz-f[3]*k+1,f[2]*k,f[3]*k)}
function skinCastleIcon(cv,K,lv,side=0){const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth||34;cv.width=cv.height=w*d;const c=cv.getContext('2d'),f=K.M.castle[lv],k=w*d/Math.max(f[2],f[3]);c.drawImage(K.img[side].castle,f[0],f[1],f[2],f[3],(w*d-f[2]*k)/2,w*d-f[3]*k,f[2]*k,f[3]*k)}
/* ---- décor ---- */
const DEC={mine:0,spent:1,grove:2,stumps:3,tree:4,pine:5,rock:6,bush:7,well:8,gold:9,reed:10,flat:11};
function skinNode(c,K,n,amt){const g=n.k==='g',f=Math.max(0,Math.min(1,amt/(n.amt||1))),z=n.r/27;skinShade(c,n.x,n.y+n.r*.72,n.r*1.3,n.r*.4,.26);if(!g&&amt>0&&S.units.some(u=>u.type!=='peon'&&Math.abs(u.x-n.x)<n.r*1.25&&u.y<n.y+8&&u.y>n.y-62))c.globalAlpha=.55;skinPut(c,K,0,'decor',amt<=0?(g?DEC.spent:DEC.stumps):g?DEC.mine:DEC.grove,n.x,n.y+n.r*.95,n.x>600,z*(g||amt<=0?1:.76+.24*f));c.globalAlpha=1}
function skinRock(c,K,o){skinShade(c,o.x,o.y+o.r*.7,o.r*1.25,o.r*.45);skinPut(c,K,0,'decor',DEC.rock,o.x,o.y+o.r*.95,o.x>600,o.r/19)}
function skinBush(c,K,o,busy){skinShade(c,o.x,o.y+o.r*.7,o.r*1.15,o.r*.4);c.globalAlpha=busy?.6:1;skinPut(c,K,0,'decor',DEC.bush,o.x,o.y+o.r*.85,o.x>600,o.r/27);c.globalAlpha=1}
function skinWell(c,K,o,full){skinShade(c,o.x,o.y+15,27,9);
  if(full){const p=.5+.5*Math.sin(S.t*5),g=c.createRadialGradient(o.x,o.y-10,4,o.x,o.y-10,50);g.addColorStop(0,'rgba(255,210,80,'+(.5+.3*p)+')');g.addColorStop(1,'rgba(255,170,40,0)');c.fillStyle=g;c.fillRect(o.x-52,o.y-62,104,104)}
  skinPut(c,K,0,'decor',full?DEC.gold:DEC.well,o.x,o.y+21,false,.95)}
function skinBase(c,K,s){
  const b=s.base,L=s.i===0,sh=b.hitT>0?(Math.random()-.5)*3:0,x=(L?b.edge+16:b.edge-16)+sh,cx=L?74:W-74,y=MID+92;c.fillStyle='rgba(18,14,8,.3)';c.beginPath();c.ellipse(cx+14,y-32,92,38,0,0,7);c.fill();
  skinPut(c,K,s.i,'castle',s.def,x,y,!L);
  /* vitres qui vacillent, fumée des cheminées */
  if(Math.random()<.03)S.fx.push({k:'du',x:cx+(L?-38:38),y:y-104,vx:4,vy:-13,life:1.6,max:1.6,r:4,c:'rgba(230,228,220,'});
}
function skinDust(c,f){const a=f.life/f.max;f.x+=0;c.globalAlpha=1;c.fillStyle=(f.c||'rgba(205,180,140,')+(.55*a)+')';c.beginPath();c.arc(f.x+(f.vx||0)*(f.max-f.life),f.y+(f.vy||-7)*(f.max-f.life),f.r*(1.7-a*.7),0,7);c.fill()}
/* sol : aplats calmes, petits détails espacés ; moitié gauche puis reflet */
function skinBg(K,M,out){
  const HW=W/2,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},R=rng(M.seed^77),h=mk(HW*2,H*2),g=h.getContext('2d');g.scale(2,2);
  g.fillStyle='#4b7031';g.fillRect(0,0,HW,H);
  const blob=(q,x,y,r,k=9)=>{const p=[];for(let i=0;i<k;i++){const a=i/k*6.283,d=r*(.72+R()*.5);p.push([x+Math.cos(a)*d,y+Math.sin(a)*d*.6])}q.beginPath();for(let i=0;i<k;i++){const a=p[i],b=p[(i+1)%k];i?q.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2):q.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2)}q.quadraticCurveTo(p[0][0],p[0][1],(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2);q.fill()};
  for(let i=0;i<34;i++){g.fillStyle=i%2?'rgba(94,136,60,.34)':'rgba(52,86,36,.3)';blob(g,R()*HW,R()*H,26+R()*46)}
  const tuft=(x,y,s,col)=>{g.strokeStyle=col;g.lineWidth=1.5;g.lineCap='round';for(const a of[-.55,0,.5]){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+a*s*.4,y-s*.6,x+a*s,y-s);g.stroke()}};
  for(let i=0;i<120;i++)tuft(R()*HW,R()*H,3.5+R()*3,R()<.6?'rgba(130,172,80,.55)':'rgba(48,80,32,.6)');
  for(let i=0;i<16;i++){const x=R()*HW,y=R()*H;g.fillStyle=R()<.5?'#e9e4c8':'#e2c65a';for(let k=0;k<3;k++){g.beginPath();g.arc(x+R()*8,y+R()*5,1.1,0,7);g.fill()}}
  /* routes */
  const q1=R()*6,q2=R()*6,top=x=>MID-60+Math.sin(x*.02+q1)*9+Math.sin(x*.071+q2)*3,bot=x=>MID+60+Math.sin(x*.025+q2)*9+Math.sin(x*.063+q1)*3;
  const road=(e,col)=>{g.fillStyle=g.strokeStyle=col;g.lineCap='round';g.lineWidth=20+e*2;for(const n of M.nodes)if(n.x<HW){g.beginPath();g.moveTo(170,MID);g.quadraticCurveTo(n.x-50,MID,n.x,n.y+(n.y<MID?20:4));g.stroke()}
    g.beginPath();for(let x=0;x<=HW+8;x+=8)g.lineTo(x,top(x)-e);for(let x=HW+8;x>=0;x-=8)g.lineTo(x,bot(x)+e);g.closePath();g.fill()};
  road(4,'#5d5a30');road(1.5,'#7b6340');road(0,'#977a53');
  g.save();g.beginPath();for(let x=0;x<=HW+8;x+=8)g.lineTo(x,top(x));for(let x=HW+8;x>=0;x-=8)g.lineTo(x,bot(x));g.closePath();g.clip();
  for(let i=0;i<26;i++){g.fillStyle=i%2?'rgba(168,139,98,.32)':'rgba(120,95,62,.26)';blob(g,R()*HW,MID-50+R()*100,18+R()*36)}
  g.fillStyle='rgba(98,76,48,.42)';for(let i=0;i<46;i++){const x=R()*HW,y=MID-48+R()*96,a=(R()-.5)*.7;for(const k of[0,1]){g.beginPath();g.ellipse(x+k*8,y+(k?3.4:-1),2.6,1.4,a,0,7);g.fill()}} /* traces de pas */
  g.strokeStyle='rgba(104,82,52,.3)';g.lineWidth=2;for(const o of[-22,-14,16,24]){g.beginPath();for(let x=0;x<=HW;x+=20)g.lineTo(x,MID+o+Math.sin(x*.013+q1+o)*7);g.stroke()} /* ornières */
  for(let i=0;i<30;i++){const x=R()*HW,y=MID-54+R()*108,r=1.6+R()*2.6;g.fillStyle='rgba(70,54,34,.4)';g.beginPath();g.ellipse(x+1,y+1.2,r*1.2,r*.7,0,0,7);g.fill();g.fillStyle=R()<.5?'#b0a48e':'#a08f74';g.beginPath();g.ellipse(x,y,r*1.15,r*.7,0,0,7);g.fill()}
  g.restore();
  /* rivières : berge de sable, tranche sombre, eau en deux tons, courant */
  for(const v of M.rivers){if(v.x>HW)continue;const line=(o,w,col,j=0)=>{g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.lineCap='butt';g.beginPath();for(let y=-10;y<=H+10;y+=8)g.lineTo(riverX(v,y)+o+(j?Math.sin(y*.05+j)*j*.6:0),y);g.stroke()};
    line(0,v.w+17,'#5c6a34',3);line(0,v.w+12,'#cda968',2);line(0,v.w+4,'#8a6a3c');line(0,v.w,'#246f97');line(-1.5,v.w-7,'#2f86ae');line(-3,v.w*.4,'rgba(80,165,200,.3)');
    g.strokeStyle='rgba(206,236,244,.6)';g.lineCap='round';for(let i=0;i<46;i++){const y=R()*H,x=riverX(v,y)+(R()-.5)*(v.w-14);g.lineWidth=1+R()*.7;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+1.5,y+4,x+(riverX(v,y+9)-riverX(v,y)),y+8+R()*6);g.stroke()}
    for(let i=0;i<11;i++){const y=MID-50+i*10+R()*4,x=riverX(v,y)+(i%2?1:-1)*(3+R()*(v.w*.3));g.strokeStyle='rgba(214,240,246,.55)';g.lineWidth=1.3;g.beginPath();g.ellipse(x,y,9,4.6,0,0,7);g.stroke();g.fillStyle='#6b665c';g.beginPath();g.ellipse(x,y+1.4,7.4,3.9,0,0,7);g.fill();g.fillStyle='#a19a8b';g.beginPath();g.ellipse(x,y,7.2,3.5,0,0,7);g.fill()} /* gué */
    for(let i=0;i<9;i++){const y=R()*H;if(Math.abs(y-MID)<80)continue;const s=R()<.5?-1:1;skinPut(g,K,0,'decor',DEC.reed,riverX(v,y)+s*(v.w/2+3),y+4,s<0,.75+R()*.3)}}
  const wet=(x,y,m)=>M.rivers.some(v=>Math.abs(x-riverX(v,y))<v.w/2+m);
  for(const n of [...M.nodes,...(M.well?[M.well]:[])])if(n.x<=HW&&wet(n.x,n.y,14))for(const[e,col]of[[5,'#8a6a3c'],[3,'#cda968'],[-3,'#5a7f3b']]){g.fillStyle=col;g.beginPath();g.ellipse(n.x,n.y+14,38+e,17+e,0,0,7);g.fill()}
  /* lisière */
  const T=[];for(let i=0;i<30;i++)T.push([i/30*HW+R()*16,20+R()*17,1]);for(let i=0;i<24;i++)T.push([i/24*HW+R()*18,LB+72+R()*26,0]);
  for(const[x,y]of T.sort((a,b)=>a[1]-b[1]))if(!wet(x,y,18)&&!M.nodes.some(n=>Math.abs(n.x-x)<52&&y>n.y-14&&y<n.y+105||Math.abs(n.x-x)<46&&Math.abs(n.y-y)<40)){const c=R();skinShade(g,x,y,18,6,.24);skinPut(g,K,0,'decor',c<.42?DEC.tree:c<.72?DEC.pine:c<.9?DEC.bush:DEC.rock,x,y+3,R()<.5,c<.72?.62+R()*.3:.55)}
  /* lisière légèrement assombrie : le regard va au milieu */
  for(const[a,b]of[[0,60],[H,H-60]]){const v=g.createLinearGradient(0,a,0,b);v.addColorStop(0,'rgba(16,28,12,.34)');v.addColorStop(1,'rgba(16,28,12,0)');g.fillStyle=v;g.fillRect(0,Math.min(a,b),HW,60)}
  out.width=W*2;out.height=H*2;const b=out.getContext('2d');b.drawImage(h,0,0);b.translate(W*2,0);b.scale(-1,1);b.drawImage(h,0,0);
}
