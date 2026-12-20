# Дауыс бөліктерін біріктіріп, timeline.json және audio.wav жасайды (музыка тыныш).
import json,subprocess,numpy as np,wave,os
R=48000;os.chdir(os.path.dirname(os.path.abspath(__file__)))
V='../../дауыс/хандық/';FF=subprocess.check_output(['node','-e','console.log(require("@ffmpeg-installer/ffmpeg").path)'],cwd='../..').decode().strip()
def load(f):
    a=subprocess.run([FF,'-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True).stdout
    return np.frombuffer(a,np.float32)
# әр сөйлемнен кейінгі үзіліс (анимацияға уақыт)
ORDER=['s1','s2','s3','s4','z1','z2','z3','z4','z5','z6','z7','z8','z9','z10','s8','s9','s10','s11']
gap={'s1':1.6,'s2':2.4,'s3':2.6,'s4':1.8,'z1':2.8,'z2':2.6,'z3':1.8,'z4':2.0,'z5':2.0,'z6':2.2,'z7':2.8,'z8':2.4,'z9':2.2,'z10':2.0,'s8':1.6,'s9':2.4,'s10':2.8,'s11':4.0}
t=0.5;sc=[];voice=[]
for s in ORDER:
    a=load(V+s+'.mp3');w=json.load(open(V+s+'.json'))
    sc.append({'id':s,'t0':round(t,3),'dur':round(len(a)/R,3),'words':[[round(t+x['t'],3),round(x['d'],3),x['w']] for x in w]})
    voice.append((t,a));t+=len(a)/R+gap[s]
total=round(t,2)
json.dump({'scenes':sc,'dur':total},open('timeline.json','w'),ensure_ascii=False)
N=int(total*R);vo=np.zeros(N,np.float32)
for t0,a in voice: i=int(t0*R);n=min(len(a),N-i);vo[i:i+n]+=a[:n]
vo/=max(1e-6,np.abs(vo).max());vo*=0.9
tt=np.arange(N)/R;f=lambda m:440*2**((m-69)/12);mu=np.zeros(N,np.float32)
bpm=80;beat=60/bpm;bar=beat*4
chords=[[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,52,57,61]]  # Dm Bb C A — эпикалық
for ci in range(int(total/bar)+1):
    c=chords[ci%4];s=int(ci*bar*R);e=min(N,int((ci+1)*bar*R))
    if s>=N:break
    x=tt[s:e]-ci*bar;env=np.minimum(1,x/1.0)*np.minimum(1,(bar-x)/0.8)
    for m in c: mu[s:e]+=0.04*env*(np.sin(2*np.pi*f(m)*x)+0.25*np.sin(2*np.pi*f(m)*2.002*x))
    mu[s:e]+=0.08*env*np.sin(2*np.pi*f(c[0]-12)*x)
# дабыл (тайпақ барабан) әр тактіде
for bi in range(int(total/beat)+1):
    s=int(bi*beat*R)
    if s>=N:break
    if bi%2==0:
        L=min(N-s,int(.5*R));x=np.arange(L)/R
        mu[s:s+L]+=0.35*np.exp(-x*9)*np.sin(2*np.pi*(55+60*np.exp(-x*30))*x)
mu*=np.minimum(1,tt/2)*np.minimum(1,(total-tt)/2.5)
mu/=max(1e-6,np.abs(mu).max());mu*=0.16
# дауыс кезінде музыканы басу
env=np.convolve((np.abs(vo)>0.02).astype(np.float32),np.ones(int(.3*R))/int(.3*R),'same')
mix=vo+mu*(1-0.5*np.clip(env*3,0,1))
mix=np.clip(mix,-1,1)
w=wave.open('audio.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((mix*32767).astype(np.int16).tobytes());w.close()
print('dur',total)
