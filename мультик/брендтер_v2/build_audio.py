# Дауыс бөліктерін біріктіріп, уақыт кестесін, музыка мен дыбыс әсерлерін жасайды.
import json,subprocess,numpy as np,wave,os
R=48000;os.chdir(os.path.dirname(os.path.abspath(__file__)));V='../../дауыс/брендтер_v2/'
BR=json.load(open('brands.json'));IDX={}
for k,v in BR.items():
    c=len(v['n'].split());IDX[k]=[]
    for b in v['b']: IDX[k].append(c);c+=len(b[2].split())
t=.5;S=[];vo=[];pops=[];wh=[]
for i,(k,txt) in enumerate([('s0','')]+[(k,'') for k in BR]+[('s1','')]):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',V+k+'.mp3','-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True).stdout,np.float32)
    w=json.load(open(V+k+'.json'));p0=max(0,w[0]['t']-.06);p1=min(len(a)/R,w[-1]['t']+w[-1]['d']+.16);a=a[int(p0*R):int(p1*R)].copy()
    f=int(.03*R);a[:f]*=np.linspace(0,1,f);a[-f:]*=np.linspace(1,0,f)
    if k=='s1':t+=.35
    W=[[x['w'],round(t+x['t']-p0,3),round(t+x['t']-p0+x['d'],3)] for x in w]
    s={'k':k,'t0':round(t,3),'t1':round(t+p1-p0,3),'w':W}
    if k[0]=='K': s['b']=[W[j][1] for j in IDX.get(k,[1])];pops+=s['b'];wh.append(t-.4)
    S.append(s);vo.append((t,a));t+=p1-p0+(.5 if k=='s0' else .42)
T=round(t+1.5,2);json.dump({'s':S,'dur':T},open('timeline.json','w'),ensure_ascii=False)
N=int(T*R);tt=np.arange(N)/R;v=np.zeros(N);m=np.zeros(N);fx=np.zeros(N)
for a,b in vo:i=int(a*R);v[i:i+len(b)]+=b[:N-i]
f=lambda n:440*2**((n-69)/12);rng=np.random.default_rng(3);B=60/116
def add(buf,s,x):
    i=int(s*R)
    if 0<=i<N:x=x[:N-i];buf[i:i+len(x)]+=x
X=lambda d:np.arange(int(d*R))/R
# домбыра тәрізді пернелер (Карплус–Стронг), ре-минор пентатоника
def pluck(n,d=.6):
    L=int(R/f(n));y=np.zeros(int(d*R));b=rng.uniform(-1,1,L);
    for i in range(0,len(y),L):
        y[i:i+L]=b[:len(y)-i];b=.5*(b+np.roll(b,1))*.985
    return y*np.exp(-X(d)[:len(y)]*3)
P={n:pluck(n) for n in(50,57,62,65,67,69,72,74)}
ch=[(62,57,69),(65,57,72),(67,62,74),(69,57,65)]
for b in range(int(T/B)+1):
    x=X(.3);add(m,b*B,.55*np.sin(2*np.pi*(48*x+(1-np.exp(-x*30))*3))*np.exp(-x*13))
    if b%2:x=X(.14);add(m,b*B,.16*rng.standard_normal(len(x))*np.exp(-x*32))
    x=X(.05);add(m,(b+.5)*B,.07*rng.standard_normal(len(x))*np.exp(-x*80))
    c=ch[(b//4)%4]
    for q,n in zip((0,.5,.75),(c[0],c[2],c[1])):add(m,(b+q)*B,.17*P[n])
    x=X(B*.9);add(m,b*B,.13*np.sin(2*np.pi*f([38,41,43,45][(b//4)%4])*x)*np.exp(-x*3))
m*=np.minimum(1,tt/.4)*np.minimum(1,(T-tt)/1.5)
for p in pops:x=X(.16);add(fx,p-.03,.3*np.sin(2*np.pi*(420*x+900*x*x*3))*np.exp(-x*24))
for s in [.1]+wh:
    n=int(.55*R);z=np.convolve(rng.standard_normal(n),np.ones(24)/24,'same');add(fx,max(0,s),.45*z*np.sin(np.pi*np.arange(n)/n)**2)
e=np.convolve(np.abs(v[::480]),np.ones(25)/25,'same');duck=1-.45*np.clip(np.interp(tt,np.arange(len(e))*.01,e)/.05,0,1)
x=v+m*.42*duck+fx*.6;x=np.tanh(x/np.abs(x).max()*1.25)*.9
with wave.open('audio.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype(np.int16).tobytes())
print(T,[(s['k'],s['t0'],s['t1'],len(s['w'])) for s in S])
