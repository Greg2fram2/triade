/* Triade : IA Expert.
   Elle ne triche pas : même or, mêmes règles, et elle ne voit que ce qui est visible à l'écran.
   L'or, le bois, les technologies et la file de l'adversaire sont estimés à partir de ce qu'il montre.
   Principe : pour chaque option (premier achat + ordre d'armée), rejouer la suite de la partie sur une copie,
   contre plusieurs réactions possibles de l'adversaire, et garder l'option la plus solide. */
const AI={H:34,DT:.06,HOLD:9,STICK:18,
  CASTLE:.45,BANK:.5,ASSET:.6,PEON:120,WORST:.35,
  s1:1,n2:12,n3:5};

/* ---------- ce que l'IA sait de l'adversaire ---------- */
function observe(i){
  const me=S.sides[i],f=1-i,F=S.sides[f];
  const m=me.mem||(me.mem={ids:{},carry:{},g:START_G,w:START_W,tech:0,lv:0,def:0,t:0,first:true});
  const dt=S.t-m.t;m.t=S.t;m.g+=BASE_INC*boom()*dt;const seen={};
  for(const u of S.units){if(u.side!==f)continue;seen[u.type]=1;
    if(!m.ids[u.id]){m.ids[u.id]=1;if(!m.first&&!u.raised){m.g-=TYPES[u.type].cost;m.w-=TYPES[u.type].wood}
      const k=TOF[u.type];if(k&&!(m.tech>>TKEYS.indexOf(k)&1)){m.tech|=1<<TKEYS.indexOf(k);m.g-=TECH[k].g;m.w-=TECH[k].w}}
    if(u.type==='peon'){const c=m.carry[u.id];if(c&&!u.carry){if(c[0]===1)m.g+=c[1];else m.w+=c[1]}m.carry[u.id]=u.carry?[u.carry,u.load]:null}
  }
  m.first=false;
  for(const t of ORDER)if(seen[t]&&isLv2(F,t)&&!(m.lv>>ORDER.indexOf(t)&1)){m.lv|=1<<ORDER.indexOf(t);m.g-=LVCOST[t][0];m.w-=LVCOST[t][1]}
  while(m.def<F.def){m.def++;m.g-=DEF[m.def].g;m.w-=DEF[m.def].w}
  m.g=clamp(m.g,0,900);m.w=clamp(m.w,0,900);
}
function copyState(s,f){
  const c={...s,mode:'sim',demo:false,fx:[],nodes:s.nodes.slice(),corpses:s.corpses.map(q=>({...q})),well:{...s.well},sides:s.sides.map((q,n)=>({...q,train:n===f?[]:q.train.map(x=>x.slice()),base:{...q.base},ai:false,mem:null,job:null}))},M=new Map();
  c.units=s.units.map(u=>{const v={...u};M.set(u,v);return v});
  c.proj=s.proj.map(p=>p.k==='arrow'?{...p,t:p.t.isBase?c.sides[p.t.side].base:M.get(p.t)||{...p.t}}:{...p});
  if(f!=null){const q=c.sides[f],m=s.sides[1-f].mem;q.gold=m.g;q.wood=m.w;q.tech=m.tech;q.lv=m.lv;q.harv=q.wasH=1;if(!c.well.full)c.well.next=c.t+WELL_MIN*.6+Math.random()*WELL_VAR} /* le reste est inconnu */
  return c;
}

/* ---------- pilote : joue correctement un camp, vite. Sert aux deux camps dans les simulations ---------- */
const W0={grunt:.4,archer:.5,catapult:.2,cavalry:.3,dragon:.35,mage:-.6};
const VS={grunt:{catapult:.7,cavalry:.9,dragon:-1},archer:{grunt:.7,dragon:2.6,catapult:-.5,cavalry:-.2},catapult:{archer:.8,cavalry:-.6,dragon:-1},cavalry:{catapult:1,archer:.6,grunt:-.4,dragon:-1},dragon:{grunt:.5,catapult:.7,cavalry:.6,archer:-.9},mage:{cavalry:-.15}};
function power2(i){let v=0;for(const u of S.units)if(u.side===i&&u.type!=='peon')v+=price(u.type)*(.3+.7*u.hp/u.max)*(lvOf(i,u.type)?1.2:1);return v}
function autoStance(i,m){
  const a=power2(i),b=power2(1-i);
  if(b<a*.75-60||m.go&&a>b*.95){m.go=true;return 'attack'}m.go=false;return 'defend';
}
function pilot(i,m){
  const s=S.sides[i],c={},e={},home=EDGE[i];let thr=false;for(const t of ORDER)c[t]=e[t]=0;
  for(const u of S.units){if(u.side===i)c[u.type]++;else{e[u.type]++;if(u.type!=='peon'&&Math.abs(u.x-home)<380)thr=true}}
  for(const q of s.train)c[q[0]]++;
  s.harv=s.wood<50?1:s.wood>170?0:s.harv;
  if(c.peon<(thr?5:Math.min(12,5+S.t/9))&&S.t<150){enqueue(i,'peon');return}
  let army=0;for(const t of ARMY)army+=c[t];
  let b='grunt',bs=-99;
  for(const t of ARMY){let x=W0[t]-c[t]*.3-(open_(s,t)?0:1)+(m.focus===t?1.6:0)+(t==='catapult'&&s.stance==='attack'?.6:0)+(t==='mage'?army*.16-c.mage*1.4:0);for(const k in VS[t])x+=e[k]*VS[t][k];if(x>bs){bs=x;b=t}}
  if(!open_(s,b)){if(thr)enqueue(i,'grunt');else if(!learn(i,TOF[b])&&s.gold>220)enqueue(i,'grunt');return}
  if(!thr&&c[b]>=4&&!isLv2(s,b)&&levelUp(i,b))return;
  if(!thr&&c.peon>=8&&S.t<80&&!isLv2(s,'peon')&&levelUp(i,'peon'))return;
  enqueue(i,b);
  if(s.gold>300){if(s.def<3&&s.wood>150)fortify(i);else enqueue(i,'grunt')}
}

/* ---------- valeur d'une position ---------- */
function worth(i){
  const s=S.sides[i],left=Math.max(0,SUDDEN+30-S.t);let v=0;
  for(const u of S.units)if(u.side===i)v+=u.type==='peon'?20+Math.min(AI.PEON,left*.7):price(u.type)*(.35+.65*u.hp/u.max)*(isLv2(s,u.type)?1.2:1);
  for(const q of s.train)v+=q[0]==='peon'?20+Math.min(AI.PEON,left*.7):price(q[0])*.95;
  v+=Math.min(450,s.gold+s.wood*.7)*AI.BANK;
  const k=AI.ASSET*Math.min(1,left/90);
  for(const t of TKEYS)if(hasTech(s,t))v+=(TECH[t].g+TECH[t].w)*k;
  for(const t of ORDER)if(isLv2(s,t))v+=(LVCOST[t][0]+LVCOST[t][1])*k*.5;
  for(let d=1;d<=s.def;d++)v+=(DEF[d].g+DEF[d].w)*k*.6;
  return v+s.base.hp*AI.CASTLE;
}
function score(i){
  if(S.over)return S.winner===2?0:(S.winner===i?1:-1)*(3500-(S.t)*4);
  const a=S.sides[i].base.hp,b=S.sides[1-i].base.hp;
  return worth(i)-worth(1-i)+(S.t>SUDDEN-40?(a-b)*.7:0);
}
function buy(i,p){return p==='castle'?fortify(i):p[0]==='#'?learn(i,p.slice(1)):p[0]==='^'?levelUp(i,p.slice(1)):enqueue(i,p)}
function costOf(i,p){const D=DEF[S.sides[i].def+1];return p==='castle'?(D?[D.g,D.w]:[1e9,0]):p[0]==='#'?[TECH[p.slice(1)].g,TECH[p.slice(1)].w]:p[0]==='^'?LVCOST[p.slice(1)]:[TYPES[p].cost,TYPES[p].wood]}

/* simule une option : o = {p: premier achat, s: ordre}, model = réaction adverse (0 joue bien, 1 attaque, 2 campe) */
function simulate(view,i,o,model,seed){
  const keep=S,kr=rnd;S=copyState(view);rnd=rng(seed);
  const f=1-i,t0=S.t,end=t0+AI.H,mi={focus:ARMY.includes(o.p)?o.p:null,go:S.sides[i].stance==='attack'},mf={focus:null,go:S.sides[f].stance==='attack'};
  let bestN=1;const cn={};for(const u of S.units)if(u.side===f&&u.type!=='peon'){cn[u.type]=(cn[u.type]||0)+1;if(cn[u.type]>bestN&&model!==0){bestN=cn[u.type];mf.focus=u.type}}
  let todo=o.p||null,n=0;
  while(S.t<end&&!S.over){
    if(n++%10===0){const T=S.t-t0;
      if(S.t<=SUDDEN){
        S.sides[i].stance=o.s==='auto'||T>AI.HOLD?autoStance(i,mi):o.s;
        const g=autoStance(f,mf);S.sides[f].stance=model===1&&T<12?'attack':model===2&&T<15?'defend':model===0&&T<3?S.sides[f].stance:g;
      }
      if(todo){const q=costOf(i,todo),s=S.sides[i];s.harv=s.wood<q[1]?(s.gold>q[0]?2:1):s.wood>q[1]+120?0:1;if(buy(i,todo)||T>AI.HOLD)todo=null}
      if(!todo||S.sides[i].gold>260)pilot(i,mi);
      pilot(f,mf);
    }
    update(AI.DT);
  }
  const v=score(i);S=keep;rnd=kr;return v;
}

/* ---------- options et recherche ---------- */
function choices(i){
  const s=S.sides[i],c={};for(const t of ORDER)c[t]=0;for(const u of S.units)if(u.side===i)c[u.type]++;for(const q of s.train)c[q[0]]++;
  const o=[];
  if(c.peon<14&&S.t<150)o.push('peon');
  for(const t of ARMY)if(open_(s,t))o.push(t);
  if(S.t<165)for(const k of TKEYS)if(!hasTech(s,k))o.push('#'+k);
  if(S.t<SUDDEN-3)for(const t of ARMY)if(open_(s,t)&&!isLv2(s,t)&&c[t]>=2)o.push('^'+t);
  if(!isLv2(s,'peon')&&c.peon>=4&&S.t<120)o.push('^peon');
  if(s.def<3)o.push('castle');
  const gi=income(s)+c.peon*1.1,wi=2+c.peon*.7;
  return o.filter(p=>{const q=costOf(i,p);return q[0]-s.gold<gi*9&&q[1]-s.wood<wi*9});
}
/* recherche par éliminations ; à chaque tour, yield une liste de simulations et reçoit leurs valeurs */
function* think(view,i,prev){
  const st=view.t>SUDDEN?['auto']:['attack','defend','auto'],ps=choicesOf(view,i);if(!ps.length)ps.push('');
  let L=[];for(const p of ps)for(const s of st)L.push({p,s,v:[],w:[]});
  let seed=(view.tick*7919+13)|0;
  const rate=o=>{const a=o.v.reduce((x,y)=>x+y,0)/o.v.length,w=Math.min(...o.v);return a*(1-AI.WORST)+w*AI.WORST+(prev&&prev.s===o.s?AI.STICK:0)+(prev&&prev.p===o.p?AI.STICK*.5:0)};
  const round=function*(list,models){seed++;const J=[];for(const o of list)for(const m of models)J.push({o:{p:o.p,s:o.s},m,seed});const r=yield J;let k=0;for(const o of list)for(const m of models)o.v.push(r[k++]);L.sort((a,b)=>rate(b)-rate(a))};
  yield* round(L,[0]);L=L.slice(0,AI.n2);
  yield* round(L,[1,2]);L=L.slice(0,AI.n3);
  yield* round(L,[0,1]);
  if(L.length>1)yield* round(L.slice(0,3),[0,2]);
  L.sort((a,b)=>rate(b)-rate(a));return{p:L[0].p,s:L[0].s,v:rate(L[0])};
}
function choicesOf(view,i){const k=S;S=view;const r=choices(i);S=k;return r}

/* ---------- exécution : appelé souvent ; solve(view,i,jobs) rend une promesse ou un tableau de valeurs ---------- */
function botStep(i,solve){
  const me=S.sides[i],game=S;if(S.over||S.count>0||S.paused)return;
  const b=me.job||(me.job={plan:null,busy:false,go:{go:false},next:0});
  if(S.t>=b.next){b.next=S.t+.2;observe(i);
    if(b.plan){
      const p=b.plan.p;
      if(p){const q=costOf(i,p);me.harv=me.wood<q[1]?(me.gold>q[0]?2:1):me.wood>q[1]+120?0:1;
        if(buy(i,p)){b.plan={...b.plan,p:'',done:p};b.again=true}}
      if(S.t<=SUDDEN)me.stance=b.plan.s==='auto'?autoStance(i,b.go):b.plan.s;
      if(me.gold>260)pilot(i,{focus:ARMY.includes(b.plan.done||p)?b.plan.done||p:null});
    }
  }
  if(b.busy||!me.mem)return;
  b.busy=true;const view=copyState(S,1-i),g=think(view,i,b.plan&&{p:b.plan.p,s:b.plan.s});
  const step=r=>{const x=g.next(r);
    if(x.done){b.busy=false;if(S===game&&!S.over)b.plan=x.value;return}
    const y=solve(view,i,x.value);if(y&&y.then)y.then(step,()=>{b.busy=false});else step(y)};
  step();
}
const solveHere=(view,i,J)=>J.map(j=>simulate(view,i,j.o,j.m,j.seed));
