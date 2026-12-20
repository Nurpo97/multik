# Тыныш фон музыкасы (240 с): домбыраға ұқсас шертпе + жұмсақ аккордтар.
import numpy as np,wave,os,sys
R=44100;T=int(sys.argv[1]) if len(sys.argv)>1 else 240;N=T*R;t=np.arange(N)/R;mu=np.zeros(N,np.float32)
f=lambda m:440*2**((m-69)/12)
bpm=84;beat=60/bpm;bar=beat*4
chords=[[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,52,57,61]]
for ci in range(int(T/bar)+1):
    c=chords[ci%4];s=int(ci*bar*R);e=min(N,int((ci+1)*bar*R))
    if s>=N:break
    x=t[s:e]-ci*bar;env=np.minimum(1,x/1.2)*np.minimum(1,(bar-x)/0.9)
    for m in c: mu[s:e]+=0.035*env*(np.sin(2*np.pi*f(m)*x)+0.2*np.sin(2*np.pi*f(m)*2.003*x))
    mu[s:e]+=0.07*env*np.sin(2*np.pi*f(c[0]-12)*x)
# шертпе: әр сегізінші нотада
pat=[0,7,12,7,3,7,12,10]
for bi in range(int(T/(beat/2))):
    s=int(bi*beat/2*R);L=min(N-s,int(.6*R))
    if L<=0:break
    ci=int(bi*beat/2/bar)%4;m=chords[ci][0]+12+pat[bi%8]-(0 if pat[bi%8]<12 else 0)
    x=np.arange(L)/R;mu[s:s+L]+=0.05*np.exp(-x*6)*(np.sin(2*np.pi*f(m)*x)+0.4*np.sin(2*np.pi*f(m)*2*x))
for bi in range(0,int(T/beat),2):
    s=int(bi*beat*R);L=min(N-s,int(.5*R));x=np.arange(L)/R
    mu[s:s+L]+=0.25*np.exp(-x*9)*np.sin(2*np.pi*(55+60*np.exp(-x*30))*x)
mu*=np.minimum(1,t/2.5)*np.minimum(1,(T-t)/4)
mu/=np.abs(mu).max();mu*=0.35
o=os.path.join(os.path.dirname(os.path.abspath(__file__)),'music.wav')
w=wave.open(o,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((mu*32767).astype(np.int16).tobytes());w.close();print(o)
