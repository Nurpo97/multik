# Логотиптің облыс ішіндегі ең үлкен орнын табады -> place.json
import json,math
import numpy as np
from PIL import Image,ImageDraw
R=json.load(open('map.json'))['reg'];ic=json.load(open('brands.json'));out={}
def xy(lon,lat):
    n=65536;return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def rr(w,h): # облыс контурынан алыстау үшін шет қалдырады
    return w*1.08,h*1.14
for reg,ls in ic.items():
    pts=[p for r in R[reg] for p in r];x0=min(p[0] for p in pts);x1=max(p[0] for p in pts);y0=min(p[1] for p in pts);y1=max(p[1] for p in pts)
    bb=[x0,y0,x1,y1];e={'bb':bb,'logos':[]};out[reg]=e
    asp=[]
    for l in ls:
        f=l['f']
        if f: w,h=Image.open(f'logo/{f}.png').size;a=w/h
        else:a=3.6
        if l.get('dark'): a=(w+.24*h)/(h*1.3)
        asp.append(a)
    if reg in('KZ-71','KZ-75','KZ-79'):
        c={'KZ-71':(72.15,52.35,3.0),'KZ-75':(77.3,41.3,4.6),'KZ-79':(69.5,40.75,3.0)}[reg]
        cx,cy=xy(c[0],c[1]);W=c[2]*182;gap=W*.06
        # бәрі бір карточкада: ені бірдей, биіктігі шектелген
        ws=[min(W*.84,W*.30*a) for a in asp];hs=[w/a for w,a in zip(ws,asp)];H=sum(hs)+gap*(len(hs)-1)
        y=cy-H/2
        for w,h in zip(ws,hs): e['logos'].append([cx,y+h/2,w,h]);y+=h+gap
        e['card']=[cx-W/2,cy-H/2-gap,W,H+2*gap];continue
    S=240/max(x1-x0,y1-y0);im=Image.new('L',(int((x1-x0)*S)+3,int((y1-y0)*S)+3));d=ImageDraw.Draw(im)
    big=sorted(R[reg],key=lambda r:-len(r))
    for r in sorted(R[reg],key=lambda r:-(max(p[0] for p in r)-min(p[0] for p in r))):
        q=[((p[0]-x0)*S+1,(p[1]-y0)*S+1) for p in r]
        # сақина ішіндегі сақина — тесік
        cx=sum(p[0] for p in q)/len(q);cy=sum(p[1] for p in q)/len(q)
        inside=im.getpixel((min(im.width-1,int(cx)),min(im.height-1,int(cy))))
        d.polygon(q,fill=0 if inside else 255)
    if reg=='KZ-11':
        cut=int((xy(69.9,0)[0]-x0)*S);d.rectangle([cut,0,im.width,im.height],fill=0)
    M=(np.array(im)>0).astype(np.int64);I=np.pad(M.cumsum(0).cumsum(1),((1,0),(1,0)))
    # бірнеше логотип: бағанмен тұрған бірдей енді блок
    n=len(ls);ws=[min(1,a/2.2) if n>1 else 1 for a in asp];hs=[w/a for w,a in zip(ws,asp)];g=.14*(n-1)
    Bh=sum(hs)+g
    best=None
    for w in range(int(im.width*.74),12,-1):
        a,b=rr(w,w*Bh);a,b=int(a),int(b)
        if b>=im.height or a>=im.width: continue
        sm=I[b:,a:]-I[:-b,a:]-I[b:,:-a]+I[:-b,:-a];ok=np.argwhere(sm>=a*b*.985)
        if len(ok):
            tx,ty=(im.width-a)/2,(im.height-b)/2;k=min(ok,key=lambda p:(p[0]-ty)**2+(p[1]-tx)**2);best=(k[1]+a/2,k[0]+b/2,w*.95);break
    cx,cy,w=best;cx=(cx-1)/S+x0;cy=(cy-1)/S+y0;w/=S;y=cy-w*Bh/2
    for a,b in zip(ws,hs): e['logos'].append([cx,y+w*b/2,w*a,w*b]);y+=w*(b+.14)
    print(reg,round(w/(x1-x0),2))
# Алматы облысы: екі логотип екі бөлек жерде, ірірек
for i,(lo,la,w) in enumerate([(75.15,45.2,1.55),(77.75,43.95,2.7)]):
    L=out['KZ-19']['logos'][i];k=w*182/L[2];x,y=xy(lo,la);out['KZ-19']['logos'][i]=[x,y,L[2]*k,L[3]*k]
json.dump(out,open('place.json','w'))
