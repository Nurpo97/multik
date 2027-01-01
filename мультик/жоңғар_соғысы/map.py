# Спутник картасы (NASA Blue Marble) + рельеф (Terrarium) + Natural Earth + Cliopatria шекаралары. python3 map.py <geo папкасы>
import sys,os,json,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as gf,zoom
G=sys.argv[1];O=os.path.dirname(os.path.abspath(__file__));Z=7;S=256*2**Z
mx=lambda lo:(np.asarray(lo,float)+180)/360*S
my=lambda la:(1-np.log(np.tan(np.radians(la))+1/np.cos(np.radians(la)))/math.pi)/2*S
TX=range(81,100);TY=range(35,54);X0,Y0=81*256,35*256;W,H=len(TX)*256,len(TY)*256
b=Image.new('RGB',(W,H));E=np.zeros((H,W),np.float32)
for x in TX:
    for y in TY:
        b.paste(Image.open(f'{G}/b/{x}_{y}').convert('RGB'),((x-81)*256,(y-35)*256))
        t=np.asarray(Image.open(f'{G}/d/{x}_{y}').convert('RGB')).astype(np.float32);E[(y-35)*256:(y-34)*256,(x-81)*256:(x-80)*256]=t[...,0]*256+t[...,1]+t[...,2]/256-32768
def rast(rings,w=0):
    im=Image.new('L',(W,H));d=ImageDraw.Draw(im)
    for r in rings:
        p=[(float(a-X0),float(c-Y0)) for a,c in zip(mx([q[0] for q in r]),my(np.clip([q[1] for q in r],-80,80)))]
        if len(p)<2:continue
        (d.line(p,255,w,joint='curve') if w else d.polygon(p,255))
    return np.asarray(im).astype(np.float32)/255
img=np.asarray(b).astype(np.float32)
# қазіргі су қоймаларын (Қапшағай, Бұқтырма) топырақпен жабу
def patch(lo0,lo1,la0,la1,dy):
    global img
    x0,x1=int(mx(lo0)-X0),int(mx(lo1)-X0);y0,y1=int(my(la1)-Y0),int(my(la0)-Y0);m=np.zeros((H,W),np.float32);m[y0:y1,x0:x1]=1;m=gf(m,6)[...,None];img=img*(1-m)+np.roll(img,-dy,0)*m
patch(76.95,78.75,43.65,43.98,-70)
lk=[f for f in json.load(open(f'{G}/ne_50m_lakes.json'))['features']]
L=[];
for f in lk:
    n=f['properties'].get('name') or '';c=f['properties'].get('featurecla','')
    if 'eservoir' in c or 'ral' in n or not f['geometry']:continue
    g=f['geometry'];L+=[p[0] for p in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates'])]
aral=[(58.3,43.9),(59.3,43.6),(60.4,43.9),(61.1,44.5),(61.4,45.2),(61.9,46.0),(61.3,46.6),(60.3,46.4),(59.6,46.5),(59.0,45.9),(58.5,45.6),(58.2,44.8)]
lake=np.clip(gf(rast(L),1)+gf(rast([aral]),9),0,1)
px=40075016/S*np.cos(np.radians(46));sh=0
for s,w in((1,.5),(3,.6),(8,.5)):
    e=gf(E,s);gy,gx=np.gradient(e);sh=sh+w*np.tanh((gx*.6+gy*.65)/px*7)
img=255*np.clip(img/255,0,1)**.8;g=img.mean(2,keepdims=True);img=g+(img-g)*1.15
img=img*(1+.42*np.clip(sh,-1.5,1.2))[...,None]*np.array([.9,1,.86])
wc=np.array([64,96,170],np.float32);img=img*(1-lake[...,None])+wc*lake[...,None]
R=[[],[]]
for f in json.load(open(f'{G}/ne_50m_rivers_lake_centerlines.json'))['features']:
    k=f['properties'].get('scalerank') or 9;g=f['geometry']
    if g and k<=7:R[k>4]+=[g['coordinates']] if g['type']=='LineString' else g['coordinates']
for r,w,a in((R[0],4,.8),(R[1],2,.55)):
    m=(gf(rast(r,w),.8)*a)[...,None]*(1-lake[...,None]);img=img*(1-m)+np.array([150,190,225])*m
Image.fromarray(np.clip(img,0,255).astype(np.uint8)).save(O+'/map.jpg',quality=86)
# шекаралар: SDF қабатынан контур
import shapely;from shapely.geometry import Polygon,box
from shapely.ops import unary_union
d=json.load(open(G+'/data.json'));F=np.fromfile(G+'/data.bin',np.float16).reshape(-1,d['H'],d['W']).astype(np.float32)
def poly(i):
    m=F[i]>0;q=(d['L1']-d['L0'])/d['W'];bx=[]
    for r in range(d['H']):
        v=np.flatnonzero(np.diff(np.r_[0,m[r].astype(int),0]))
        for a,c in zip(v[::2],v[1::2]):bx.append(box(d['L0']+a*q,d['A1']-(r+1)*q,d['L0']+c*q,d['A1']-r*q))
    return unary_union(bx).buffer(.1).buffer(-.1).buffer(.12,quad_segs=3).simplify(.05)
ix={(a[0],a[1]):i for i,a in enumerate(d['layers'])}
def rings(g):return [[[round(x,2),round(y,2)] for x,y in p.exterior.coords] for p in getattr(g,'geoms',[g]) if p.area>1]
K=poly(ix['K',1650]);D9=poly(ix['D',1690]);D4=poly(ix['D',1640]);print(K.bounds,D4.bounds,D9.bounds)
U=unary_union([K,D9,D4]).buffer(.5).buffer(-.5);U=unary_union([Polygon(p.exterior) for p in getattr(U,'geoms',[U])])
json.dump({'X0':X0,'Y0':Y0,'S':S,'W':W,'H':H,'U':rings(U),'K':rings(K),'D':rings(D9),'ru':rings(poly(ix['R',1722]))},open(O+'/geo.json','w'),separators=(',',':'))
im=Image.open(O+'/map.jpg').convert('RGB');dr=ImageDraw.Draw(im)
for g,c in((K,'cyan'),(D9,'red'),(D4,'orange'),(U,'white')):
    for r in rings(g):dr.line([(float(mx(x)-X0),float(my(y)-Y0)) for x,y in r],c,8)
for lo in range(50,101,5):
    for la in range(30,61,5):x,y=float(mx(lo)-X0),float(my(la)-Y0);dr.ellipse((x-9,y-9,x+9,y+9),'yellow');dr.text((x+12,y),f'{lo},{la}','yellow',font_size=50)
im.resize((1400,1400)).save(G+'/chk.jpg')
# 1680 жылға дейінгі жоңғар жері мен кейін қосылғаны
g=json.load(open(O+'/geo.json'));U1=unary_union([K,D4]).buffer(.5).buffer(-.5);U1=unary_union([Polygon(p.exterior) for p in getattr(U1,'geoms',[U1])])
g['U1']=rings(U1);g['X']=rings(U.difference(U1.buffer(.02)));json.dump(g,open(O+'/geo.json','w'),separators=(',',':'))
