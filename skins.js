/* Styles graphiques à base d'images (test). Chaque style : 3 planches animées (grunt, archer, cavalier), 1 planche des autres unités, 1 de décor, 1 de sols.
   Planches découpées par un script ; coordonnées d'une image : [x, y, largeur, hauteur, ancre x, ancre y]. s = pixels par unité de jeu. */
const SKINS={names:{'':'Actuel',fig:'Figurines',rts:'RTS 90',pix:'Pixel art'},data:{"fig":{"s":2,"grunt":[[0,0,79,88,40.0,88.0],[81,0,76,85,38.3,85.0],[159,0,71,91,33.2,91.0],[232,0,79,88,39.1,88.0],[313,0,76,83,38.7,83.0],[391,0,71,90,31.5,90.0],[464,0,71,90,36.6,90],[537,0,71,93,40.4,93],[610,0,71,108,38.7,108],[683,0,92,87,40.4,87],[777,0,91,85,40.8,85],[870,0,70,90,36.1,90],[942,0,82,86,41.0,86],[1026,0,72,84,35.9,84],[1100,0,76,74,38.0,74],[1178,0,86,67,43.1,67],[1266,0,106,47,52.9,47],[1374,0,102,40,51.2,40]],"archer":[[0,0,84,90,38.2,90.0],[86,0,82,89,38.2,89.0],[170,0,82,86,39.0,86.0],[254,0,82,87,38.2,87.0],[338,0,80,87,36.3,87.0],[420,0,79,89,34.0,89.0],[501,0,79,90,36.3,90],[582,0,78,90,35.5,90],[662,0,79,94,33.2,94],[743,0,87,97,33.2,97],[832,0,82,93,34.0,93],[916,0,76,89,34.0,89],[994,0,83,91,41.6,91],[1079,0,83,85,41.4,85],[1164,0,84,74,42.0,74],[1250,0,99,63,49.4,63],[1351,0,107,52,53.7,52],[1460,0,108,48,54.2,48]],"cavalry":[[0,0,122,117,56.8,117.0],[124,0,127,116,60.5,116.0],[253,0,130,107,64.8,107.0],[385,0,129,116,65.9,116.0],[516,0,131,117,63.8,117.0],[649,0,127,114,60.0,114.0],[778,0,121,121,54.1,121],[901,0,113,121,53.6,121],[1016,0,136,121,53.0,121],[1154,0,151,118,52.0,118],[1307,0,116,119,50.4,119],[1425,0,118,119,53.0,119],[1545,0,111,123,55.5,123],[1658,0,118,125,58.9,125],[1778,0,127,110,63.5,110],[1907,0,136,88,68.0,88],[0,127,138,69,69.1,69],[140,127,140,51,69.9,51]],"autres":[[0,0,43,62,21.5,62],[45,0,42,62,21.0,62],[89,0,82,88,41.0,88],[173,0,82,88,41.0,88],[257,0,142,132,71.0,132],[401,0,142,110,71.0,110],[545,0,77,96,38.5,96],[624,0,93,118,46.5,118]],"decor":[[0,0,313,392,156.5,392],[315,0,160,116,80.0,116],[477,0,163,136,81.5,136],[642,0,141,120,70.5,120],[785,0,125,88,62.5,88],[912,0,160,120,80.0,120],[1074,0,111,132,55.5,132],[1187,0,110,134,55.0,134]]},"rts":{"s":2,"grunt":[[0,0,74,88,37.9,88.0],[76,0,66,84,27.1,84.0],[144,0,63,90,27.1,90.0],[209,0,76,88,42.2,88.0],[287,0,65,83,29.3,83.0],[354,0,62,90,28.0,90.0],[418,0,70,87,34.4,87],[490,0,73,87,41.7,87],[565,0,80,108,46.0,108],[647,0,97,84,43.0,84],[746,0,94,81,45.2,81],[842,0,70,88,32.7,88],[914,0,69,92,34.6,92],[985,0,71,82,35.7,82],[1058,0,77,73,38.5,73],[1137,0,95,59,47.3,59],[1234,0,102,44,51.0,44],[1338,0,106,36,53.1,36]],"archer":[[0,0,70,89,35.6,89.0],[72,0,69,87,32.1,87.0],[143,0,68,89,34.0,89.0],[213,0,68,87,37.1,87.0],[283,0,69,84,32.5,84.0],[354,0,68,89,35.2,89.0],[424,0,74,86,39.5,86],[500,0,82,85,40.6,85],[584,0,85,88,43.7,88],[671,0,84,89,42.5,89],[757,0,85,88,41.8,88],[844,0,73,84,37.9,84],[919,0,82,87,41.0,87],[1003,0,85,81,42.5,81],[1090,0,79,73,39.5,73],[1171,0,90,62,44.9,62],[1263,0,100,53,49.9,53],[1365,0,101,44,50.3,44]],"cavalry":[[0,0,130,115,61.1,115.0],[132,0,131,116,62.3,116.0],[265,0,143,99,71.7,99.0],[410,0,136,119,69.9,119.0],[548,0,134,119,65.2,119.0],[684,0,131,116,63.4,116.0],[817,0,126,122,55.2,122],[945,0,127,126,53.4,126],[1074,0,141,126,54.6,126],[1217,0,158,126,54.0,126],[1377,0,123,125,55.2,125],[1502,0,126,122,55.8,122],[1630,0,127,116,63.4,116],[1759,0,120,143,59.9,143],[1881,0,135,110,67.5,110],[0,145,140,75,70.2,75],[142,145,152,67,75.8,67],[296,145,156,59,78.1,59]],"autres":[[0,0,55,62,27.5,62],[57,0,50,61,25.0,61],[109,0,102,88,51.0,88],[213,0,104,110,52.0,110],[319,0,133,132,66.5,132],[454,0,133,107,66.5,107],[589,0,86,96,43.0,96],[677,0,111,127,55.5,127]],"decor":[[0,0,374,392,187.0,392],[376,0,170,116,85.0,116],[548,0,173,136,86.5,136],[723,0,123,120,61.5,120],[848,0,117,88,58.5,88],[967,0,170,120,85.0,120],[1139,0,103,132,51.5,132],[1244,0,103,132,51.5,132]]},"pix":{"s":1,"grunt":[[0,0,29,43,11.4,43.0],[31,0,28,44,10.9,44.0],[61,0,29,46,11.4,46.0],[92,0,28,46,10.9,46.0],[122,0,30,44,12.4,44.0],[154,0,29,42,11.4,42.0],[185,0,30,43,11.4,43],[217,0,39,47,25.0,47],[258,0,36,55,22.6,55],[296,0,41,43,16.6,43],[339,0,40,41,14.9,41],[381,0,32,44,12.1,44],[415,0,33,45,16.7,45],[450,0,35,41,17.4,41],[487,0,34,35,16.9,35],[523,0,46,29,23.2,29],[571,0,53,20,26.6,20],[626,0,56,17,28.1,17]],"archer":[[0,0,29,44,14.8,44.0],[31,0,30,44,15.0,44.0],[63,0,29,44,14.1,44.0],[94,0,29,44,13.8,44.0],[125,0,29,42,15.0,42.0],[156,0,29,44,14.1,44.0],[187,0,30,43,15.7,43],[219,0,36,44,17.9,44],[257,0,36,47,15.7,47],[295,0,42,47,16.0,47],[339,0,38,47,16.2,47],[379,0,30,43,15.5,43],[411,0,36,43,18.1,43],[449,0,38,41,19.1,41],[489,0,38,35,19.2,35],[529,0,44,29,22.2,29],[575,0,57,24,28.6,24],[634,0,58,22,29.0,22]],"cavalry":[[0,0,65,59,29.9,59.0],[67,0,66,58,32.1,58.0],[135,0,70,54,33.3,54.0],[207,0,66,59,32.4,59.0],[275,0,65,58,31.4,58.0],[342,0,63,58,28.0,58.0],[407,0,59,64,25.5,64],[468,0,58,64,25.8,64],[528,0,62,64,25.1,64],[592,0,69,64,25.1,64],[663,0,59,64,24.5,64],[724,0,59,64,25.1,64],[785,0,59,69,29.6,69],[846,0,56,77,27.8,77],[904,0,69,63,34.4,63],[0,79,71,48,35.7,48],[73,79,74,36,36.8,36],[149,79,85,26,42.3,26]],"autres":[[0,0,23,31,11.5,31],[25,0,23,31,11.5,31],[50,0,55,44,27.5,44],[107,0,52,48,26.0,48],[161,0,69,66,34.5,66],[232,0,67,52,33.5,52],[301,0,41,48,20.5,48],[344,0,49,61,24.5,61]],"decor":[[0,0,113,196,56.5,196],[115,0,85,58,42.5,58],[202,0,70,68,35.0,68],[274,0,42,60,21.0,60],[318,0,63,44,31.5,44],[383,0,72,60,36.0,60],[457,0,48,66,24.0,66],[507,0,49,67,24.5,67]]}},cache:{},cur:null};
/* couleur d'équipe : on fait tourner les bleus vers le rouge */
function skinRed(img){
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const D=g.getImageData(0,0,c.width,c.height),d=D.data;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i],v=d[i+1],b=d[i+2],mx=Math.max(r,v,b),mn=Math.min(r,v,b),k=mx-mn;if(b!==mx||k<18||k<mx*.2||v-r>k*.62)continue;
    d[i]=Math.min(255,mx*1.02);d[i+1]=mn+(v-mn)*.35;d[i+2]=mn+(r-mn)*.25}
  g.putImageData(D,0,0);return c;
}
function skinLoad(k){
  if(SKINS.cache[k])return SKINS.cache[k];
  const M=SKINS.data[k],K={k,s:M.s,pix:k==='pix',M,img:[{},{}]};
  return SKINS.cache[k]=Promise.all(['grunt','archer','cavalry','autres','decor','sol'].map(n=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{K.img[0][n]=i;K.img[1][n]=n==='sol'?i:skinRed(i);ok()};i.onerror=no;i.src='skins/'+k+'-'+n+'.webp?v=1'}))).then(()=>K,e=>{delete SKINS.cache[k];throw e});
}
/* dessine l'image n de la planche p, pieds en (x,y) */
function skinPut(c,K,side,p,n,x,y,flip,z=1,rot=0,sx=1,sy=1){
  const f=K.M[p][n],k=z/K.s;c.save();c.imageSmoothingEnabled=!K.pix;if(K.pix&&!rot){x=Math.round(x);y=Math.round(y)}c.translate(x,y);if(flip)c.scale(-1,1);if(rot)c.rotate(rot);if(sx!==1||sy!==1)c.scale(sx,sy);
  c.drawImage(K.img[side][p],f[0],f[1],f[2],f[3],-f[4]*k,-f[5]*k,f[2]*k,f[3]*k);c.restore();
}
/* choix de l'image d'animation d'une unité */
function skinFrame(u){
  const t=u.type;if(u.atk>0)return t==='archer'?(u.atk>.16?10:11):9+Math.min(2,Math.floor((1-u.atk/.35)*3));
  if(u.moving)return Math.floor(u.walk*(t==='cavalry'?.8:.62))%6;
  const w=t==='archer'?.42:.24;if(u.cd>0&&u.cd<w&&!u.shield)return t==='archer'?9-Math.min(2,Math.floor(u.cd/w*3)):8-Math.min(1,Math.floor(u.cd/w*2));
  return 6;
}
function skinUnit(c,K,u,z){
  const sd=u.side,fl=u.face<0,t=u.type,y=u.y+8,T=S.t;
  if(K.M[t]){const f=skinFrame(u);skinPut(c,K,sd,t,f,u.x,y,fl,z,0);if(u.shield)skinShield(c,u);return}
  if(t==='peon'){const run=u.scared,mv=u.moving,f=mv?Math.floor(u.walk*(run?.55:.42))%2:0,b=mv?-Math.abs(Math.sin(u.walk*.66))*2:0;
    skinPut(c,K,sd,'autres',f,u.x,y+b,fl,z,run?.24:u.working?Math.max(0,Math.sin(T*9+u.id))*.35:0);
    if(u.carry===1){c.fillStyle='#8a5a0c';c.beginPath();c.arc(u.x-u.face*6,y-17+b,4.6,0,7);c.fill();c.fillStyle='#ffd34d';c.beginPath();c.arc(u.x-u.face*6,y-18+b,3.6,0,7);c.fill()}
    else if(u.carry===2){c.strokeStyle='#5a3517';c.lineWidth=5;c.beginPath();c.moveTo(u.x-10,y-19+b);c.lineTo(u.x+8,y-18+b);c.stroke();c.strokeStyle='#a56b35';c.lineWidth=3;c.stroke()}
    if(run){c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2.5;c.font='900 13px sans-serif';c.textAlign='center';c.strokeText('!',u.x,y-34);c.fillText('!',u.x,y-34)}return}
  if(t==='catapult'){const up=u.cd>TYPES.catapult.cd*.62;skinPut(c,K,sd,'autres',up?3:2,u.x-(u.atk>0?u.face*3:0),y+(u.moving?Math.sin(u.walk*2)*.6:0),fl,z);return}
  if(t==='dragon'){const p=T*7+u.id,f=Math.sin(p)>0?0:1;skinPut(c,K,sd,'autres',4+f,u.x+(u.atk>0?u.face*4:0),u.y-FLY+26-Math.sin(p)*4,fl,z,u.atk>0?.12:0);return}
  if(t==='mage'){const cast=u.atk>0;skinPut(c,K,sd,'autres',cast?7:6,u.x,y+(u.moving?-Math.abs(Math.sin(u.walk*.6))*2:0),fl,z);
    if(cast){c.globalCompositeOperation='lighter';c.fillStyle='rgba(110,255,120,.35)';c.beginPath();c.arc(u.x+u.face*13,y-47,11+Math.sin(T*24)*3,0,7);c.fill();c.globalCompositeOperation='source-over'}}
}
function skinShield(c,u){const x=u.x+u.face*13,y=u.y-10;c.strokeStyle='rgba(255,244,200,.9)';c.lineWidth=2.4;c.beginPath();c.ellipse(x-u.face*7,y,12,20,0,u.face>0?-1:Math.PI-1,u.face>0?1:Math.PI+1);c.stroke()}
function skinCorpse(c,K,f){
  const t=f.type,el=f.max-f.life,fl=f.face<0,sd=f.side;
  if(K.M[t]){skinPut(c,K,sd,t,12+Math.min(5,Math.floor(el*9)),f.x,f.y+8,fl);return}
  const q=Math.min(1,el*4),n={catapult:3,dragon:5,mage:6}[t]||0;skinPut(c,K,sd,'autres',n,f.x,f.y+(t==='dragon'?-8+q*18:8),fl,1,t==='catapult'?.22*q:t==='dragon'?0:-1.45*q,1,t==='catapult'?1-.35*q:t==='dragon'?1-.55*q:1);
}
function skinIcon(c,K,t,sz){
  const A={peon:['autres',0],catapult:['autres',2],dragon:['autres',4],mage:['autres',6]}[t]||[t,6],f=K.M[A[0]][A[1]],k=Math.min((sz-1)/f[2],(sz-1)/f[3]);
  c.imageSmoothingEnabled=!K.pix;c.drawImage(K.img[0][A[0]],f[0],f[1],f[2],f[3],(sz-f[2]*k)/2,sz-f[3]*k,f[2]*k,f[3]*k);
}
/* ---- décor ---- */
function skinNode(c,K,n,amt){
  const f=Math.min(1,amt/(n.amt||1)),g=n.k==='g';if(amt<=0){c.fillStyle='rgba(60,42,24,.55)';c.beginPath();c.ellipse(n.x,n.y+6,n.r*.8,n.r*.35,0,0,7);c.fill();return}
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(n.x+2,n.y+n.r*.55,n.r*1.25,n.r*.42,0,0,7);c.fill();skinPut(c,K,0,'decor',g?1:2,n.x,n.y+n.r*.8,false,(n.r/27)*(.68+.32*f));
}
function skinRock(c,K,o){c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(o.x+2,o.y+o.r*.6,o.r*1.2,o.r*.45,0,0,7);c.fill();skinPut(c,K,0,'decor',4,o.x,o.y+o.r*.85,o.x>600,o.r/19)}
function skinBush(c,K,o,busy){c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(o.x+2,o.y+o.r*.6,o.r*1.1,o.r*.4,0,0,7);c.fill();c.globalAlpha=busy?.62:1;skinPut(c,K,0,'decor',5,o.x,o.y+o.r*.8,o.x>600,o.r/30);c.globalAlpha=1}
function skinWell(c,K,o,full){
  c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(o.x+2,o.y+13,26,10,0,0,7);c.fill();
  if(full){const p=.5+.5*Math.sin(S.t*5),g=c.createRadialGradient(o.x,o.y-8,4,o.x,o.y-8,48);g.addColorStop(0,'rgba(255,205,70,'+(.5+.3*p)+')');g.addColorStop(1,'rgba(255,170,40,0)');c.fillStyle=g;c.fillRect(o.x-50,o.y-58,100,100)}
  skinPut(c,K,0,'decor',full?7:6,o.x,o.y+20,false,.95);
}
function skinBase(c,K,s){
  const b=s.base,L=s.i===0,q=L?1:-1,cx=L?72:W-72,sh=b.hitT>0?(Math.random()-.5)*3:0,by=MID+104;
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(cx+4,by-6,82,20,0,0,7);c.fill();
  if(s.def>=2){const mx=b.edge+q*2,x=L?mx:mx-22;c.fillStyle='#8a7a5c';c.fillRect(x-3,MID-96,28,206);for(let k=0;k<2;k++)c.drawImage(K.img[0].sol,512+20,14,K.pix?22:40,100,x,MID-93+k*100,22,100);c.fillStyle='#6d4626';const gy=MID+{fig:46,rts:48,pix:-2}[K.k];c.fillRect(x-5,gy,32,34);c.fillStyle='#8d6035';for(let y=gy+2;y<gy+32;y+=8)c.fillRect(x-5,y,32,5)}
  const f=K.M.decor[0],z=Math.min(1,148/(f[2]/K.s));skinPut(c,K,s.i,'decor',0,cx+sh,by,!L,z);
  for(let n=0;n<s.def;n++){const x=cx+(n-1)*24,y=by-14;c.fillStyle='#3a2a1a';c.fillRect(x-1,y-26,2,28);c.fillStyle=TEAM[s.i].main;c.strokeStyle='#ffd34d';c.lineWidth=1.2;c.beginPath();c.moveTo(x+1,y-26);c.lineTo(x+15,y-22);c.lineTo(x+1,y-15);c.closePath();c.fill();c.stroke()} /* un fanion par niveau */
}
/* fond : herbe, routes, rivières assemblées selon la carte ; moitié gauche puis reflet */
function skinBg(K,M,out){
  const p=K.pix?1:2,HW=W/2,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},R=rng(M.seed^77),sol=K.img[0].sol,sz=K.pix?128:256;
  const pat=(g,i,scale)=>{const t=mk(sz*2,sz*2),q=t.getContext('2d');for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){q.save();q.translate(a?sz*2:0,b?sz*2:0);q.scale(a?-1:1,b?-1:1);q.drawImage(sol,i*256,0,sz,sz,0,0,sz,sz);q.restore()}const P=g.createPattern(t,'repeat');P.setTransform(new DOMMatrix().scale(scale));return P};
  const h=mk(HW*p,H*p),g=h.getContext('2d');g.imageSmoothingEnabled=!K.pix;const sc=K.pix?.5:.42*p/p; /* motif à l'échelle du monde */
  g.setTransform(p,0,0,p,0,0);g.fillStyle=pat(g,0,K.pix?1:.5);g.fillRect(0,0,HW,H);
  for(let i=0;i<26;i++){const x=R()*HW,y=R()*H,r=40+R()*70,a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,R()<.5?'rgba(255,240,150,.10)':'rgba(0,30,10,.14)');a.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
  /* un calque texturé à travers un masque aux bords irréguliers */
  const layer=(draw,i,rim,rw)=>{for(const pass of[1,0]){const m=mk(HW*p,H*p),q=m.getContext('2d');q.setTransform(p,0,0,p,0,0);draw(q,pass?rw:0);q.globalCompositeOperation='source-in';q.fillStyle=pass?rim:pat(q,i,K.pix?1:.5);q.fillRect(0,0,HW,H);g.globalAlpha=pass?.75:1;g.drawImage(m,0,0,HW,H);g.globalAlpha=1}};
  const J=[];for(let i=0;i<260;i++)J.push([R(),R(),R()]);const q1=R()*6,q2=R()*6;
  layer((q,w)=>{q.fillStyle=q.strokeStyle='#000';q.lineCap='round';q.beginPath();for(let x=0;x<=HW+20;x+=20)q.lineTo(x,MID-60-w+Math.sin(x*.02+q1)*10);for(let x=HW+20;x>=0;x-=20)q.lineTo(x,MID+60+w+Math.sin(x*.025+q2)*10);q.fill();
    q.lineWidth=20+w*2;for(const n of M.nodes)if(n.x<HW){q.beginPath();q.moveTo(170,MID);q.quadraticCurveTo(n.x-50,MID,n.x,n.y+(n.y<MID?14:-6));q.stroke()}
    for(let i=0;i<260;i++){const x=J[i][0]*HW,up=i%2,e=up?MID-60+Math.sin(x*.02+q1)*10:MID+60+Math.sin(x*.025+q2)*10;q.beginPath();q.ellipse(x,e,3+J[i][2]*7+w,1+J[i][1]*3+w,0,0,7);q.fill()}},1,K.k==='rts'?'#6b4a22':'#5d4a28',3);
  for(const v of M.rivers){if(v.x>HW)continue;layer((q,w)=>{q.strokeStyle=q.fillStyle='#000';q.lineJoin='round';q.lineWidth=v.w+w*2;q.beginPath();for(let y=-10;y<=H+10;y+=8)q.lineTo(riverX(v,y),y);q.stroke();for(let i=0;i<70;i++){const y=J[i][0]*H;q.beginPath();q.arc(riverX(v,y)+(i%2?1:-1)*(v.w/2-1),y,2+J[i][2]*4+w,0,7);q.fill()}},2,K.k==='fig'?'#b79a63':K.k==='rts'?'#8d8a80':'#e0c27a',6);
    for(let i=0;i<13;i++){const y=MID-44+R()*88;skinPut(g,K,0,'decor',4,riverX(v,y)+(R()-.5)*(v.w-8),y+4,R()<.5,.2+R()*.12)}}
  const wet=(x,y,m=14)=>M.rivers.some(v=>Math.abs(x-riverX(v,y))<v.w/2+m);
  for(const n of [...M.nodes,...(M.well?[M.well]:[])])if(n.x<=HW&&wet(n.x,n.y))layer((q,w)=>{q.fillStyle='#000';q.beginPath();q.ellipse(n.x,n.y+8,36+w,18+w,0,0,7);q.fill()},0,'#b79a63',5);
  const T=[];for(let i=0;i<44;i++)T.push([R()*HW,16+R()*24]);for(let i=0;i<34;i++)T.push([R()*HW,LB+62+R()*30]);
  for(const[x,y]of T.sort((a,b)=>a[1]-b[1]))if(!wet(x,y,20)&&!M.nodes.some(n=>Math.abs(n.x-x)<46&&y>n.y-10&&y<n.y+95||Math.abs(n.x-x)<40&&Math.abs(n.y-y)<34)){const c=R();g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(x,y-1,20,6,0,0,7);g.fill();skinPut(g,K,0,'decor',c<.45?2:c<.92?3:5,x,y+3,R()<.5,K.pix?(c<.5?1:.9):.72+R()*.34)}
  if(K.k==='fig'){const v=g.createLinearGradient(0,0,HW,H);v.addColorStop(0,'rgba(255,190,90,.16)');v.addColorStop(1,'rgba(20,20,50,.10)');g.fillStyle=v;g.fillRect(0,0,HW,H)}
  out.width=W*2;out.height=H*2;const b=out.getContext('2d');b.imageSmoothingEnabled=!K.pix;b.drawImage(h,0,0,W,H*2);b.translate(W*2,0);b.scale(-1,1);b.drawImage(h,0,0,W,H*2);
}
