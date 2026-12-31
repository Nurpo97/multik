# дауыс бөліктерін бір кестеге жинайды: timeline.json (сахна басы, сөз уақыты, субтитр) + voice.wav
import json,subprocess,re,numpy as np,wave
D='мультик/шыңғысхан_2/';V='дауыс/шыңғысхан_2/';SR=48000
T=json.load(open(D+'мәтін.json'));t=0.9;out={'scenes':{},'subs':[]};parts=[]
norm=lambda s:re.sub(r'[^\w]','',s.lower())
for k,txt in T.items():
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',V+k+'.mp3','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
    ws=json.load(open(V+k+'.json'))
    end=min(len(a),int((ws[-1]['t']+ws[-1]['d']+.35)*SR));a=a[:end].copy();n=int(.08*SR);a[-n:]*=np.linspace(1,0,n)
    toks=[x for x in txt.replace(' —','\u00a0—').split(' ') if norm(x)];i=0;W=[]
    for tok in toks:
        g=norm(tok);acc='';s=None
        while i<len(ws) and len(acc)<len(g):
            if s is None:s=ws[i]['t']
            acc+=norm(ws[i]['w']);e=ws[i]['t']+ws[i]['d'];i+=1
        assert acc==g,(k,tok,acc)
        W.append([round(t+s,3),round(t+e,3),tok])
    out['scenes'][k]={'t':round(t,3),'e':round(t+len(a)/SR,3),'w':W}
    # субтитр: тыныс белгісінде не ~40 таңбада бөлінеді
    cur=[]
    def flush():
        global cur
        if cur:out['subs'].append([cur[0][0]-.05,cur[-1][1]+.15,' '.join(x[2] for x in cur).strip()]);cur=[]
    for j,w in enumerate(W):
        cur.append(w);L=len(' '.join(x[2] for x in cur));rest=0
        for x in W[j+1:]:
            rest+=len(x[2])+1
            if re.search(r'[.!?:,»]$',x[2]):break
        if re.search(r'[.!?:]»?$',w[2])  or (L>30 and re.search(r',$',w[2])) or (L+rest>62 and L>26 or L>58) and w[2] not in('әкесі','бір'):flush()
    flush();parts.append((t,a));t+=len(a)/SR+.75
out['dur']=round(t+3.2,2)
for a,b in zip(out['subs'],out['subs'][1:]):a[1]=round(min(a[1]+.5,b[0]),3);a[0]=round(a[0],3)
v=np.zeros(int(out['dur']*SR),np.float32)
for s,a in parts:i=int(s*SR);v[i:i+len(a)]+=a
w=wave.open('.tmp/voice2.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((v*32767).clip(-32767,32767).astype(np.int16).tobytes())
json.dump(out,open(D+'timeline.json','w'),ensure_ascii=False)
print(out['dur']);[print(k,s['t'],s['e']) for k,s in out['scenes'].items()];[print(f'{a:.1f}',c) for a,b,c in out['subs']]
