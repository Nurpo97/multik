# Дауыс бөліктерін түпнұсқа деңгейінде қатар қояды, «вжух» пен ұрма дыбыс қосады, timeline.json жазады.
import json,subprocess,os,wave,numpy as np
V='дауыс/халифат/';O='мультик/халифат/';SR=48000
T=["Небәрі жүз жылда шөлдегі бір қаладан үш құрлыққа жайылған мемлекет. Бұл — Араб халифаты.",
"Алты жүз жиырма екінші жылы Мұхаммед пайғамбар Меккеден Мединеге көшті. Он жылдың ішінде Арабияның көп бөлігі бірікті.",
"Алты жүз отыз екінші жылы алғашқы халиф болып Әбу Бәкір сайланды.",
"Омар халифтің тұсында Сирия, Мысыр және Иранның көп жері халифатқа қарады.",
"Алты жүз алпыс бірінші жылы билік Омейядтар әулетіне көшті. Астана Дамаск қаласы болды.",
"Жеті жүз он бірінші жылы халифат әскері Гибралтар бұғазынан өтіп, Испанияға жетті.",
"Енді халифат Атлант мұхитынан Үнді өзеніне дейін созылды. Аумағы он бір миллион шаршы километрдей еді.",
"Жеті жүз елуінші жылы билікті Аббасидтер әулеті алды.",
"Келесі жылы Талас өзенінің бойында халифат әскері қарлұқтардың көмегімен Таң империясын жеңді.",
"Жеті жүз алпыс екінші жылы Бағдат қаласының іргесі қаланды. Ол әлемнің ірі ғылым ордасына айналды. Отырарлық ғұлама Әбу Насыр әл-Фараби де осы қалада білім алды.",
"Бірақ алып мемлекет ыдырай бастады. Алыс аймақтар бірінен соң бірі бөлініп шықты.",
"Бір мың екі жүз елу сегізінші жылы Құлағу хан бастаған моңғол әскері Бағдатты алды. Бес ғасырлық Аббасидтер билігі құлады.",
"Қалалар қирады, бірақ халифат заманының ғылымы бүкіл әлемге тарады. Тіркелуді ұмытпаңыз!"]
t=.25;S=[];W=[];subs=[]
for i,x in enumerate(T,1):
    w=json.load(open(f'{V}r{i}.json'));tk=[a.replace('~',' —') for a in x.replace(' —','~').split()]
    if len(w)!=len(tk):print('сәйкес емес',i,len(w),len(tk),[q['w'] for q in w])
    # сөз саны сәйкессе, тыныс белгісімен
    S.append(t);ws=[dict(w=(tk[k] if len(w)==len(tk) else q['w']),t=t+q['t'],e=t+q['t']+q['d']) for k,q in enumerate(w)];W.append(ws)
    g=[]
    for q in ws:
        g.append(q)
        s=' '.join(a['w'] for a in g)
        nxt=ws[ws.index(q)+1]['w'] if q is not ws[-1] else ''
        k=ws.index(q);last=k+1<len(ws) and ws[k+1]['w'][-1] in '.,!' and len(s)+len(nxt)<=25
        if last:continue
        if q is ws[-1] or q['w'][-1] in '.,!' or len(g)==3 or len(s)+len(nxt)>21:
            subs.append([g[0]['t']-.05,q['e'],s.rstrip('.,')]);g=[]
    t=ws[-1]['e']+(.45 if i<13 else 2.6)
for a,b in zip(subs,subs[1:]):
    if b[0]-a[1]<.5:a[1]=b[0]
dur=round(t,2)
def at(i,p):
    for q in W[i-1]:
        if q['w'].lower().startswith(p.lower()):return q['t']-.12
    raise SystemExit(f'{i} {p} жоқ')
s=lambda i:S[i-1]-.15
# [басы, түрі, аты]
shots=[[0,'scene','caravan'],[at(1,'үш'),'frame',0],[s(2),'scene','medina'],[at(2,'Он'),'map',0],[at(5,'Астана'),'scene','damascus'],[s(6),'map',0],[at(6,'халифат'),'scene','gibraltar'],
[s(7),'frame',0],[s(8),'map',0],[s(9),'scene','talas'],[s(10),'scene','baghdad'],[at(10,'Отырарлық'),'scene','library'],[s(11),'map',0],[s(12),'scene','fall'],[at(12,'Бес'),'map',0],[s(13),'scene','library'],[at(13,'Тіркелуді'),'scene','caravan']]
e=lambda i:W[i-1][-1]['e']
years=[[0,600],[at(1,'үш'),622],[at(1,'үш')+2.6,738],[s(2)-.02,740],[s(2),622],[at(2,'Он'),622.9],[e(2),632],[s(3)+.1,632.1],[e(3),633.6],[s(4),634.5],[e(4),653],[s(5),660.6],[s(5)+.3,661],[at(5,'Астана'),663],[e(5),668],[s(6),672],[at(6,'халифат'),711],[e(6),711.9],[s(7),712.5],[e(7),742],[s(8),749.6],[s(8)+.2,750],[e(8),750.95],[s(9),751],[e(9),751.98],[s(10),757],[s(10)+.5,762],[at(10,'Ол'),766],[at(10,'Отырарлық'),850],[e(10),872],[s(11),874],[e(11),1190],[s(12),1235],[s(12)+.6,1258],[at(12,'Бес'),1258.05],[e(12),1259],[s(13),1262],[at(13,'Тіркелуді'),1900],[dur-1,2026],[dur,2026]]
assert all(a[0]<b[0] for a,b in zip(years,years[1:])),years
hits=[at(1,'Араб') ,s(2)+.1,s(5)+.3,at(6,'халифат'),s(8)+.2,s(9)+.1,s(12)+.6]
json.dump(dict(dur=dur,S=S,subs=subs,shots=shots,years=years,words=[[q['w'],round(q['t'],2)] for w in W for q in w],m=dict(merv=s(8)+.2,uma=s(5)+.3,area=at(7,'Аумағы'),title=at(1,'Араб'),end=at(13,'Тіркелуді'),e=[e(i) for i in range(1,14)],s=[s(i) for i in range(1,14)])),open(O+'timeline.json','w'),ensure_ascii=False)
N=int(dur*SR);mix=np.zeros(N+SR);rng=np.random.default_rng(4)
for i,x in enumerate(S,1):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{V}r{i}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32);k=int(x*SR);n=min(len(a),len(mix)-k);mix[k:k+n]+=a[:n]
def whoosh():
    n=int(.62*SR);x=rng.standard_normal(n);F=np.fft.rfftfreq(n,1/SR);out=np.zeros(n);u=np.linspace(0,1,n)
    for j,f in enumerate(np.geomspace(260,3200,9)):
        b=np.fft.irfft(np.fft.rfft(x)*np.exp(-(np.log(np.maximum(F,1)/f)/.33)**2),n);out+=b/b.std()*np.exp(-((u-.12-j*.075)/.13)**2)
    return out/np.abs(out).max()*.16*np.sin(np.pi*u)**.6
def hit():
    n=int(1.1*SR);u=np.arange(n)/SR;f=48+70*np.exp(-u*22);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-u*4.6);c=rng.standard_normal(n)*np.exp(-u*60)*.18;return (x+c)*.3*np.minimum(1,u*400)
for f,ts in((whoosh,[q[0]-.12 for q in shots[1:]]),(hit,hits)):
    for x in ts:
        a=f();k=max(0,int(x*SR));mix[k:k+len(a)]+=a[:len(mix)-k]
mix=np.tanh(mix[:N]*1.0) if np.abs(mix).max()>1 else mix[:N]
with wave.open(V+'толық.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(mix,-1,1)*32000).astype('<i2').tobytes())
print(dur,'с');[print(round(q[0],1),*q[1:]) for q in shots];print(' | '.join(q[2] for q in subs))
