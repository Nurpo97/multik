# Оркестр нұсқасы: "Five Armies" Kevin MacLeod (incompetech.com), CC BY 4.0. Шарықтау шегі Кенесары қаза тапқан сәтке түседі.
# python3 музыка.py <шығу.wav> <дауыс.wav>
import sys,os,json,subprocess,numpy as np
from scipy.signal import butter,lfilter
D=os.path.dirname(os.path.abspath(__file__));E=json.load(open(D+'/ырғақ.json'));SR=44100
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
T=[];t=E['hook']
for e in E['ev']:T.append((t,e['m']));t+=e['d']
DUR=t+E['end'];n=int(DUR*SR);last=T[-1][0];M=rd(D+'/../../дауыс/five_armies.mp3')
# соңғы екпін: шығарманың ақырғы қатты соққысы
m=np.abs(M).mean(1);h=int(.05*SR);r=np.array([m[i:i+h].mean() for i in range(0,len(m)-h,h)]);a=int(140/.05)
d=np.array([r[i:i+4].mean()-r[i-4:i].mean() for i in range(a,len(r)-4)]);hit=(a+max(i for i in range(len(d)) if d[i]>.45*d.max()))*.05
st=hit-last;print('last hit',hit,'start',st,'event',last);i0=int(st*SR);s=np.zeros((n,2));g=M[i0:i0+n];s[:len(g)]+=g
f=int(.5*SR);s[:f]*=np.linspace(0,1,f)[:,None]
# соңғы экран: басындағы баяу әуен қайта естіледі
j=int((last+2.4)*SR);o=M[:n-j].copy();q=int(1.5*SR);o[:q]*=np.linspace(0,1,q)[:,None];s[j:]+=o*1.3
rng=np.random.default_rng(3);tt=lambda d:np.arange(int(SR*d))/SR
def boom():x=tt(2);return np.sin(2*np.pi*(40*x+55/9*(1-np.exp(-9*x))))*np.exp(-2.4*x)
def who():x=tt(.7);b,a=butter(2,[500/(SR/2),3500/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(len(x)))*np.sin(np.pi*x/.7)**3
def add(t,y,g):
    i=int(t*SR);y=y[:n-i];s[i:i+len(y)]+=(y*g)[:,None]
for a,k in T:add(a-.45,who(),.10);add(a,boom(),.34 if k=='hit' else .22)
v=rd(sys.argv[2]).mean(1);i=int((DUR-3.9)*SR);v=v[:n-i];v=v*.8/np.abs(v).max();e=np.ones(n);q=int(.35*SR);e[i-q:i]=np.linspace(1,.3,q);z=i+len(v);e[i:z]=.3;e[z:]=np.linspace(.3,.75,n-z);s*=e[:,None]
f=int(1.2*SR);s[-f:]*=np.linspace(1,0,f)[:,None];s*=.9/np.abs(s).max();s=np.tanh(s*1.2)/np.tanh(1.2)*.62;s[i:i+len(v)]+=v[:,None]*.95;s=np.clip(s,-.95,.95)
p=subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-',sys.argv[1]],input=s.astype(np.float32).tobytes(),check=True)
k=SR*3;print(DUR,[int(round(20*np.log10(np.sqrt((s[i:i+k]**2).mean())+1e-6))) for i in range(0,n,k)])
