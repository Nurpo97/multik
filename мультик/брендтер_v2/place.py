# Әр логотипке облыс ішінен бірдей ұяшық табады (қабаттаспайды) -> place.json
import json,math,os
import numpy as np
from PIL import Image,ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__)))
R=json.load(open('../брендтер/map.json'))['reg'];ic=json.load(open('brands.json'));out={}
def xy(lon,lat):
    n=65536;return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def asp(b):
    if b[0]: w,h=Image.open(f'../брендтер/logo/{b[0]}.png').size;a=w/h
    else: a=max(2,len(max(b[1].split(),key=len))*.72/(len(b[1].split())*1.05))
    return (a+.24)/1.3 if len(b)>3 else a
def fit(a,w,h): return (w,w/a) if w/a<=h else (h*a,h)
CARD={'KZ-71':(72.15,52.35,3.1,2),'KZ-75':(77.3,40.75,5.6,3),'KZ-79':(69.5,40.5,2.8,1)}
for reg,v in ic.items():
    B=v['b'];n=len(B);A=[asp(b) for b in B]
    pts=[p for r in R[reg] for p in r];x0=min(p[0] for p in pts);x1=max(p[0] for p in pts);y0=min(p[1] for p in pts);y1=max(p[1] for p in pts)
    e=out[reg]={'bb':[x0,y0,x1,y1],'logos':[]}
    if reg in CARD:
        lo,la,W,c=CARD[reg];cx,cy=xy(lo,la);W*=182;rows=math.ceil(n/c);cw=W/c;ch=cw*(.56 if c>1 else .42);H=ch*rows
        for i,a in enumerate(A):
            w,h=fit(a,cw*.82,ch*.68);e['logos'].append([cx-W/2+cw*(i%c+.5),cy-H/2+ch*(i//c+.5),w,h])
        p=ch*.1;e['card']=[cx-W/2,cy-H/2-p,W,H+2*p];continue
    S=300/max(x1-x0,y1-y0);im=Image.new('L',(int((x1-x0)*S)+3,int((y1-y0)*S)+3));d=ImageDraw.Draw(im)
    for r in sorted(R[reg],key=lambda r:-(max(p[0] for p in r)-min(p[0] for p in r))):
        q=[((p[0]-x0)*S+1,(p[1]-y0)*S+1) for p in r];cx=sum(p[0] for p in q)/len(q);cy=sum(p[1] for p in q)/len(q)
        d.polygon(q,fill=0 if im.getpixel((min(im.width-1,int(cx)),min(im.height-1,int(cy)))) else 255)
    if reg=='KZ-11': # Астана карточкасына орын
        d.rectangle([int((xy(70.35,0)[0]-x0)*S),0,im.width,im.height],fill=0)
    M=(np.array(im)>0).astype(np.int64);I=np.pad(M.cumsum(0).cumsum(1),((1,0),(1,0)));ym,xm=np.argwhere(M).mean(0)
    best=None
    for ra in ((1.35,1.7,2.1) if n>1 else (max(1,min(2.6,A[0])),)):
        for w in range(int(im.width*.72),14,-1):
            h=int(w/ra)
            if best and w*h<=best[0]: break
            if h>=im.height: continue
            s=I[h:,w:]-I[:-h,w:]-I[h:,:-w]+I[:-h,:-w];ok=np.argwhere(s>=w*h*.985)
            if len(ok)==0: continue
            found=None
            for key in (lambda o:o[:,0]*1000+o[:,1],lambda o:o[:,1]*1000+o[:,0],lambda o:-o[:,0]*1000+o[:,1],lambda o:(o[:,0]+h/2-ym)**2+(o[:,1]+w/2-xm)**2,lambda o:-o[:,1]*1000-o[:,0]):
                o=ok.copy();sel=[]
                while len(o) and len(sel)<n:
                    k=o[np.argmin(key(o))] if n>1 or True else None
                    if n==1: k=o[np.argmin((o[:,0]+h/2-ym)**2+(o[:,1]+w/2-xm)**2)]
                    sel.append(k);o=o[(abs(o[:,0]-k[0])>=h)|(abs(o[:,1]-k[1])>=w)]
                if len(sel)==n: found=sel;break
            if found is not None:
                best=(w*h,w,h,sorted(found,key=lambda k:(round(k[0]/h),k[1])));break
    _,w,h,sel=best
    for k,a in zip(sel,A):
        W,H=fit(a,w*.88,h*.84);e['logos'].append([(k[1]+w/2-1)/S+x0,(k[0]+h/2-1)/S+y0,W/S,H/S])
json.dump(out,open('place.json','w'))
