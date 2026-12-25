# Музыка мен дыбыс эффектілері: бәрі кодпен жазылған. Нәтиже: дауыс/ауыл_бәрі.wav
import numpy as np, wave, subprocess, os
SR=44100; D=39.0; N=int(SR*D); rng=np.random.default_rng(7)
mus=np.zeros(N); fx=np.zeros(N); vo=np.zeros(N)
def add(b,x,t,g=1):
    i=int(t*SR)
    if i<N: x=x[:N-i]; b[i:i+len(x)]+=x*g
T=lambda d:np.arange(int(d*SR))/SR
def env(x,a=.005,r=.05):
    n=len(x);A=max(1,int(a*SR));R=max(1,int(r*SR));e=np.ones(n);e[:A]=np.linspace(0,1,A);e[-R:]*=np.linspace(1,0,R);return x*e
def lp(x,fc):  # FFT сүзгі
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def bp(x,a,b): return lp(x,b)-lp(x,a)
noise=lambda d:rng.uniform(-1,1,int(d*SR))
C={}
def pluck(m,d=.7):   # домбыра тәрізді ішек (Karplus-Strong)
    if (m,d) in C:return C[m,d]
    f=440*2**((m-69)/12);p=int(SR/f);b=lp(np.tile(rng.uniform(-1,1,p),3),3800)[p:2*p];out=[]
    for _ in range(int(d*SR/p)+1): out.append(b); b=.496*(b+np.roll(b,1))
    y=env(np.concatenate(out)[:int(d*SR)],.001,.08);C[m,d]=y/np.abs(y).max();return C[m,d]
def kick(): t=T(.16);return np.sin(2*np.pi*(45*t+ -5*np.exp(-t*30)))*np.exp(-t*22)
def shk(): return bp(noise(.05),4000,11000)*np.exp(-T(.05)*70)
bt=60/138
def groove(t0,t1,mel,bass,g=1,drums=True):
    k=0;t=t0
    while t<t1-.05:
        m=mel[k%len(mel)]
        if m: add(mus,pluck(m),t,.34*g); add(mus,pluck(m-12),t+.008,.16*g)
        if k%4==0: add(mus,pluck(bass[(k//4)%len(bass)],.9),t,.4*g)
        if drums:
            if k%4==0: add(mus,kick(),t,.55*g)
            add(mus,shk(),t,(.22 if k%4==2 else .1)*g)
        k+=1;t+=bt/2
A=[69,72,74,76,74,72,69,0,67,69,72,74,72,69,67,0,69,72,74,76,79,76,74,72,74,72,69,67,69,0,69,0]
Bm=[76,76,79,76,74,72,74,0,72,72,74,72,69,67,69,0]
groove(1.75,3,[69,0,69,72],[45],.7); groove(3,8.75,A,[45,45,43,45]); groove(10.5,15.5,Bm+A,[45,41,43,45]); groove(16.85,19.5,[m+3 if m else 0 for m in A],[48,48,46,48],1.05)
for i,(m,t) in enumerate([(69,8.95),(67,9.35),(64,9.75),(57,10.15)]): add(mus,pluck(m,1.1),t,.4)
groove(19.6,23.8,[69,0,76,0,74,0,72,0,69,0,72,0,67,0,69,0],[45,45,41,43],.6,False)
groove(26.6,29.0,[72,0,76,0,79,0,76,0],[48,43],.55,False)
for m,t in [(76,29.05),(72,29.2),(69,29.35),(63,29.55)]: add(mus,pluck(m,.9),t,.35)
for m,t in [(57,33.0),(57,33.25),(52,33.6),(45,34.1),(57,34.1),(64,34.1)]: add(mus,pluck(m,.7),t,.5)
groove(34.7,38.6,Bm,[45,41,43,45],.9)
for m in (45,57,64,69): add(mus,pluck(m,.35),38.62,.3)
# --- эффектілер
def whoosh(d=.35): x=bp(noise(d),500,3500);return x*np.sin(np.pi*np.linspace(0,1,len(x)))**2
def tone(f0,f1,d,dec=6): t=T(d);f=np.linspace(f0,f1,len(t));return env(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*dec))
def buzz(d): t=T(d);return env(np.sign(np.sin(2*np.pi*155*t))*.5*(.6+.4*np.sin(2*np.pi*28*t)),.01,.03)
def step(): return lp(noise(.07),900)*np.exp(-T(.07)*55)*3
def saw(ph): return 2*(ph%1)-1
def bray():   # есек ақыруы
    out=[]
    for f0,f1,d,g in [(520,760,.3,.6),(230,170,.38,1),(540,790,.28,.6),(220,150,.5,1)]:
        t=T(d);f=np.linspace(f0,f1,len(t))*(1+.03*np.sin(2*np.pi*31*t));x=saw(np.cumsum(f)/SR)+.35*rng.uniform(-1,1,len(t))
        x=bp(x,500,1500)*1.6+bp(x,2000,3200)*.7;out.append(env(x*g*(.75+.25*np.sin(2*np.pi*27*t)),.03,.08))
    return np.concatenate(out)
def baa(f=330): t=T(.55);x=saw(np.cumsum(f*(1+.04*np.sin(2*np.pi*8*t)))/SR if False else np.cumsum(f*(1+.04*np.sin(2*np.pi*8*t)))/SR);return env(bp(x,600,1800)*(.6+.4*np.sin(2*np.pi*8*t)),.05,.15)
def engine(d,f,g): t=T(d);x=saw(np.cumsum(f*(1+.08*np.sin(2*np.pi*3*t)))/SR);return env(lp(x+.5*noise(d)[:len(t)],g),.08,.15)
add(fx,buzz(.7),0,.22);add(fx,buzz(.4),1,.22);add(fx,tone(1200,1200,.25,14),0,.25);add(fx,tone(1600,1600,.3,12),.1,.25)
add(fx,tone(300,1100,.28,3),1.75,.3)
for t in (2.85,10.4,12.15,13.8,16.75,19.4,26.4): add(fx,whoosh(),t,.5)
add(fx,lp(noise(.25),700)*np.exp(-T(.25)*18),3.0,1.1)
for i in range(16): add(fx,bp(noise(.05),2500,9000)*np.exp(-T(.05)*60),3.05+i*.1+rng.random()*.05,.3)
def steps(a,b,f,g):
    t=a
    while t<b: add(fx,step(),t,g); t+=1/(2*f)
steps(3.1,6.5,2.6,.5);steps(6.5,8.8,1.0,.45);steps(16.9,19.5,3,.6);steps(19.6,23.8,2.4,.22)
add(fx,engine(2.3,62,420),6.5,.35*1);add(fx,env(bp(noise(1.7),250,700),.4,.5),8.8,.7)
add(fx,engine(1.75,70,500),10.5,.3);add(fx,baa(),10.9,.35);add(fx,baa(270),11.6,.35)
add(fx,engine(1.65,120,1100),12.25,.3)
for t in np.arange(13.95,15.5,.26): add(fx,tone(900,600,.05,60),t,.3);  # тұяқ
add(fx,bray(),15.6,.42)
for i in range(20):
    t0=19.6+i*.21; t=T(.09); add(fx,env(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*42*t)>0),.01,.02),t0,.05)
add(fx,lp(noise(.45),420)*np.exp(-T(.45)*11),24.05,2.2);add(fx,tone(110,55,.35,9),24.05,.9)
add(fx,tone(1900,1850,.5,9),30.8,.22);add(fx,tone(2850,2800,.4,12),30.8,.14);add(fx,tone(260,90,.5,3),31.0+.95,.3)
for t in (32.65,32.85,33.05,33.25): add(fx,whoosh(.14),t,.3)
for t in np.arange(33.7,34.6,.2): add(fx,tone(900,600,.05,60),t,.3)
add(fx,whoosh(),34.55,.6);add(fx,tone(300,1100,.28,3),34.7,.3)
for t,f in ((3.55,415),(3.75,415),(5.75,350)): add(fx,env(lp(tone(f,f,.16,1)+tone(f*1.25,f*1.25,.16,1),2500)),t,.13)  # қала сигналы
# --- дауыс
V=[(1,.3),(2,3.3),(3,7.0),(4,10.8),(5,17.2),(6,19.8),(7,26.8),(8,24.3),(9,34.95)]
duck=np.ones(N)
for n,t in V:
    af='aresample=44100' if n!=8 else 'aresample=44100,asetrate=44100*1.14,atempo=0.877193,aresample=44100'  # Ерланның өз даусы жіңішкерек
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'дауыс/ауыл_{n}.mp3','-af',af,'-ac','1','-ar','44100','-f','s16le','-'],capture_output=True,check=True).stdout,np.int16)/32768
    add(vo,x,t,1.15);l=int(max(np.nonzero(np.abs(x)>.02)[0]));duck[int(t*SR):int(t*SR)+l]=.42
w=int(.12*SR);duck=np.convolve(duck,np.ones(w)/w,'same')
y=vo+mus*duck*.62+fx*(.45+.55*duck)*.8
f=int(.25*SR);y[-f:]*=np.linspace(1,0,f);y=np.tanh(y*1.05)
with wave.open('дауыс/ауыл_қоспа.wav','wb') as o: o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(y,-1,1)*32000).astype(np.int16).tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-i','дауыс/ауыл_қоспа.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-ac','2','-b:a','192k','дауыс/ауыл_бәрі.mp3'],check=True);os.remove('дауыс/ауыл_қоспа.wav')
for a in range(0,39,5): i=slice(a*SR,(a+5)*SR);print(a,*(round(float(np.sqrt(np.mean(b[i]**2))),3) for b in (vo,mus*duck*.62,fx*.8)))
