/* Musique du Siège : une phase par fichier, enchaînées au temps près. L'ordre du milieu change à chaque partie (le même pour les trois joueurs),
   et la dernière vague lance le final. Composée pour le jeu, partition dans musique/compo.py. */
const MUSIQUE=(()=>{
const DUR={aube:36.522,marche:46.452,bataille:52.603,danse:43.636,mechant:56.949,repit:30.063,poursuite:48.608,final:68.571,fin:6.857},LV=[.5,.22,0];
let A=null,cur=0,now='',list=[],mode='',lv=0,ok=false,fades=[];try{lv=+localStorage.triadeMusique||0}catch(e){}
const url=n=>'musique/'+n+'.mp3?v=1',setVol=(a,k)=>{a.k=k;a.volume=LV[lv]*k};
function play(n){const old=A[cur],keep=old.currentTime>=DUR[now]-.4;cur=1-cur;const a=A[cur];if(!keep&&now)fades.push(old);fades=fades.filter(f=>f!==a);
  if(a.n!==n){a.src=url(n);a.n=n}try{a.currentTime=0}catch(e){}setVol(a,1);now=n;const p=a.play();if(p)p.catch(()=>{})}
/* la suite est chargée à l'avance dans l'autre lecteur, une fois sa résonance finie */
function next(){if(!list.length){if(mode==='salon')list=['danse','repit'];else if(mode==='final')list=['final'];else if(mode==='jeu')list=['bataille','poursuite','mechant','marche'];else return''}return list[0]}
setInterval(()=>{if(!A)return;for(const f of fades)setVol(f,Math.max(0,f.k-.05));fades=fades.filter(f=>f.k>0||(f.pause(),false));
  if(!now||!ok)return;const a=A[cur],t=a.currentTime,n=next();if(n&&t>5){const b=A[1-cur];if(b.n!==n&&!fades.includes(b)){b.pause();b.src=url(n);b.n=n;b.load()}}
  if(t>=DUR[now]-.03||a.ended){if(n){list.shift();play(n)}else if(a.ended)now=''}},40);
return{
 /* à appeler depuis un clic, sinon le navigateur refuse le son */
 unlock(){if(ok)return;ok=true;A=[new Audio,new Audio];for(const a of A){a.preload='auto';a.k=1;a.src=url('danse');a.n='danse';a.muted=true;const p=a.play();if(p)p.then(()=>{if(a!==A[cur]||!now)a.pause();a.muted=false}).catch(()=>{a.muted=false});else a.muted=false}},
 to(m,seed=0){if(!ok||m===mode)return;mode=m;
  if(m==='salon'){list=['repit'];play('danse')}
  else if(m==='jeu'){const P=['bataille','danse','mechant','poursuite','repit'];let s=(seed>>>0)||1;for(let i=P.length-1;i>0;i--){s=Math.imul(s^s>>>15,2246822519)>>>0;const j=s%(i+1);[P[i],P[j]]=[P[j],P[i]]}list=['marche',...P];play('aube')}
  else if(m==='final'){list=[];play('final')}else if(m==='fin'){list=[];play('fin')}
  else{list=[];if(now)fades.push(A[cur]);now=''}},
 pause(p){if(!A||!now)return;const a=A[cur];if(p&&!a.paused)a.pause();else if(!p&&a.paused&&!a.ended){const q=a.play();if(q)q.catch(()=>{})}},
 volume(){lv=(lv+1)%3;try{localStorage.triadeMusique=lv}catch(e){}if(A)for(const a of A)setVol(a,a.k);return lv},
 get lv(){return lv},get etat(){return{mode,now,list:list.slice(),t:A&&A[cur].currentTime}}}})();
