# Спутник картасы (Esri World Imagery) мен облыс шекараларын (geoBoundaries, CC BY 4.0) дайындайды.
import sys,os,math,json,io,subprocess,concurrent.futures as cf
from PIL import Image
tmp,out=sys.argv[1],sys.argv[2];os.makedirs(tmp,exist_ok=True)
def xy(lon,lat,z):
    n=256*2**z;return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def get(z,x,y):
    f=f'{tmp}/{z}_{x}_{y}.jpg'
    for _ in range(4):
        if os.path.exists(f) and os.path.getsize(f)>500:
            try: return Image.open(f).convert('RGB')
            except Exception: os.remove(f)
        subprocess.run(['curl','-sSf','-m','20','-o',f,f'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'])
    raise SystemExit('tile '+f)
def mosaic(z,box,step,name):
    a,b=xy(box[0],box[3],z),xy(box[2],box[1],z);s=step
    x0,y0=int(a[0]//(256*s)*s),int(a[1]//(256*s)*s);x1,y1=int(b[0]//(256*s)*s),int(b[1]//(256*s)*s);r=[]
    def chunk(c):
        cx,cy=c;im=Image.new('RGB',(256*s,256*s))
        for i in range(s):
            for j in range(s): im.paste(get(z,cx+i,cy+j),(256*i,256*j))
        f=f'{name}_{cx}_{cy}.jpg';im.save(f'{out}/{f}',quality=84)
        k=2**(8-z)*256;return {'f':f,'x':cx*k,'y':cy*k,'s':s*k}
    with cf.ThreadPoolExecutor(8) as p: return list(p.map(chunk,[(x,y) for y in range(y0,y1+1,s) for x in range(x0,x1+1,s)]))
m={'lo':mosaic(5,(20,20,115,70),4,'lo'),'hi':mosaic(8,(45,40,88.5,56.2),4,'hi')}
def simp(p,e):
    keep={0,len(p)-1};st=[(0,len(p)-1)]
    while st:
        a,b=st.pop();ax,ay=p[a];bx,by=p[b];L=math.hypot(bx-ax,by-ay);M=0;k=0
        for i in range(a+1,b):
            d=abs((by-ay)*(p[i][0]-ax)-(bx-ax)*(p[i][1]-ay))/L if L else math.hypot(p[i][0]-ax,p[i][1]-ay)
            if d>M:M,k=d,i
        if M>e: keep.add(k);st+=[(a,k),(k,b)]
    return [p[i] for i in sorted(keep)]
R={}
for f in json.load(open(sys.argv[3]))['features']:
    g=f['geometry'];c=[g['coordinates']] if g['type']=='Polygon' else g['coordinates'];o=[]
    for poly in c:
        for ring in poly:
            q=[xy(*p[:2],8) for p in ring];xs=[p[0] for p in q]
            if max(xs)-min(xs)<8: continue
            o.append([[round(a,1),round(b,1)] for a,b in simp(q,.7)])
    R[f['properties']['shapeISO']]=o
json.dump({'tiles':m,'reg':R},open(f'{out}/map.json','w'),separators=(',',':'))
print({k:len(v) for k,v in m.items()},sum(len(r) for v in R.values() for r in v))
