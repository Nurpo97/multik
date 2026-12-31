# 1-серияның дайын Дәулет дауысын ~5 минутқа жақындату: сөз қысқармайды, жылдамдық өзгермейді, тек үнсіз кідіріс қысылады.
# нәтиже: timeline.json (сөз, субтитр, сахна уақыты) + .tmp/voice3d.wav
import json,subprocess,re,sys,wave,numpy as np
O='мультик/шыңғысхан_1/timeline.json';D='мультик/шыңғысхан_1_3d/';V='дауыс/шыңғысхан_1/';SR=48000
T=json.load(open(O));N=int(T['dur']*SR);v=np.zeros(N,np.float32)
for k,s in T['scenes'].items():
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',V+k+'.mp3','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
    n=int((s['e']-s['t'])*SR);a=a[:n].copy();f=int(.08*SR);a[-f:]*=np.linspace(1,0,f);i=int(s['t']*SR);v[i:i+len(a)]+=a
# нағыз тыныштық: 10 мс терезе, ең қатты дыбыстан 42 дБ төмен
H=480;r=np.sqrt(np.array([np.mean(v[i:i+H]**2) for i in range(0,N,H)]));q=r<np.percentile(r,95)*10**(-38/20)
sil=[];i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]:j+=1
        sil.append((i*H/SR,min(j*H,N)/SR));i=j
    else:i+=1
IN,OUT=float(sys.argv[1]),float(sys.argv[2])          # сөйлем арасы, сахна арасы (с)
ends=[s['e'] for s in T['scenes'].values()];cuts=[]
for a,b in sil:
    if a<.05 or b>T['dur']-.1:continue
    sc=any(a-.1<=e<=b+.1 for e in ends);k=OUT if sc else IN
    if b-a>k+.04:c=(b-a)-k;m=a+k*.55;cuts.append((m,m+c))
def mp(t):return t-sum(min(max(t-a,0),b-a) for a,b in cuts)
END=4.6;out=[];p=0;X=int(.012*SR)
for a,b in cuts+[(None,None)]:
    e=N if a is None else int(a*SR);x=v[p:e].copy()
    if p:x[:X]*=np.linspace(0,1,X)
    if a is not None:x[-X:]*=np.linspace(1,0,X);p=int(b*SR)
    out.append(x)
w=np.concatenate(out);R={'scenes':{k:{'t':round(mp(s['t']),3),'e':round(mp(s['e']),3),'w':[[round(mp(x[0]),3),round(mp(x[1]),3),x[2]] for x in s['w']]} for k,s in T['scenes'].items()},'subs':[[round(mp(a),3),round(mp(b),3),c] for a,b,c in T['subs']]}
R['dur']=round(R['scenes']['s14']['e']+END,2);w=np.pad(w,(0,max(0,int(R['dur']*SR)-len(w))))[:int(R['dur']*SR)]
print('бұрын',T['dur'],'енді',R['dur'],'сөз',R['scenes']['s14']['e'],'қысылған кідіріс',len(cuts),'барлығы',round(sum(b-a for a,b in cuts),1))
# бақылау: бірде-бір сөздің дыбысты бөлігі кесілмеген
print('ең қатты кесілген дыбыс / сөз:',max(np.sqrt(np.mean(v[int(a*SR):int(b*SR)]**2)) for a,b in cuts)/np.percentile(r,95))
json.dump(R,open(D+'timeline.json','w'),ensure_ascii=False)
f=wave.open('.tmp/voice3d.wav','wb');f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((w*32767).clip(-32767,32767).astype(np.int16).tobytes())
