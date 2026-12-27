import numpy as np;from scipy.signal import fftconvolve,butter,sosfilt,lfilter
from scipy.io import wavfile
sr=48000;D=16.5;N=int(sr*(D+3));dry=np.zeros((N,2));wet=np.zeros((N,2));R=np.random.default_rng(7);B=.75
hz=lambda m:440*2**((m-69)/12)
def add(x,t,g,pan=0,send=.3):
    i=int(t*sr);x=x[:N-i];s=np.stack([x*np.sqrt(.5-pan/2),x*np.sqrt(.5+pan/2)],1)*g;dry[i:i+len(x)]+=s;wet[i:i+len(x)]+=s*send
def pluck(m,d=2.2,dec=.996):
    P=int(round(sr/hz(m)));n=int(d*sr);e=np.zeros(n);b=R.uniform(-1,1,P);e[:P]=np.convolve(b,np.ones(5)/5,'same')
    a=np.zeros(P+2);a[0]=1;a[P]=-dec/2;a[P+1]=-dec/2;y=lfilter([1],a,e);y*=np.minimum(1,(n-np.arange(n))/2000);return y/np.abs(y).max()
def pad(ms,d):
    t=np.arange(int(d*sr))/sr;y=0
    for m in ms:
        for dt in(-.12,0,.11):
            f=hz(m+dt*.6);y=y+sum(np.sin(2*np.pi*f*h*t+R.uniform(0,6))/h**1.7 for h in range(1,7))
    return y/np.abs(y).max()*np.minimum(1,t/1.1)*np.minimum(1,(d-t)/1.1)
def drum(f=62):
    t=np.arange(int(.9*sr))/sr;return np.sin(2*np.pi*(f*t+2.2*(1-np.exp(-t*28))))*np.exp(-t*5.5)
def bell(m):
    t=np.arange(int(3*sr))/sr;return sum(np.sin(2*np.pi*hz(m)*r*t)*np.exp(-t*q)*a for r,q,a in((1,1.6,1),(2.76,3,.35),(5.4,5,.12)))
for i,(ms) in enumerate([(38,50,57,65),(34,46,58,65),(41,53,60,69),(36,48,55,64),(34,46,58,62),(38,50,57,62)]):add(pad(ms,4.0),i*3-.0,.16,0,.5)
mel=[(0,74),(1,77),(1.5,76),(2,74),(3,69),(4,70),(5,74),(5.5,72),(6,70),(7,69),(8,72),(9,77),(9.5,76),(10,72),(11,69),(12,72),(12.5,74),(13,76),(14,79),(15,76),(16,77),(17,74),(17.5,72),(18,70),(19,72),(20,74)]
for b,m in mel:
    t=b*B;add(pluck(m),t+.004,.34,.12,.4);add(pluck(m-12),t+.018,.2,-.15,.3)
roots=[50,46,53,48,46,50]
for b in range(0,40):
    t=b*B/2
    if t<15:add(pluck(roots[int(t//3)]+(0,7,12,7)[b%4],1.2,.992),t,.15*(1 if b%2==0 else .7),-.3,.25)
for t in np.arange(4.5,15.1,1.5):add(drum(),t,.42,0,.15)
for t in np.arange(5.625,14.5,1.5):add(drum(95),t,.14,.2,.2)
for t,m in((0,86),(4.5,89),(7.5,84),(12,86),(15,86)):add(bell(m),t,.07,.3,.8)
n=int(1.1*sr)
for c in(4.5,7.5,12):
    w=sosfilt(butter(2,[400,3500],'band',fs=sr,output='sos'),R.normal(0,1,n))*np.sin(np.linspace(0,np.pi,n))**2;add(w,c-.6,.09,0,.4)
q=int(2.4*sr);ir=R.normal(0,1,(q,2))*np.exp(-np.arange(q)/sr*2.6)[:,None];ir=sosfilt(butter(1,4200,fs=sr,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0))
y=dry+.8*np.stack([fftconvolve(wet[:,c],ir[:,c])[:N] for c in(0,1)],1)
y=sosfilt(butter(2,35,'high',fs=sr,output='sos'),y,axis=0)[:int(D*sr)];t=np.arange(len(y))/sr;y*=np.clip((D-t)/1.6,0,1)[:,None]
y=np.tanh(y/np.abs(y).max()*1.4);wavfile.write('mus.wav',sr,(y/np.abs(y).max()*.85*32767).astype(np.int16))
