# Музыка мен эффект (өз туындымыз, кодпен): домбыра қағысы, дабыл, бас. python3 дыбыс.py <шығу.wav> <соңғы дауыс.wav 44100 mono>
import json,sys,os,numpy as np,wave
from scipy.signal import lfilter,butter
D=os.path.dirname(os.path.abspath(__file__));E=json.load(open(sys.argv[3] if len(sys.argv)>3 else D+'/оқиға.json'));SR=44100
T=[];t=E['hook']
for e in E['ev']:T.append((t,e['m']));t+=e['d']
DUR=t+E['end'];N=int(DUR*SR)+SR;L=np.zeros(N);Rr=np.zeros(N);rng=np.random.default_rng(7)
def add(t,s,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    s=s[:N-i]*g;L[i:i+len(s)]+=s*(1-max(0,pan));Rr[i:i+len(s)]+=s*(1+min(0,pan))
pc={}
def pluck(f,d=1.1):
    if (f,d) in pc:return pc[f,d]
    n=int(SR*d);p=SR/f;k=int(p-.5);fr=p-.5-k;ex=np.zeros(n);b=rng.uniform(-1,1,k);b=lfilter([.5,.5],[1],b);b-=np.roll(b,k//7)*.6;ex[:k]=b
    a=np.zeros(k+3);a[0]=1;g=.9965;a[k]=-g*.5*(1-fr);a[k+1]=-g*.5;a[k+2]=-g*.5*fr
    y=lfilter([1],a,ex);y=y/np.abs(y).max()
    bb,ba=butter(2,[180/(SR/2),4200/(SR/2)],'band');y=.5*y+.9*lfilter(bb,ba,y);y*=np.exp(-np.arange(n)/SR*2.2);pc[f,d]=y;return y
tt=lambda d:np.arange(int(SR*d))/SR
def drum(f=62,d=.5,a=7):x=tt(d);return np.sin(2*np.pi*(f*x+f*.9/22*(1-np.exp(-22*x))))*np.exp(-a*x)+.25*rng.standard_normal(len(x))*np.exp(-90*x)
def clap(d=.09):x=tt(d);b,a=butter(2,[1200/(SR/2),6000/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(len(x)))*np.exp(-45*x)
def boom():x=tt(2.2);return np.sin(2*np.pi*(38*x+55/9*(1-np.exp(-9*x))))*np.exp(-2.1*x)
def whoosh(d=.8):
    x=tt(d);n=rng.standard_normal(len(x));b,a=butter(2,[500/(SR/2),3500/(SR/2)],'band');return lfilter(b,a,n)*np.sin(np.pi*x/d)**3
def pad(f,d):
    x=tt(d);e=np.minimum(1,x/.5)*np.minimum(1,(d-x)/.6);return sum(np.sin(2*np.pi*f*h*x*(1+.0015*s)+s)/h**1.5 for h in(1,2,3) for s in(-1,1))*e*.25
A=110.;st=lambda n:A*2**(n/12)
# Ля минор, 6/8 шапқан ат ырғағы
BAR=1.5;e8=BAR/6
win=[[0,7,12,15,12,7],[3,10,15,19,15,10],[5,12,17,20,17,12],[7,14,19,22,19,14]];sad=[[0,7,12,15,14,12],[-4,3,8,12,10,8],[-2,5,10,14,12,10],[-5,2,7,11,10,7]]
mel={'win':[24,None,27,26,None,24,22,None,24,19,None,None],'sad':[24,None,None,23,None,None,20,None,None,19,None,None],'hit':[24,24,None,27,None,26,24,None,22,24,None,None]}
def mood(t):
    m='hit'
    for a,b in T:
        if t>=a-.3:m=b
    return m
bar=0;t=0
while t<DUR-1.6:
    m=mood(t+.2);ch=(sad if m=='sad' else win)[bar%4];in_=t<E['hook']-.2
    for i in range(6):
        h=rng.normal(0,.004);add(t+i*e8+h,pluck(st(ch[i])),(.30 if i%3==0 else .19)*(.7 if in_ else 1),.25)
        if not in_ and m!='sad':add(t+i*e8+e8/2+h,pluck(st(ch[(i+2)%6]),.5),.09,-.3)
        q=mel[m][(bar%2)*6+i]
        if q is not None and not in_:add(t+i*e8,pluck(st(q),1.4),.26,-.15)
    add(t,pad(st(ch[0]-12),BAR+.5),.20)
    if not in_:
        if m=='sad':add(t,drum(50,.9,4),.5)
        else:
            for p,g in((0,.62),(2,.3),(3,.5),(5,.34)):add(t+p*e8,drum(66 if p%3 else 56),g)
            for p in(1,2,4,5):add(t+p*e8,clap(),.07,.3)
    bar+=1;t+=BAR
add(.0,boom(),.6)
for a,m in T:
    add(a-.55,whoosh(),.16);add(a,boom(),.6 if m!='hit' else .7)
    if m=='hit':add(a+.12,drum(70),.5)
s=np.stack([L,Rr],1)[:int(DUR*SR)]
# жеңіл жаңғырық
for d,g in((.061,.16),(.113,.11),(.187,.07)):k=int(d*SR);s[k:]+=g*s[:-k][:,::-1]
s=np.tanh(s*.95);s*=.72/np.abs(s).max();n=len(s);f=int(1.2*SR);s[-f:]*=np.linspace(1,0,f)[:,None]
w=wave.open(sys.argv[2]);v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;i=int((DUR-3.9)*SR);v=v[:n-i]
g=np.ones(n);r=int(.35*SR);g[i-r:i]=np.linspace(1,.28,r);g[i:i+len(v)]=.28;j=min(n,i+len(v)+r);g[i+len(v):j]=np.linspace(.28,1,r)[:j-i-len(v)]
s*=g[:,None];s[i:i+len(v)]+=v[:,None]*.95;s=np.clip(s,-.97,.97)
o=wave.open(sys.argv[1],'wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((s*32767).astype('<i2').tobytes());print('dur',DUR,len(v)/SR)
