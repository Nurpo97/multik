# Дауыс + музыка (кодпен жазылған) + дыбыс әсерлері -> дыбыс.wav, timeline.json
import json,subprocess,wave,numpy as np
V='дауыс/шыңғысхан_карта/';O='мультик/шыңғысхан_карта/';SR=48000
T=json.load(open(O+'мәтін.json'));t=.35;S=[];W=[];subs=[]
for i,x in enumerate(T,1):
    w=json.load(open(f'{V}s{i}.json'));tk=[a.replace('~',' —') for a in x.replace(' —','~').split()];assert len(w)==len(tk),i
    S.append(t);ws=[dict(w=a,t=t+q['t'],e=t+q['t']+q['d']) for a,q in zip(tk,w)];W.append(ws);g=[]
    sen=[]
    for q in ws:
        g.append(q)
        if q['w'][-1] in '.!':sen.append(g);g=[]
    for g in sen:
        L=len(' '.join(a['w'] for a in g));P=[g]
        if L>84:
            k=min(range(1,len(g)),key=lambda k:abs(len(' '.join(a['w'] for a in g[:k]))-L/2)-(8 if g[k-1]['w'][-1]==',' else 0));P=[g[:k],g[k:]]
        for h in P:subs.append([round(h[0]['t']-.05,2),round(h[-1]['e'],2),[[a['w'],round(a['t'],2)] for a in h]])
    t=ws[-1]['e']+(.5 if i<len(T) else 2.4)
for a,b in zip(subs,subs[1:]):
    if b[0]-a[1]<.8:a[1]=b[0]
dur=round(t,2)
# ескі сөйлем нөмірлері: 1, сосын 2.. -> 6..; b — жаңа 4 сөйлем (туғанынан 1206-ға дейін)
j=lambda i:i if i==1 else i+4
def at(i,p,o=-.1,b=0):
    for q in W[(b+1 if b else j(i))-1]:
        if q['w'].lower().startswith(p.lower()):return round(q['t']+o,2)
    raise SystemExit(f'{i} {p}')
s=lambda i:round(S[j(i)-1]-.2,2)
b=lambda i:round(S[i]-.2,2)
# [басы, түрі, көрініс]
shots=[[0,'3d','riders'],[b(1),'map',0],[at(0,'Делүн',b=1),'3d','birth'],[b(2)+.05,'3d','kosh'],[b(3),'3d','escape'],[b(4),'map',0],[at(4,'өзен'),'3d','flood'],[s(5),'map',0],[s(6)+.1,'3d','zhongdu'],[s(7),'map',0],[s(9)+.05,'3d','otrar'],[s(10),'map',0],[at(11,'Оның'),'3d','farewell'],[s(12),'map',0]]
m=dict(s=[s(i) for i in range(1,13)],b=[b(i) for i in range(1,5)],tat=at(0,'татарларды',b=4),ker=at(0,'керейлер',b=4),nai=at(0,'наймандарды',b=4),run=at(0,'Бірақ',b=3),left=at(0,'Руластары',b=2),qur=at(2,'ұлы'),tribes=at(2,'Дала'),uyg=at(3,'ұйғырлар'),dam=at(4,'Бірақ'),caravan=at(8,'моңғол'),khw=at(8,'Хорезммен'),bukh=at(10,'Бұхара'),sam=at(10,'Самарқанды'),fall=at(10,'Көп'),xi=at(11,'Си'),end=at(12,'Тіркелуді'),pac=at(12,'Тынық'),cas=at(12,'Каспий'),jety=at(7,'Жетісуға'),jin=at(5,'Цзинь'))
json.dump(dict(dur=dur,subs=subs,shots=shots,m=m),open(O+'timeline.json','w'),ensure_ascii=False)
N=int(dur*SR);rng=np.random.default_rng(4);voice=np.zeros(N+SR*2);fx=voice.copy();mu=np.zeros((2,N+SR*2))
def put(b,a,x,g=1):
    k=int(x*SR)
    if k<0:a=a[-k:];k=0
    n=min(len(a),len(b)-k);b[k:k+n]+=a[:n]*g if n>0 else 0
for i,x in enumerate(S,1):put(voice,np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{V}s{i}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32),x)
def band(n,f,q=.5):
    F=np.fft.rfftfreq(n,1/SR);b=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*np.exp(-(np.log(np.maximum(F,1)/f)/q)**2),n);return b/b.std()
def whoosh():
    n=int(.7*SR);u=np.linspace(0,1,n);o=sum(band(n,f,.33)*np.exp(-((u-.12-j*.08)/.13)**2) for j,f in enumerate(np.geomspace(240,2800,9)));return o/np.abs(o).max()*np.sin(np.pi*u)**.6
def hit(f0=46,d=1.3):
    n=int(d*SR);u=np.arange(n)/SR;return (np.sin(2*np.pi*np.cumsum(f0+70*np.exp(-u*22))/SR)*np.exp(-u*4)+rng.standard_normal(n)*np.exp(-u*60)*.15)*np.minimum(1,u*400)
def pluck(f,d=1.6):   # домбыра шегі
    n=int(d*SR);p=int(SR/f);b=rng.standard_normal(p);b=np.convolve(b,np.ones(5)/5,'same');o=np.zeros(n);y=b.copy()
    for k in range(0,n,p):
        m=min(p,n-k);o[k:k+m]=y[:m];y=.996*(.5*y+.5*np.roll(y,1))
    return o/np.abs(o).max()*np.exp(-np.arange(n)/SR*1.6)
def rumble(d,f,q=.5):
    n=int(d*SR);e=np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/(.35*SR));return band(n,f,q)*e
def seg(n):
    k=[q[2] for q in shots].index(n);return shots[k][0],shots[k+1][0]
for q in shots[1:]:put(fx,whoosh(),q[0]-.3,.16)
for x in(m['tat'],m['ker'],m['nai'],m['run'],m['tribes'],m['jin'],m['dam'],m['fall'],m['xi'],m['cas']):put(fx,hit(),x,.3)
def hoofs(a,b,r,g):
    for i in range(int((b-a)*r)):
        x=a+(i+.35*rng.random())/r;n=int(.09*SR);u=np.arange(n)/SR;put(fx,band(n,150+130*rng.random(),.6)*np.exp(-u*48),x,g*(.5+.5*rng.random()))
a,b=seg('riders');hoofs(a,b,17,.055);a,b=seg('farewell');hoofs(a,b,5,.03)
a,b=seg('flood');put(fx,rumble(b-a,900,.9),a,.010);put(fx,rumble(b-m['dam']+.3,420,1.1),m['dam'],.05)
a,b=seg('zhongdu');put(fx,rumble(b-a,300,1.0),a,.025)
for i in range(70):put(fx,band(700,2400,.6)*np.exp(-np.arange(700)/90),a+rng.random()*(b-a),.03*rng.random())
for x in(1.1,2.6):put(fx,hit(38),a+x,.22)
a,b=seg('otrar');put(fx,rumble(b-a,110,.7),a,.03);hoofs(a,b,12,.018)
a,b_=seg('escape');hoofs(m['run'],b_,14,.035);put(fx,rumble(b_-a,900,.8),a,.012);a,b_=seg('kosh');put(fx,rumble(b_-a,500,.6),a,.02);a,b_=seg('birth');put(fx,rumble(b_-a,900,.8),a,.012)
# музыка: ре минор пентатоника, домбыра ырғағы, барабан, созылыңқы төмен дыбыс
B=60/92;nt=lambda k:146.83*2**(k/12);bars=int(dur/(B*4))+1
pat=[[0,0,7,0,10,7,5,3],[0,0,7,0,12,10,7,5],[-4,-4,3,-4,8,7,3,0],[-2,-2,5,-2,10,7,5,-2]]
C={}
def pk(k):
    if k not in C:C[k]=pluck(nt(k))
    return C[k]
u=np.arange(N+SR*2)/SR
for k,(f,g) in enumerate([(73.4,.05),(110,.03),(146.8,.02),(73.9,.04)]):mu[k%2]+=g*np.sin(2*np.pi*f*u+.6*np.sin(2*np.pi*f*2*u))*(.75+.25*np.sin(u*.5+k))
for b0 in range(bars):
    p=pat[(b0//2)%4]
    for j in range(8):
        x=(b0*4+j*.5)*B
        if x>dur-1.4:break
        q=pk(p[j]);put(mu[0],q,x,.15);put(mu[1],q,x+.012,.13)
        if b0%4==3 and j%2==0:put(mu[1],pk(p[j]+12),x+.25*B,.06)
    for j,g in((0,.32),(1.5,.16),(2,.24),(3.5,.14)):
        x=(b0*4+j)*B
        if x<dur-1.4:[put(mu[c],hit(52,.5),x,g) for c in(0,1)]
env=np.convolve(np.abs(voice),np.ones(4800)/4800,'same');duck=1-.55*np.clip(env/.05,0,1);duck=np.convolve(duck,np.ones(9600)/9600,'same')
fd=np.clip((dur-u)/1.2,0,1)*np.clip(u/.4,0,1)
mix=np.stack([voice+fx*fd+mu[c]*.9*duck*fd for c in(0,1)],1)[:N];pk0=np.abs(mix).max();mix*=min(1,.97/pk0)
with wave.open(O+'дыбыс.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
print(dur,round(pk0,2),shots);print(' | '.join(' '.join(a[0] for a in q[2]) for q in subs));print(m)
r=lambda x:20*np.log10(x[:N][np.abs(voice[:N])>.02].std());print('дБ дауыс/музыка/әсер',r(voice),r(mu[0]*.9*duck*fd),r(fx))
