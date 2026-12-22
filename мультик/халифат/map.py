# Карта: Natural Earth (жер, өзен, рельеф) + Cliopatria (Seshat, CC BY) халифат шекаралары.
import sys,json,os,math,cv2,numpy as np
from scipy.ndimage import distance_transform_edt as edt
from shapely.geometry import shape,box
from shapely.ops import unary_union
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import paint
G,OUT=sys.argv[1:3];LO0,LO1,LA0,LA1=-20,86,-6,60;CS=math.cos(math.radians(32));K=40;W=int((LO1-LO0)*CS*K)//2*2;H=(LA1-LA0)*K
V=box(LO0-1,LA0-1,LO1+1,LA1+1)
def rast(g,s=1.,lw=0):
    m=np.zeros((int(H*s),int(W*s)),np.uint8)
    for p in (getattr(g,'geoms',None) or [g]):
        if p.is_empty:continue
        f=lambda r:np.round(np.array([[(x-LO0)*CS*K*s*16,(LA1-y)*K*s*16] for x,y,*_ in r.coords])).astype(np.int32)
        if lw:
            if p.geom_type=='LineString':cv2.polylines(m,[f(p)],False,255,lw,cv2.LINE_AA,4)
        elif p.geom_type=='Polygon':
            cv2.fillPoly(m,[f(p.exterior)],255,cv2.LINE_AA,4)
            for r in p.interiors:cv2.fillPoly(m,[f(r)],0,cv2.LINE_AA,4)
    return m
load=lambda f:json.load(open(f'{G}/{f}.json'))['features']
U=lambda F:unary_union([shape(f['geometry']).buffer(0).intersection(V) for f in F if shape(f['geometry']).intersects(V)])
land=rast(U(load('ne_50m_land')));lake=rast(U(load('ne_50m_lakes')));land=np.minimum(land,255-lake)
# ---- шекара уақыты ----
rows=[]
for f in json.load(open(f'{G}/cal.json')):
    p=f['properties'];n=p['Name'];a,b=p['FromYear'],p['ToYear']
    if p['Type']=='POLITY' and (n in('Rashidun Caliphate','Umayyad Caliphate') or n.startswith('Abbasid')) and a<1260:rows.append((a,b,f['geometry']))
s=.5;L=land[::2,::2]>127
starts=sorted({r[0] for r in rows}|{970});sh=[]
for y in starts:
    g=[shape(r[2]).buffer(0) for r in rows if r[0]<=y<=r[1]]
    sh.append((y,rast(unary_union(g),s)>127 if g else None))
sh=[(y,m) for y,m in sh if m is not None]
med=np.zeros(L.shape,bool);mx,my=int((39.6-LO0)*CS*K*s),int((LA1-24.5)*K*s);cv2.circle(t:=med.astype(np.uint8),(mx,my),4,1,-1);med=t>0
seq=[(622,med)]+sh;gain=np.full(L.shape,9999,np.float32);loss=np.full(L.shape,9999,np.float32)
for (y0,a),(y1,b) in zip(seq,seq[1:]):
    y0=max(y0,y1-(12 if y1<900 else 400)) if y0>=622 and y1!=633 else y0
    new=b&~a
    if new.any():
        d=edt(~a);q=d[new]/max(1,d[new].max());gain[new]=np.minimum(gain[new],y0+(y1-y0)*q)
    lost=a&~b
    if lost.any():
        d=edt(a&(gain<9000)) if not b.any() else edt(~b);d=d.max()-d;v=d[lost];v=(v-v.min())/max(1e-3,v.max()-v.min());loss[lost]=y0+(y1-y0)*v
    loss[new]=9999
gain[med]=622
last=seq[-1][1];d=edt(last);loss[last]=1258+.9*(d[last]/d.max())
gain=cv2.medianBlur(gain,5);own=gain<9000
# сыртқа қарай созу: жиегі тегіс болсын
ok=own&(loss<9000);i=edt(~ok,return_distances=False,return_indices=True);G2=gain[tuple(i)];L2=loss[tuple(i)]
G2=cv2.GaussianBlur(G2,(0,0),1.5)
for y in(632,650,718,750,800,900,1000,1210):print(y,round(((gain<=y)&(loss>y)&L).sum()/L.sum(),3))
enc=lambda v:np.clip((v-600)*64,0,65535).astype(np.uint16)
g,l=enc(G2),enc(L2);mask=cv2.GaussianBlur((own*255).astype(np.uint8),(0,0),1.3)
cv2.imwrite(f'{OUT}/gain.png',np.dstack([mask,(g&255).astype(np.uint8),(g>>8).astype(np.uint8)]))
cv2.imwrite(f'{OUT}/loss.png',np.dstack([land[::2,::2],(l&255).astype(np.uint8),(l>>8).astype(np.uint8)]))
if len(sys.argv)>3:sys.exit()
# ---- картаның өзі ----
sr=cv2.imread(f'{G}/sr/SR_50M.tif',0);r=sr[int((90-LA1)*30):int((90-LA0)*30),int((LO0+180)*30):int((LO1+180)*30)];r=cv2.resize(r,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)
hs=(r-cv2.GaussianBlur(r,(0,0),60))/255
rng=np.random.default_rng(5);nz=lambda s:(lambda z:z/z.std())(cv2.resize(cv2.GaussianBlur(rng.standard_normal((H//8,W//8)).astype(np.float32),(0,0),s/8),(W,H),interpolation=cv2.INTER_CUBIC))
lat=np.linspace(LA1,LA0,H)[:,None];lon=np.linspace(LO0,LO1,W)[None]
gr=np.clip((lat-35)/7,0,1)*np.clip((60-lon)/18+np.clip((lat-50)/4,0,1),0,1)+np.clip((13-lat)/6,0,1)+np.clip((lon-74)/4,0,1)*np.clip((33-lat)/4,0,1);gr=np.clip(gr+.12*nz(70),0,1)[...,None]
C=lambda h:np.array([int(h[i:i+2],16) for i in(5,3,1)],np.float32)
LD=C('#e3bd82')*(1-gr)+C('#93a266')*gr;LD=LD*(1+.07*nz(40)[...,None]);LD=LD*(1+np.clip(hs*2.6,-.5,.35)[...,None])
dl=edt(land<128);sea=np.exp(-dl/45)[...,None];SE=C('#1d5468')*(1-sea)+C('#6fb0ad')*sea;SE=SE*(1+.09*nz(50)[...,None])
al=(land/255.)[...,None];img=SE*(1-al)+LD*al
rv=[shape(f['geometry']).intersection(V) for f in load('ne_50m_rivers_lake_centerlines') if (f['properties'].get('scalerank')or 9)<=5 and shape(f['geometry']).intersects(V)]
rl=[q for g in rv for q in (getattr(g,'geoms',None) or [g]) if q.geom_type=='LineString']
class M:geoms=rl
rm=(rast(M,1,5)/255.*al[...,0])[...,None];img=img*(1-rm)+C('#3f8290')*rm
ed=cv2.morphologyEx(land,cv2.MORPH_GRADIENT,np.ones((3,3)));ed=(cv2.GaussianBlur(ed,(0,0),1.2)/255.)[...,None]*.75;img=img*(1-ed)+C('#4a2f1e')*ed
r=paint.paint(np.clip(img,0,255).astype(np.uint8),sizes=((74,22),(44,13),(22,7),(11,3.6)),jit=8,relief=.6,thr=(0,30,36,42),warp=0)
cv2.imwrite(f'{OUT}/map.jpg',r,[1,91]);print(W,H)
