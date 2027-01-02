import json,re,math,subprocess,numpy as np,wave
V='/home/user/multik/дауыс/';X0,Y0,T,W=348,180,256,131072
pr=lambda lo,la:((lo+180)/360*W-X0*T,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*W-Y0*T)
P,L=json.load(open('legs3.json'))
# аудан аттары
D={};cur=None
for l in open('../geo/kk.txt'):
  if l.startswith('== '):cur=l.strip('= \n')
  m=re.match(r'# *(.*?) +[–—] +(.*)',l)
  if m:
    f=lambda s:re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',re.sub(r'<ref.*','',s)).strip()
    D.setdefault(cur,[]).append((f(m[1]),f(m[2])))
AL={'Лисаков':'','Ленгер':'Леңгір','Переметный':'Перемётное'}
n=lambda s:s.lower().replace('ё','е')
C={'Түркістан','Қызылорда','Ақтау','Атырау','Орал','Ақтөбе','Қостанай','Петропавл','Көкшетау','Павлодар','Қарағанды','Жезқазған','Тараз','Қонаев','Талдықорған','Семей','Өскемен'}
used=0
for s in P:
  s['sub']='қала' if s['city'] else ''
  if s['d']:
    h=[a for a,b in D[s['reg']] if n(b).startswith(n(AL.get(s['n'],s['n'])))]
    if len(h)!=1:print('??',s['n'],s['reg'],h)
    else:s['sub']=h[0]
  if s['n'] in C:s['sub']='облыс орталығы'
  if s['n'] in('Алматы','Шымкент'):s['sub']='республикалық маңызы бар қала'
  if s['n']=='Астана':s['sub']='елорда'
for q in P:q['r']=0
regs=['Түркістан облысы']
def simp(p,e):
  if len(p)<3:return p
  a,b=np.array(p[0]),np.array(p[-1]);q=np.array(p);d=b-a;h=np.hypot(*d)
  k=np.abs(d[0]*(q[:,1]-a[1])-d[1]*(q[:,0]-a[0]))/h if h>1e-9 else np.hypot(*(q-a).T)
  i=int(k.argmax())
  return [p[0],p[-1]] if k[i]<e else simp(p[:i+1],e)[:-1]+simp(p[i:],e)
import sys;sys.setrecursionlimit(9999)
legs=[[round(k,1),[[round(x,1) for x in c] for c in simp([pr(*c) for c in g],.45)]] for k,g in L]
print('нүкте',sum(len(l[1]) for l in legs))
ff='/home/user/multik/node_modules/@ffmpeg-installer/linux-x64/ffmpeg'
def aud(i):
  b=subprocess.run([ff,'-v','error','-i',f'{V}түркістан5_t{i:02}.mp3','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout
  return np.frombuffer(b,np.float32)
A=[aud(i) for i in range(11)];du=[len(a)/48000 for a in A]
WD=[json.load(open(f'{V}түркістан5_t{k:02}.json')) for k in range(11)]
vs=[];t=.3
for k in range(11):
  vs.append(t);t+=du[k]+(.9 if k==0 else .45 if k<9 else 1.1)
end=vs[10]+du[10]+1.0
fl=[(k,x) for k in range(1,10) for x in WD[k]];arr=[];j=0
for q in P:
  a=q['n'].split()[0][:6]
  while not fl[j][1]['w'].startswith(a):j+=1
  k,x=fl[j];arr.append(vs[k]+x['t']+.05);j+=1
print([(q['n'],round(a,1)) for q,a in zip(P,arr)])
segs=[[arr[0],arr[-1]]]
subs=[]
for k,l in enumerate(open('vo5.txt')):
  tx=l.strip().split('|')[1].split();wd=json.load(open(f'{V}түркістан5_t{k:02}.json'))
  if len(tx)!=len(wd):print('сөз саны',k,len(tx),len(wd))
  g=[]
  for i,(a,b) in enumerate(zip(tx,wd)):
    g.append((a,b))
    nx=tx[i+1] if i+1<len(tx) else ''
    if a[-1] in '.,:?!' or len(g)==3 or not nx or len(' '.join(x for x,_ in g)+nx)>23:
      subs.append([vs[k]+g[0][1]['t'],vs[k]+b['t']+b['d']+.12,' '.join(x for x,_ in g)]);g=[]
for a,b in zip(subs,subs[1:]):
  if b[0]-a[1]<.35:a[1]=b[0]
subs=[[round(a,2),round(b,2),c] for a,b,c in subs]
fe=[]
for q in json.load(open('../geo/adm1.json'))['features']:
  g=q['geometry'];pp=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
  fe.append([q['properties']['shapeName'],[[[round(v,1) for v in pr(*c)] for c in h] for p in pp for h in p]])
st=[dict(n=s['n'],s=s['sub'],c=int(s['city']),r=s['r'],x=round(pr(s['lon'],s['lat'])[0],1),y=round(pr(s['lon'],s['lat'])[1],1)) for s in P]
# мәтіндегі соңғы сөйлемдер уақыты
w18=json.load(open(V+'түркістан5_t10.json'));mk={x['w']:round(vs[10]+x['t'],2) for x in w18}
exec(open('roads.py').read().replace('r1.json','r3.json'))
json_=dict(T=json.load(open('T.json')),roads=roads,sh=sh,sg=sg,st=st,legs=legs,arr=[round(a,3) for a in arr],segs=segs,regs=regs,subs=subs,adm=fe,dur=round(end,2),mk=mk,vo18=vs[10],cum=np.cumsum([0]+[l[0] for l in legs]).round(1).tolist())
open('/home/user/multik/lib/түркістан5_дерек.js','w').write('export default '+json.dumps(json_,ensure_ascii=False))
print('ұзақтығы',end,'км',json_['cum'][-1],mk)
# дыбыс
sr=48000;N=int(end*sr);out=np.zeros(N+sr*3,np.float32);mu=np.zeros(N+sr*3,np.float32);vo=np.zeros(N+sr*3,np.float32)
def pl(f,d,a):
  x=np.arange(int(d*sr))/sr;return a*np.exp(-x*5)*np.minimum(1,x/.004)*(np.sin(2*np.pi*f*x)+.5*np.sin(4*np.pi*f*x)*np.exp(-x*4)+.25*np.sin(6*np.pi*f*x)*np.exp(-x*9))
def add(b,t,s):i=int(t*sr);b[i:i+len(s)]+=s[:max(0,len(b)-i)]
sc=[146.8,174.6,196,220,261.6,293.7,349.2,392];pt=[0,3,5,3,1,4,6,4,2,5,7,5,0,3,5,4];k=0;tt=0
while tt<end-1.5:
  f=sc[pt[k%16]];add(mu,tt,pl(f,1.1,.11));
  if k%4==0:add(mu,tt,pl(sc[[0,1,2,0][(k//16)%4]]/2,1.8,.17));
  if k%2==1:
    z=np.random.default_rng(k).normal(0,1,1800)*np.exp(-np.arange(1800)/260)*.018;add(mu,tt,z.astype(np.float32))
  k+=1;tt+=.25
for i,a in enumerate(arr):
  x=np.arange(int(.09*sr))/sr;add(out,a,(.05*np.sin(2*np.pi*(620+500*x/.09)*x)*np.exp(-x*35)).astype(np.float32))
for v,a in zip(vs,A):add(vo,v,a)
env=np.convolve(np.abs(vo[::480]),np.ones(40)/40,'same');g=1-.5*np.clip(env/.03,0,1);mu*=np.repeat(g,480)[:len(mu)] if len(g)*480>=len(mu) else 1
m=(vo*.95+mu*.55+out)[:N];f=np.ones(N);f[-int(.8*sr):]=np.linspace(1,0,int(.8*sr));m*=f
m=np.tanh(m*1.02)*.97;print('пик',abs(m).max())
w=wave.open(V+'түркістан5_толық.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
