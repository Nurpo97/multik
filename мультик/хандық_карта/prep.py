# Cliopatria (Seshat, CC BY) + Natural Earth -> data.bin (SDF қабаттары, float16) + data.json
# python3 prep.py <cliopatria.geojson> <ne_50m_admin_0_countries.geojson>
import json,sys,os,numpy as np
from shapely.geometry import shape,box,Polygon,LineString as LS
from shapely.ops import unary_union
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter
from concurrent.futures import ProcessPoolExecutor
D=os.path.dirname(os.path.abspath(__file__))
L0,L1,A0,A1=36,104,32,64;R=8;SS=3;W,H=(L1-L0)*R,(A1-A0)*R;V=box(L0-3,A0-3,L1+3,A1+3);CS=np.cos(np.radians(47))
def sdf(g):
    w,h=W*SS,H*SS;im=Image.new('1',(w,h));d=ImageDraw.Draw(im);k=R*SS
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if not isinstance(p,Polygon):continue
        d.polygon([((x-L0)*k,(A1-y)*k) for x,y in p.exterior.coords],fill=1)
        for r in p.interiors:d.polygon([((x-L0)*k,(A1-y)*k) for x,y in r.coords],fill=0)
    m=np.array(im);s=(1/k*CS,1/k) ;s=(1/k,CS/k)
    f=np.where(m,edt(m,sampling=s),-edt(~m,sampling=s)) if m.any() else np.full((h,w),-9.)
    f=gaussian_filter(f,2.5);f=f.reshape(H,SS,W,SS).mean((1,3))
    return np.clip(f,-9,9).astype(np.float16)
if __name__=='__main__':
    cl=[f for f in json.load(open(sys.argv[1]))['features'] if f['properties'].get('Type')=='POLITY' and f['properties']['ToYear']>=1440 and f['properties']['FromYear']<=1850]
    def row(n,y):
        return unary_union([shape(f['geometry']).buffer(0).intersection(V) for f in cl if f['properties']['Name']==n and f['properties']['FromYear']<=y<=f['properties']['ToYear']])
    KZ=[shape(f['geometry']).buffer(0) for f in json.load(open(sys.argv[2]))['features'] if f['properties']['ADM0_A3']=='KAZ'][0]
    uly=Polygon([(65.6,30),(65.6,42.4),(67.3,43.6),(69.6,44.4),(72,45.1),(74.5,46.3),(78,46.7),(80.5,46.9),(104,46.9),(104,30)])
    kishi=Polygon([(30,30),(30,70),(61.2,70),(61.2,47.5),(62.4,46.2),(63.4,44.8),(64.5,43.4),(64.5,30)])
    k=lambda y:row('Kazakh Khanate',y)
    k99=k(1597);late=unary_union([k(1690),k99.intersection(uly)]);late=late.union(late.buffer(1.3).buffer(-1.3).intersection(box(73,45.6,86,48.8)))
    K=[(1470,k(1470)),(1481,k(1480)),(1496,k(1480).union(k(1505)).buffer(.6).buffer(-.6)),(1508,k(1505)),(1519,k(1540)),(1534,k(1500)),(1560,k(1540)),(1580,k(1580)),(1600,k99),(1625,k(1625)),(1650,late)]
    Dz=[(1625,row('Oirat Confederation',1625)),(1640,row('Dzungar Khanate',1640)),(1690,row('Dzungar Khanate',1690))]
    Ru=[(1550,row('Tsardom of Russia',1553)),(1570,row('Tsardom of Russia',1570)),(1600,row('Tsardom of Russia',1600)),(1640,row('Tsardom of Russia',1642)),(1722,row('Russian Empire',1722)),(1760,row('Russian Empire',1756)),(1775,row('Russian Empire',1775)),(1849,row('Russian Empire',1849))]
    ken=LS([(62.5,50.0),(65,49.2),(67,48.6),(69.5,46.8),(72.5,45.0),(75,43.8)]).buffer(1.9).intersection(KZ)
    ls=[('K',*x) for x in K]+[('D',*x) for x in Dz]+[('R',*x) for x in Ru]+[('uly',0,uly),('kishi',0,kishi),('ken',0,ken),('kz',0,KZ)]
    for a in ls:print(a[0],a[1],round(a[2].area,1))
    with ProcessPoolExecutor(4) as ex:F=list(ex.map(sdf,[a[2] for a in ls]))
    np.stack(F).tofile(D+'/data.bin')
    # Аумақ, мың км²: ауысу кезінде де нақты пішіннен есептеледі
    lat=A1-(np.arange(H)+.5)/R;ca=(111.32/R)**2*np.cos(np.radians(lat))[:,None]*np.ones((1,W))/1000
    KF=[f.astype(float) for a,f in zip(ls,F) if a[0]=='K'];n={a[0]:f.astype(float) for a,f in zip(ls,F)}
    U=n['uly']>0;Q=(n['kishi']>0)&~U
    ar=[]
    for i in range(len(KF)-1):
        for j in range(20):
            m=KF[i]*(1-j/20)+KF[i+1]*(j/20)>0;ar.append([round(float((ca*(m&z)).sum()),1) for z in (m,Q,~U&~Q,U)])
    m=KF[-1]>0;ar.append([round(float((ca*(m&z)).sum()),1) for z in (m,Q,~U&~Q,U)])
    first=KF[0];g=[round(float((ca*(first>first.max()*(1-j/20))).sum()),1) for j in range(21)]
    print(ar[::20],first.max(),n['ken'].max())
    json.dump({'W':W,'H':H,'L0':L0,'L1':L1,'A0':A0,'A1':A1,'layers':[[a[0],a[1]] for a in ls],'area':ar,'seed':g,'seedMax':float(first.max()),'kenMax':float(n['ken'].max()),
      'kzb':[[[round(x,2),round(y,2)] for x,y in p.exterior.simplify(.03).coords] for p in (KZ.geoms if hasattr(KZ,'geoms') else [KZ])]},open(D+'/data.json','w'),separators=(',',':'))
    im=Image.new('L',(W*4,H*6))
    for i,f in enumerate(F):im.paste(Image.fromarray(((f>0)*200).astype('uint8')),(i%4*W,i//4*H))
    im.save(sys.argv[3])
