# Дауыс (түпнұсқа деңгейінде) + «вжух», ұрма дыбыс. Фон музыкасы жоқ.
import subprocess,numpy as np,wave,os
R=48000;os.chdir(os.path.dirname(os.path.abspath(__file__)))
FF=subprocess.check_output(['node','-e','console.log(require("@ffmpeg-installer/ffmpeg").path)'],cwd='../..').decode().strip()
D=36;N=D*R;mix=np.zeros(N)
v=np.frombuffer(subprocess.run([FF,'-v','error','-i','../../дауыс/хандық3d.mp3','-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32)
mix[:min(N,len(v))]+=v[:N]
g=np.random.default_rng(1)
def add(t,a):
    i=int(t*R);n=min(len(a),N-i);mix[i:i+n]+=a[:n]
def whoosh(L=.55):
    n=int(L*R);x=np.arange(n)/n;w=g.standard_normal(n);o=np.zeros(n);y=0.
    k=.02+.22*np.sin(np.pi*x)**2
    for i in range(n): y+=k[i]*(w[i]-y);o[i]=y
    return o*np.sin(np.pi*x)**2*.5
def drum(a=.45):
    x=np.arange(int(.9*R))/R;return a*np.exp(-x*5.5)*np.sin(2*np.pi*(52*x+2.2*(1-np.exp(-x*28))))
def ding(f):
    x=np.arange(int(.7*R))/R;return .13*np.exp(-x*7)*(np.sin(2*np.pi*f*x)+.4*np.sin(4*np.pi*f*x))
for c in [2.85,7.75,11.5,15.95,21.2,26.45]: add(c-.3,whoosh())
for c in [.02,3.15,18.05,18.3]: add(c,drum())
for c in [22.4,23.4,24.2,25.2]: add(c,drum(.28))
add(31.2,ding(660));add(32.6,ding(990))
print('peak',abs(mix).max());mix=np.tanh(mix/.97*1.0)*.97 if abs(mix).max()>.97 else mix
w=wave.open('audio.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((mix*32767).astype(np.int16).tobytes());w.close()
