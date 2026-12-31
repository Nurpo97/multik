# музыка + дыбыс эффектілері + дауыс -> .tmp/mix3d.wav. Эффектілер кестедегі кадрдың ішіндегі қимылға байланған.
import json,re,wave,numpy as np
src=open('мультик/шыңғысхан_1/build_audio.py').read()
a=src.index('for i,t in enumerate(sh[1:])');MIX=src[src.index('# ---- микс'):];b=src.index('# ---- микс')
head=src[:a].replace("D+'timeline.json'","'мультик/шыңғысхан_1_3d/timeline.json'").replace(".tmp/voice.wav",".tmp/voice3d.wav").replace("json.load(open('.tmp/shots.json'))","[k['t'] for k in KS]")
KS=json.load(open('мультик/шыңғысхан_1_3d/кесте.json'));exec(head)
K={k['n']:(k['t'],k['e']) for k in KS}
for i,t in enumerate(sh[1:]):add(wh[i%4],t-.25,fx,.12)
for t in [wt('s01','Шыңғысхан'),wt('s09','ұстап'),wt('s13','Темүжін',1),wt('s14','кім')]:add(boom(),t,fx,.24)
for x in np.arange(.2,4.2,1.2):add(drum(48,.4),x,fx,.5);add(drum(44,.4),x+.22,fx,.34)
def bed(a,b,lo,hi,g,am=.3):
    d=b-a;x=noise(d,lo,hi);t=tt(d)[:len(x)];x=x/np.std(x)*(1-am+am*np.sin(2*np.pi*.23*t+1))*env(len(x),.5,.5);add(x.astype(np.float32),a,fx,g)
# тұяқ: v — жылдамдық, L — цикл ұзындығы, o — аяқтың кезегі: суреттегі жүріспен бірдей
def steps(n,v,L,o,g,t0=0,t1=None,near=1):
    a,e=K[n];t1=t1 or e-a
    for q in range(near):
        for i in range(int((t1-t0)*v/L)+2):
            for j,p in enumerate(o):
                t=t0+(i-p+q*.37)*L/v
                if t0<=t<t1:add(hoof(),a+t,fx,g*(.75+.4*rg.random()))
W=(1.35,(0,.5,.75,.25));T=(2.0,(0,.5));G=(3.3,(0,.12,.55,.67))
for n,v,g,k in ((21,1.15,.05,2),(22,1.25,.11,1),(28,1.35,.07,3),(35,1.45,.12,1),(37,1.2,.09,2),(44,1.45,.10,3),(45,1.45,.06,4)):steps(n,v,*W,g,near=k,t1=2.6 if n==35 else None)
steps(24,2.6,*T,.05,0,5.2,4);steps(29,2.3,*T,.07,0,4.4,4);steps(41,2.9,*T,.04)
for n,v,g,k in ((27,8.6,.11,2),(31,8.2,.20,1),(33,7,.12,5),(38,8.8,.19,3),(39,6.2,.05,2)):steps(n,v,*G,g,near=k)
def creak(n,v,g):
    a,e=K[n]
    for t in np.arange(a+.3,e-.3,1.15*np.pi/v/2):
        x=tt(.32);f=330+60*rg.random();add((np.sin(2*np.pi*(f*x+30*np.sin(9*x)))*env(len(x),.08,.18)*(.5+.5*np.sign(np.sin(2*np.pi*46*x)))*.12).astype(np.float32),t,fx,g)
for n,v in ((21,1.15),(28,1.35),(37,1.2)):creak(n,v,.6)
bed(0,dur-.6,120,520,.006)
for n in (21,22,23,50):bed(*K[n],250,900,.026,.5)
for n in (30,31,42):bed(*K[n],180,700,.040,.5)
for n in (34,41,51):bed(*K[n],250,900,.018,.5)
for n in (5,11,16,36,45):bed(*K[n],400,2600,.011,.4)
bed(*K[31],1800,7000,.016,.1);bed(*K[42],300,2200,.022,.6)
for n in (18,19,20,26,44,45,47):
    a,e=K[n]
    for _ in range(int((e-a)*9)):q=tt(.03);add((rg.standard_normal(len(q))*np.exp(-q*220)).astype(np.float32),a+rg.random()*(e-a-.05),fx,.04+.08*rg.random())
def thunder():
    d=3.2;x=noise(d,30,170);t=tt(d)[:len(x)];x=x/np.std(x)*np.exp(-t*1.15)*(1+.6*np.sin(2*np.pi*3.1*t)*np.exp(-t));c=noise(d,300,2500);return ((x*.16+c/np.std(c)*np.exp(-t*9)*.10)*env(len(x),.02,1)).astype(np.float32)
for t in (1.5,4.0):add(thunder(),K[31][0]+t+.15,fx,.75)
add(howl(),K[4][0]+.5,fx,.36);add(howl(),K[53][0]+1.4,fx,.34)
add(cry(),K[23][0]+.4,fx,.5);add(cry(),K[36][0]+.7,fx,.5);add(cry(),K[22][0]+2.6,fx,.25)
sn=wt('s06','Жебелер')+.95;add(crack(),sn,fx,.13)
for i in range(4):add(whoosh(.35),K[19][0]+.6+i*1.2,fx,.05)
# билеген халық: аяқтың дүрсілі мен шапалақ
a,e=K[32]
for x in np.arange(a,e-.1,.62):
    add(drum(66,.35),x+.31,fx,.20)
    for _ in range(5):add(hoof(),x+.29+.05*rg.random(),fx,.05)
# тостаған
x=tt(1.2);add((sum(np.sin(2*np.pi*f*x)*np.exp(-x*d) for f,d in ((1240,4),(2710,6),(4130,9)))*.05).astype(np.float32),K[26][0]+.15,fx,.7)
exec(MIX.replace('.tmp/mix0.wav','.tmp/mix3d.wav').replace("fx шың","эффект шыңы"))
