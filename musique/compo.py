"""Triade, thème du Siège. Composition écrite note à note, rendue par FluidSynth (FluidR3 GM)."""
import mido,random
random.seed(7)
TPB=480
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def p(s):
    o=int(s[-1]);a=N[s[0]]+s.count('#')-s[1:].count('b');return 12*(o+1)+a
CH={}  # nom -> (canal, programme, volume, pan, réverbération)
INS=[('vln',48,96,50,70),('trem',44,84,46,70),('cel',43,104,78,55),('pizz',45,104,60,60),('harp',46,100,40,75),('horn',60,112,48,85),('tpt',56,92,74,75),('tbn',57,98,82,70),('choir',52,100,64,95),('flute',73,100,54,80),('fid',110,92,70,60),('drum',48,118,64,60),('timp',47,122,60,75),('taiko',116,120,64,70),('bell',14,92,64,95)]
ch=[c for c in range(16) if c!=9]
i=0
for n,prg,v,pan,rv in INS:
    if n=='drum':CH[n]=(9,prg,v,pan,rv)
    else:CH[n]=(ch[i],prg,v,pan,rv);i+=1
EV=[]  # (beat, ordre, msg)
TEMPO=[];B=0.0;SEC=[]
import os,inspect
STEM=os.environ.get('STEM')
def note(ins,b,d,k,v):
    if STEM and (inspect.stack()[1].function=='mel')!=(STEM=='mel'):return
    if isinstance(k,str):k=p(k)
    if inspect.stack()[1].function not in('mel','call') and SEC and SEC[-1][0] in('marche','poursuite','final','repit'):v*=.8
    c=CH[ins][0];h=random.uniform(-.008,.012);v=max(1,min(127,int(v+random.uniform(-5,5))))
    EV.append((max(0,b+h),1,mido.Message('note_on',channel=c,note=k,velocity=v)));EV.append((max(0,b+h)+d*.96,0,mido.Message('note_off',channel=c,note=k,velocity=0)))
def section(name,bpm,bars,sig=4):
    global B
    B+=round(4.5*bpm/60)
    SEC.append([name,B,bars]);TEMPO.append((B,bpm));s=B;B+=bars*sig;return s
def tempo(b,bpm):TEMPO.append((b,bpm))
def swell(ins,b0,b1,v0,v1):
    n=int((b1-b0)*4)
    for i in range(n+1):EV.append((b0+(b1-b0)*i/n,0,mido.Message('control_change',channel=CH[ins][0],control=11,value=int(v0+(v1-v0)*i/n))))
def full(*ins,b):
    for i in ins:EV.append((b,0,mido.Message('control_change',channel=CH[i][0],control=11,value=127)))
# ---- accords ----
Q={'':(0,4,7),'m':(0,3,7),'sus':(0,5,7),'5':(0,7,12),'dim':(0,3,6)}
def chord(s):
    r=s[0]+(s[1] if len(s)>1 and s[1] in '#b' else '');return p(r+'3')%12,Q[s[len(r):]]
def voic(c,lo):
    r,q=chord(c);o=[]
    for x in q:
        k=r+x
        while k<lo:k+=12
        while k>=lo+12:k-=12
        o.append(k)
    return sorted(o)
def root(c,lo):
    r=chord(c)[0]
    while r<lo:r+=12
    return r
# ---- LE THÈME : long, court, deux appuis ----
TH=[('D5',1.5),('C5',.5),('D5',1),('A4',1),('Bb4',1.5),('A4',.5),('G4',1),('F4',1),('A4',1.5),('G4',.5),('A4',1),('C5',1),('G4',3),('A4',1),
    ('D5',1.5),('C5',.5),('D5',1),('F5',1),('G5',1.5),('F5',.5),('E5',1),('D5',1),('F5',1),('E5',1),('D5',1),('C5',1),('C#5',2),('D5',2)]
HC=['Dm','Bb','F','C','Dm','Gm','Bb','A']  # une mesure chacun
HC2=['Dm','Bb','F','C','Dm','Gm','Bb','A/D']
# deuxième idée, qui monte
TB=[('F5',1.5),('E5',.5),('F5',1),('G5',1),('A5',3),('F5',1),('G5',1.5),('F5',.5),('E5',1),('C5',1),('D5',4),
    ('F5',1.5),('E5',.5),('F5',1),('G5',1),('A5',1.5),('Bb5',.5),('A5',1),('G5',1),('F5',1),('E5',1),('F5',1),('G5',1),('E5',2),('C#5',2)]
HB=['Bb','F','C','Dm','Bb','F','Gm','A']
def mel(ins,b,T,v,tr=0,leg=1,scale=1):
    for k,d in T:
        if k:note(ins,b,d*scale*leg,p(k)+tr,v+(6 if d>=1.5 else 0))
        b+=d*scale
    return b
def bars(b,H,tr,f):
    for i,c in enumerate(H):
        if '/' in c:
            x,y=c.split('/');f(b+i*4,x if x!='A' else 'A',tr,2,i);f(b+i*4+2,y+('m' if y=='D' else ''),tr,2,i)
        else:f(b+i*4,c,tr,4,i)
def pad(ins,lo,v):
    def f(b,c,tr,d,i):
        for k in voic(c,lo-tr):note(ins,b,d,k+tr,v)
    return f
def bass(ins,lo,v,pat=(0,)):
    def f(b,c,tr,d,i):
        r=root(c,lo)+tr
        for x in pat:
            if x<d:note(ins,b+x,(1 if len(pat)>1 else d),r,v)
    return f
def gallop(ins,lo,v,acc=14):
    def f(b,c,tr,d,i):
        r=root(c,lo)+tr;q=chord(c)[1]
        for j in range(int(d)):
            top=r+(12 if j%4==3 else q[2] if j%2 else 0)
            note(ins,b+j,.45,r,v+acc if j%2==0 else v+4);note(ins,b+j+.5,.22,r,v-8);note(ins,b+j+.75,.22,top,v-4)
    return f
def arp(ins,lo,v,step=.5,pat=(0,1,2,3,4,3,2,1)):
    def f(b,c,tr,d,i):
        a=voic(c,lo);a=a+[k+12 for k in a]
        n=int(d/step)
        for j in range(n):note(ins,b+j*step,step*2.2,a[pat[j%len(pat)]]+tr,v+(8 if j%4==0 else 0))
    return f
def comp(ins,lo,v,hits=((0,.4),(1.5,.4),(3,.4))):
    def f(b,c,tr,d,i):
        for h,l in hits:
            if h<d:
                for k in voic(c,lo):note(ins,b+h,l,k+tr,v)
    return f
# ---- percussions ----
BD,SN,CRASH,CYM,HH,TAMB,TOMH,TOMM,TOML=36,38,49,57,42,54,50,47,43
def dr(b,k,v):note('drum',b,.2,k,v)
def march(b,n,v=88):
    for m in range(n):
        for t,a in((0,18),(.5,-14),(.75,-10),(1,4),(1.5,-14),(1.75,-10),(2,12),(2.5,-14),(2.75,-10),(3,4),(3.25,-16),(3.5,-8),(3.75,-10)):dr(b+m*4+t,SN,v+a-16)
        note('timp',b+m*4,.8,p('D2'),v+8);note('timp',b+m*4+2,.8,p('A2'),v-6)
def taikos(b,n,v=100,fill=True):
    for m in range(n):
        pat=((0,20),(.75,-6),(1.5,6),(2,12),(2.75,-6),(3,2),(3.5,4)) if m%2==0 else((0,20),(.5,-8),(1.5,6),(2,12),(2.5,0),(3,4),(3.25,-4),(3.5,4),(3.75,8))
        for t,a in pat:note('taiko',b+m*4+t,.5,p('D3') if a>5 else p('G3'),v+a-18)
        if fill and m%4==3:
            for j,k in enumerate((TOMH,TOMH,TOMM,TOMM,TOML,TOML,TOML,TOML)):dr(b+m*4+2+j*.25,k,82+j*5)
        dr(b+m*4,BD,v)
        if m%8==0:dr(b+m*4,CRASH,96)
def kit(b,n,v=96):
    for m in range(n):
        for t in(0,.75,2,2.75):dr(b+m*4+t,BD,v)
        for t in(1,3):dr(b+m*4+t,SN,v)
        for j in range(8):dr(b+m*4+j*.5,TAMB if j%2 else HH,60+(10 if j%2 else 0))
def roll(ins,b,d,k,v0,v1,st=.125):
    n=int(d/st)
    for j in range(n):note(ins,b+j*st,st,k,v0+(v1-v0)*j/n) if ins!='drum' else dr(b+j*st,k,v0+(v1-v0)*j/n)

# ================= 1. AUBE : le calme avant, le cor annonce le thème =================
b=section('aube',92,14)
for m in range(14):
    for k in('D2','D3','A3'):note('cel',b+m*4,4,k,58)
swell('trem',b,b+32,20,110)
bars(b,['Dm','Dm','Bb','C']+['Dm','Bb','F','C','Dm','Gm','Bb','A/D'],0,arp('harp',57,62))
bars(b+8,['Bb','C'],0,pad('trem',60,50))
mel('horn',b+16,TH[:14],86);mel('horn',b+32,TH[14:],92)
bars(b+16,HC2,0,pad('trem',57,58))
mel('flute',b+32,TH[14:],62,12)
note('timp',b,2,'D2',70);note('timp',b+16,2,'D2',74);note('bell',b,4,'D4',64);note('bell',b+16,4,'A4',56)
roll('timp',b+48,8,p('A2'),30,112);roll('drum',b+52,4,SN,20,96);note('bell',b+48,4,'D4',78)
bars(b+48,['Bb','A'],0,pad('horn',52,82))
# ================= 2. MARCHE : le thème en grand =================
b=section('marche',124,24)
full('trem',b=b)
march(b,24);dr(b,CRASH,108);dr(b+32,CRASH,100);dr(b+64,CYM,108)
e=mel('horn',b,TH,100);mel('vln',b,TH,78,0);bars(b,HC2,0,pad('tbn',48,70));bars(b,HC2,0,bass('cel',36,96,(0,2)))
e=mel('tpt',b+32,TH,92);mel('vln',b+32,TH,92,12);bars(b+32,HC2,0,comp('tbn',50,84));bars(b+32,HC2,0,gallop('cel',36,84));bars(b+32,HC2,0,pad('choir',57,64))
mel('vln',b+64,TB,98);mel('horn',b+64,TB,92,-12);bars(b+64,HB,0,gallop('cel',36,86));bars(b+64,HB,0,pad('tbn',50,76));bars(b+64,HB,0,arp('pizz',62,72,.5))
roll('drum',b+92,4,SN,50,112)
# ================= 3. BATAILLE : ostinato, tambours, trompettes =================
b=section('bataille',146,32)
taikos(b,32,104)
R=['Dm','Dm','C','C','Bb','Bb','C','A']
for r in range(4):bars(b+r*32,R,0,gallop('cel',38,92))
bars(b,R,0,comp('tbn',46,88,((0,.35),(1.5,.35))));RF=[('D4',.5),('D4',.5),('F4',.5),('D4',.5),('G4',.5),('F4',.5),('E4',.5),('C4',.5)]
for r in range(4):
    bb=b+r*32
    if r>0:
        for m,c in enumerate(R):
            t={'Dm':0,'C':-2,'Bb':-4,'A':-5}[c]
            mel('vln',bb+m*4,[(k,d) for k,d in RF],80,12+t if c!='A' else 7)
CALL=[('A4',.75),('A4',.25),('D5',1.5),('E5',.5),('F5',1),('E5',1.5),('C5',.5),('G4',2),('F5',.75),('E5',.25),('D5',1.5),('C5',.5),('Bb4',1),('C5',2),('C#5',2)]
def call(ins,b,v,tr=0):
    mel(ins,b,[('A4',.75),('A4',.25),('D5',1.5),('E5',.5),('F5',1),('G5',1),('F5',.5),('E5',.5),('D5',2),('C5',.75),('C5',.25),('E5',1.5),('F5',.5),('G5',1),('E5',4),('D5',.75),('D5',.25),('F5',1.5),('G5',.5),('A5',1),('Bb5',1),('A5',.5),('G5',.5),('F5',2),('G5',1.5),('F5',.5),('E5',1),('G5',1),('A5',4)],v,tr)
call('horn',b+32,102,-12);call('tpt',b+64,98);call('horn',b+64,92,-12)
mel('tpt',b+96,TH,100);mel('horn',b+96,TH,98,-12);mel('choir',b+96,TH,84);bars(b+64,R,0,pad('choir',57,76))
dr(b+96,CYM,112)
# ================= 4. FEU DE CAMP : le thème passe en danse, en majeur =================
b=section('danse',132,24)
TM=[('F5',1),('E5',.5),('F5',.5),('C5',1),('A4',1),('Bb4',1),('A4',.5),('Bb4',.5),('G4',2),('A4',1),('G4',.5),('A4',.5),('C5',1),('F5',1),('G5',3),('C5',1),
    ('F5',1),('E5',.5),('F5',.5),('C5',1),('A5',1),('Bb5',1),('A5',.5),('G5',.5),('F5',2),('D5',.5),('E5',.5),('F5',.5),('G5',.5),('A5',.5),('G5',.5),('F5',.5),('E5',.5),('F5',2),('F5',2)]
HM=['F','Bb','F','C','F','Bb','C','F']
for r in range(3):bars(b+r*32,HM,0,comp('pizz',57,82,((1,.4),(3,.4))));bars(b+r*32,HM,0,bass('cel',41,88,(0,2)))
mel('flute',b,TM,96,12);bars(b,HM,0,arp('harp',60,64,.5,(0,2,1,3,2,4,3,2)))
mel('fid',b+32,TM,90);mel('flute',b+32,TM,72,12);mel('fid',b+64,TM,94);mel('horn',b+64,[('A4',4),('Bb4',4),('A4',4),('G4',4),('A4',4),('D5',4),('C5',4),('A4',4)],78);mel('vln',b+64,TM,84)
for m in range(24):
    for j in range(8):dr(b+m*4+j*.5,TAMB,84 if j%2 else 54)
    if m>=8:dr(b+m*4,BD,86);dr(b+m*4+2,BD,78);dr(b+m*4+1,SN,58);dr(b+m*4+3,SN,62)
# ================= 5. LE MÉCHANT : sept temps, chœur grave =================
b=section('mechant',118,16,7)
V7=['Dm','Dm','Eb','Dm','Dm','Bb','Eb','A']*2
for m,c in enumerate(V7):
    bb=b+m*7;r=root(c,36)
    for t in(0,1.5,3,4,5.5):note('cel',bb+t,.9,r,100);note('tbn',bb+t,.6,r+12,86 if m>=4 else 60)
    for t,a in((0,18),(1.5,2),(3,10),(4,2),(5,-6),(5.5,6),(6,0),(6.5,4)):note('taiko',bb+t,.5,p('D3') if a>8 else p('F3'),92+a)
    dr(bb,BD,100);dr(bb+3,SN,60)
    for k in voic(c,50):note('choir',bb,6.8,k,82 if m<8 else 100)
    for k in voic(c,62):note('trem',bb,6.8,k,66 if m<8 else 84)
    if m%4==0:note('bell',bb,5,'D4',88);dr(bb,CYM,92)
VT=[('D4',1.5),('Eb4',.5),('D4',1),('A3',4),('D4',1.5),('Eb4',.5),('F4',1),('D4',4),('G4',1.5),('F4',.5),('Eb4',1),('Bb3',4),('A3',1.5),('Bb3',.5),('C#4',1),('D4',4)]
VA=VT[:-1]+[('E4',4)]
mel('horn',b+28,VA,100);mel('tbn',b+56,VT,104);mel('horn',b+56,VT,104);mel('vln',b+84,VA,92,12);mel('tbn',b+84,VA,108);mel('tpt',b+84,VA,84)
# ================= 6. RÉPIT : le thème lent, chœur et harpe =================
b=section('repit',76,10)
full('trem','choir',b=b)
bars(b,HC2,0,arp('harp',57,68));bars(b,HC2,0,pad('choir',57,66));bars(b,HC2,0,bass('cel',38,60))
mel('flute',b,TH[:14],84,0);mel('fid',b+16,TH[14:],70);mel('vln',b+16,TH[14:],72)
note('bell',b,4,'A4',56);note('bell',b+16,4,'D5',54)
for k in('D3','A3','D4'):note('cel',b+32,8,k,56)
tempo(b+32,100);roll('timp',b+32,8,p('D2'),24,116);roll('drum',b+36,4,SN,20,108);roll('taiko',b+34,6,p('D3'),30,110,.25)
# ================= 7. POURSUITE : violon rapide et batterie =================
b=section('poursuite',158,32)
kit(b,32,100)
R2=['Dm','F','C','Gm','Dm','F','Bb','A']
for r,H in enumerate((R2,R2,R,HB)):bars(b+r*32,H,0,gallop('cel',38,90))
def run(ins,b,H,v,tr=0):
    for i,c in enumerate(H):
        a=voic(c,62);a=a+[a[0]+12]
        for j,x in enumerate((0,1,2,1,3,2,1,2,0,1,2,3,2,1,2,1)):note(ins,b+i*4+j*.25,.24,a[x]+tr,v+(12 if j%4==0 else 0))
run('pizz',b,R2,82);run('fid',b+32,R2,84);run('vln',b+64,R,72);run('pizz',b+96,HB,86,12)
bars(b+32,R2,0,comp('tbn',48,84,((0,.4),(1.5,.4),(3,.4))));call('tpt',b+64,94);call('horn',b+64,96,-12)
mel('vln',b+96,TB,98);mel('horn',b+96,TB,98,-12);mel('tpt',b+96,TB,86);bars(b+96,HB,0,pad('choir',57,80));
dr(b+32,CRASH,100);dr(b+64,CRASH,104);dr(b+96,CYM,110);roll('drum',b+124,4,SN,50,116)
# ================= 8. FINAL : un ton plus haut, tout l'orchestre =================
b=section('final',140,40);T=2
taikos(b,40,108);march(b,40,74)
for r in range(5):bars(b+r*32,HC2 if r!=2 else HB,T,gallop('cel',36,92))
for r,TT in enumerate((TH,TH,TB,TH,TH)):
    bb=b+r*32;H=HC2 if r!=2 else HB
    mel('horn',bb,TT,106,T-12 if r==2 else T);mel('vln',bb,TT,94,T+(12 if r in(1,3,4) else 0));bars(bb,H,T,pad('tbn',48,86));dr(bb,CYM,112)
    if r:mel('tpt',bb,TT,96,T);bars(bb,H,T,pad('choir',60,88))
    if r in(1,4):run('fid',bb,[c.split('/')[0] for c in H],66,T)
    if r>=3:mel('choir',bb,TT,96,T);mel('bell',bb,[(k,d) for k,d in TT],62,T)
CNT=[('A4',2),('F4',2),('D4',2),('F4',2),('C5',2),('A4',2),('E4',2),('G4',2),('F4',2),('A4',2),('Bb4',2),('G4',2),('F4',2),('G4',2),('E4',2),('F4',2)]
mel('tbn',b+96,CNT,100,T);mel('tbn',b+128,CNT,104,T)
# accord de fin
b=section('fin',140,4)
for ins,ks in(('horn','E4 B3 G4'),('tpt','E5 B4 G4'),('tbn','E3 B2 E2'),('vln','E5 G5 B5'),('choir','E4 G4 B4 E5'),('cel','E2 B2 E3')):
    for k in ks.split():note(ins,b,.5,k,112);note(ins,b+1.5,.5,k,112);note(ins,b+3,6,k,114)
for t in(0,1.5,3):note('timp',b+t,1.5,'E2',120);dr(b+t,BD,118);dr(b+t,CYM,112);note('taiko',b+t,1,'D3',122)
roll('timp',b+4,4,p('E2'),110,40);note('bell',b+3,6,'E4',100)
# ---- écriture ----
mid=mido.MidiFile(ticks_per_beat=TPB);tk=mido.MidiTrack();mid.tracks.append(tk)
for n,(c,prg,v,pan,rv) in CH.items():
    tk.append(mido.Message('program_change',channel=c,program=prg));
    for cc,x in((7,v),(10,pan),(91,rv),(93,8),(11,127)):tk.append(mido.Message('control_change',channel=c,control=cc,value=x))
L=EV+[(t,-1,mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(q))) for t,q in TEMPO];L.sort(key=lambda e:(e[0],e[1]));last=0
for t,_,m in L:
    tt=round(t*TPB);tk.append(m.copy(time=tt-last));last=tt
mid.save('siege.mid')
def sec(b):
    s=0;T_=sorted(TEMPO)
    for i,(t,q) in enumerate(T_):
        e=T_[i+1][0] if i+1<len(T_) else 1e9
        if b<=t:break
        s+=(min(b,e)-t)*60/q
    return s
import json;json.dump({n:round(sec(b),3) for n,b,_ in SEC},open('sections.json','w'));print({n:round(sec(b),1) for n,b,_ in SEC},'total',round(mid.length,1))

# découpe : une phase par fichier, avec sa queue de réverbération
O={};k=[s for s in SEC if s[0]!='fin']
for i,(n,b,m) in enumerate(k):
    e=b+m*(7 if n=='mechant' else 4);O[n]=[sec(b),sec(e)-sec(b)]
f=[s for s in SEC if s[0]=='fin'][0];O['fin']=[sec(f[1]),sec(f[1]+16)-sec(f[1])]
json.dump(O,open('cuts.json','w'));print(O)
