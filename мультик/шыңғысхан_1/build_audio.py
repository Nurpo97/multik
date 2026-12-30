# музыка + дыбыс эффектілері + дауыс -> .tmp/mix.wav
import json,wave,numpy as np
SR=48000;D='мультик/шыңғысхан_1/';TL=json.load(open(D+'timeline.json'));dur=TL['dur'];N=int(dur*SR);rg=np.random.default_rng(7)
sh=json.load(open('.tmp/shots.json'));sc={k:v['t'] for k,v in TL['scenes'].items()}
def wt(s,q,n=0):return [x for x in TL['scenes'][s]['w'] if x[2].strip('«»').startswith(q)][n][0]
w=wave.open('.tmp/voice.wav');vo=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768;vo=np.pad(vo,(0,max(0,N-len(vo))))[:N]
mus=np.zeros(N+SR*6,np.float32);fx=np.zeros(N+SR*6,np.float32)
def add(b,t,a,g=1.):
    i=int(t*SR)
    if i<0 or i>=N:return
    e=min(len(b),len(a)-i);b_=b[:0];a[i:i+e]+=b[:e]*g
tt=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);H=1/(1+(f/hi)**4)
    if lo:H=H*(f/lo)**2/(1+(f/lo)**2)
    return np.fft.irfft(F*H,len(x)).astype(np.float32)
def env(n,a,r):e=np.ones(n);A=min(n,int(a*SR));R=min(n,int(r*SR));e[:A]*=np.linspace(0,1,A)**1.5;e[-R:]*=np.linspace(1,0,R)**1.5;return e
def bow(f,d,b=1.):
    # морин хуурға ұқсас ысқышты үн
    t=tt(d+.5);v=1+.006*np.sin(2*np.pi*5.3*t)*np.clip(t*1.5-.4,0,1);ph=2*np.pi*np.cumsum(f*v)/SR;x=sum(np.sin(k*ph+k)*(1/k**1.15)*(1.5 if 380<k*f<800 or 1300<k*f<2100 else .7) for k in range(1,14) if k*f<7000)
    return (x*env(len(t),.13,.5)*(1+.03*rg.standard_normal(len(t)))*b).astype(np.float32)*.13
def drum(f=62,d=.7,s=.9):
    t=tt(d);x=np.sin(2*np.pi*(f*t+18*(1-np.exp(-t*22))/22*2))*np.exp(-t*6)+filt(rg.standard_normal(len(t)),200,1800)*np.exp(-t*45)*.7
    return (x*s).astype(np.float32)
D0=73.416;pent=[0,3,5,7,10,12,15,17,19];hz=lambda s:D0*2*2**(s/12)
# бөлімдер: (басы, көңіл күй)
sec=[(0,'dark'),(wt('s01','Кейін'),'epic'),(wt('s01','Бірақ'),'calm'),(sc['s02'],'calm'),(sc['s03'],'myst'),(sc['s04'],'calm'),(wt('s04','Көп'),'sad'),(sc['s05'],'myst'),(sc['s06'],'calm'),(sc['s07'],'sad'),(wt('s07','Ешкім'),'epic'),(sc['s08'],'epic'),(wt('s08','Бір'),'calm'),(wt('s08','кейін'),'war'),(sc['s09'],'calm'),(wt('s09','Сол'),'war'),(wt('s09','Ханды'),'sad'),(sc['s10'],'epic'),(wt('s10','Құтұла',1),'war'),(wt('s10','Бірақ'),'sad'),(sc['s11'],'calm'),(wt('s11','ауылына'),'war'),(sc['s12'],'sad'),(wt('s12','Шіледу'),'war'),(wt('s12','Ал'),'sad'),(sc['s13'],'war'),(wt('s13','Дәл'),'myst'),(wt('s13','Әкесі'),'epic'),(sc['s14'],'sad'),(wt('s14','Жауабы'),'epic'),(dur+1,'x')]
M={'dark':(1.1,.5,0,0),'calm':(.62,.8,1,0),'myst':(1.0,.6,3,0),'sad':(.95,.8,0,0),'epic':(.52,1.0,1,1),'war':(.34,.8,0,2)}
P=[[0,3,2,3,1,0],[4,3,2,1,2,0],[2,3,4,5,4,3],[5,4,3,4,2,1,0],[3,2,3,5,4]]
for (a,m),(b,_) in zip(sec,sec[1:]):
    beat,g,up,dr=M[m];t=a;d=b-a
    n=tt(d+1.2);root=D0*(1 if m!='sad' else .891);x=sum(np.sin(2*np.pi*root*k*n+k)*(1/k)*(1+.35*np.sin(2*np.pi*(.11+.05*k)*n+k*2)) for k in (1,2,3,4,6,8,9));x+=.5*np.sin(2*np.pi*root*1.5*n)
    add((x*env(len(n),1.1,1.2)*.05).astype(np.float32),a,mus,.9 if m!='myst' else .7)
    if m=='myst':
        q=tt(d+1);y=sum(np.sin(2*np.pi*hz(s)*2*q+s)*(.5+.5*np.sin(2*np.pi*.17*q+s)) for s in (0,7,12,15));add((y*env(len(q),1,1)*.014).astype(np.float32),a,mus)
    i=0
    while t<b-.4:
        ph=P[int(rg.integers(len(P)))]
        for j,s in enumerate(ph):
            L=beat*(2 if j==len(ph)-1 else [1,1,1.5,.5][j%4])*(2 if m=='war' else 1)
            if t>=b-.2:break
            add(bow(hz(pent[min(8,s+up)])*(1 if m!='war' else .5),L*.96),t,mus,g*.62)
            if m=='epic':add(bow(hz(pent[min(8,s+up)])*.5,L*.96),t,mus,g*.5)
            t+=L
        t+=beat*(1.5 if m in('sad','myst','dark') else .5)
    if dr:
        t=a;i=0;st=.52 if dr==1 else .34
        while t<b-.1:
            if dr==1 and i%4 in(0,3) or dr==2 and i%4!=2:add(drum(58 if i%4==0 else 78),t,mus,.32 if i%4==0 else .19)
            t+=st;i+=1
# жаңғырық
k=int(2.6*SR);ir=filt(rg.standard_normal(k),150,3800)*np.exp(-np.arange(k)/SR*2.4);ir/=np.sqrt((ir**2).sum());n=len(mus)+k;wet=np.fft.irfft(np.fft.rfft(mus,n)*np.fft.rfft(ir,n),n)[:len(mus)];mus=(mus*.75+wet*.5).astype(np.float32)
# ---- эффектілер ----
def noise(d,lo,hi):return filt(rg.standard_normal(int(d*SR)),lo,hi)
def whoosh(d=.75):
    n=int(d*SR);t=np.linspace(0,1,n);a=noise(d,250,1100);b=noise(d,900,4200);e=np.sin(np.pi*t**.8)**2;return (e*(a*(1-t)+b*t)*1.2).astype(np.float32)
def boom():t=tt(2);return ((np.sin(2*np.pi*(44*t+7*(1-np.exp(-t*9))))*np.exp(-t*2.1)+noise(2,40,300)*np.exp(-t*5)*2)*.8).astype(np.float32)
def hoof():t=tt(.13);return ((np.sin(2*np.pi*95*t)*np.exp(-t*42)+noise(.13,150,900)*np.exp(-t*55)*2.2)*.7).astype(np.float32)
def crack():t=tt(.3);return ((noise(.3,900,7000)*np.exp(-t*38)*4+np.sin(2*np.pi*320*t)*np.exp(-t*55))).astype(np.float32)
def howl():
    t=tt(2.4);f=np.interp(t,[0,.4,1.3,2.4],[300,560,600,380])*(1+.012*np.sin(2*np.pi*5*t));p=2*np.pi*np.cumsum(f)/SR;return ((np.sin(p)+.35*np.sin(2*p)+.12*np.sin(3*p))*env(len(t),.3,.9)*.3).astype(np.float32)
def cry():
    t=tt(.55);f=np.interp(t,[0,.08,.55],[2300,2900,1900]);p=2*np.pi*np.cumsum(f)/SR;return ((np.sin(p)+.4*np.sign(np.sin(p*1.01))*.4)*env(len(t),.02,.35)*.18).astype(np.float32)
wh=[whoosh(.6+.1*i) for i in range(4)]
for i,t in enumerate(sh[1:]):add(wh[i%4],t-.25,fx,.17)
for t in [wt('s01','Шыңғысхан'),wt('s01','Бәрін')+.1,wt('s08','өлтіртеді'),wt('s09','ұстап'),wt('s09','Ханды'),wt('s10','он')+.9,wt('s13','Темүжін',1),wt('s14','кім'),wt('s13','шамамен'),wt('s06','Бірге')]:add(boom(),t,fx,.26)
for b in np.arange(.2,wt('s01','Кейін')-.4,2*np.pi/2.6/2):add(drum(48,.4),b,fx,.6);add(drum(44,.4),b+.22,fx,.4)
def gallop(a,b,n=2,g=.2):
    for q in range(n):
        t=a+q*.11
        while t<b:
            for o,v in ((0,.8),(.1,.7),(.22,1)):add(hoof(),t+o+rg.random()*.02,fx,g*v*(.7+.5*rg.random()))
            t+=2*np.pi/13
nx=lambda t:min([x for x in sh if x>t+.3]+[dur])
for t,n,g in [(wt('s01','Кейін'),5,.13),(wt('s01','сатқындық'),4,.13),(wt('s08','кейін'),3,.2),(wt('s09','Сол'),3,.15),(wt('s10','Құтұла',1),5,.15),(wt('s11','ауылына'),2,.25),(wt('s12','Шіледу'),3,.2),(sc['s13'],4,.14)]:gallop(t,nx(t)-.1,n,g)
def bed(a,b,lo,hi,g,am=.3):
    d=b-a;x=noise(d,lo,hi);t=tt(d)[:len(x)];x=x/np.std(x)*(1-am+am*np.sin(2*np.pi*.23*t+1))*env(len(x),.5,.5);add(x.astype(np.float32),a,fx,g)
bed(0,dur-.6,120,520,.006)
for a in ['Бірақ','Небәрі','Жалғыз']:bed(wt('s14',a),nx(wt('s14',a)),250,900,.03,.5)
bed(wt('s10','Ақыры'),nx(wt('s10','Ақыры')),250,900,.03,.5)
for a,b in ((wt('s03','үлкен'),wt('s03','Онон')),(wt('s11','Бірде'),wt('s11','Меркіт')),(wt('s12','Ал'),wt('s12','Осылай'))):bed(a,b,400,2600,.014,.4)
for a,b in ((wt('s04','Үлкен'),sc['s05']),(wt('s10','Моңғолдар'),wt('s10','Құтұла',1)),(wt('s12','Осылай'),wt('s12','Меркіттер'))):
    for _ in range(int((b-a)*11)):q=tt(.03);add((rg.standard_normal(len(q))*np.exp(-q*220)).astype(np.float32),a+rg.random()*(b-a),fx,.05+.1*rg.random())
add(howl(),wt('s01','Көк')+.25,fx,.45);add(howl(),sc['s03']+2.6,fx,.2)
add(cry(),wt('s07','Қаршыға')+.3,fx,.6);add(cry(),wt('s11','Бірде')+.8,fx,.6);add(cry(),wt('s11','Есукей')-.6,fx,.4)
add(crack(),wt('s06','сынады'),fx,.1);add(crack(),wt('s06','сынасыңдар'),fx,.08)
for i in range(18):add(whoosh(.3),wt('s10','Құтұла',1)+rg.random()*3,fx,.12)
# ---- микс: дауыс кезінде музыка бәсеңдейді ----
lv=np.abs(vo);b=480;e=lv[:N//b*b].reshape(-1,b).max(1);e=np.convolve((e>.02).astype(float),np.ones(45)/45,'same');duck=np.interp(np.arange(N),np.arange(len(e))*b,1-.62*np.clip(e*1.6,0,1))
v_rms=np.sqrt((vo[lv>.02]**2).mean());m=mus[:N];m=m/np.sqrt((m**2).mean())*v_rms*10**(-9/20)*duck
fade=np.ones(N);fade[-int(1.6*SR):]=np.linspace(1,0,int(1.6*SR));mix=(vo+m*fade+fx[:N]*fade*(.55+.45*duck)).astype(np.float32)
print('дауыс/музыка дБ',20*np.log10(v_rms/np.sqrt((m[lv>.02]**2).mean())),'шың',np.abs(mix).max())
fp=np.abs(fx).max();print('fx шың',fp,'t',np.abs(fx).argmax()/SR);mix=mix/np.abs(mix).max()*.97
w=wave.open('.tmp/mix0.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32000).astype(np.int16).tobytes());w.close()
