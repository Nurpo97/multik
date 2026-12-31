# Рельеф картасы: Terrarium биіктіктері + Natural Earth + Cliopatria (Seshat, CC BY). python3 map.py <geo папкасы> <шығу папкасы>
import sys,json,math,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt,map_coordinates as mc
from shapely.geometry import shape,Point
from shapely.ops import unary_union
G,O=sys.argv[1:3];LO0,LO1,LA0,LA1=36,146,14,61
Z=6;S=256*2**Z
mx=lambda lo:(np.asarray(lo)+180)/360*S
my=lambda la:(1-np.log(np.tan(np.radians(la))+1/np.cos(np.radians(la)))/math.pi)/2*S
def dem(z,x0,x1,y0,y1):
    a=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            t=np.asarray(Image.open(f'{G}/t/{z}_{x}_{y}.png').convert('RGB')).astype(np.float32)
            a[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=t[...,0]*256+t[...,1]+t[...,2]/256-32768
    return a
X0,X1=int(mx(LO0)),int(mx(LO1));Y0,Y1=int(my(LA1)),int(my(LA0));W=(X1-X0)//4*4;H=(Y1-Y0)//4*4;print(W,H)
ax,ay=X0//256,Y0//256;E=dem(6,ax,(X0+W)//256,ay,(Y0+H)//256)[Y0-ay*256:,X0-ax*256:][:H,:W]
load=lambda f:json.load(open(f'{G}/{f}.json'))['features']
def rast(gs,s=1,lw=0,f=None):
    k=2;im=Image.new('L',(int(W*s*k),int(H*s*k)));d=ImageDraw.Draw(im)
    f=f or (lambda c:[(float(a),float(b)) for a,b in zip((mx([p[0] for p in c])-X0)*s*k,(my(np.clip([p[1] for p in c],-84,84))-Y0)*s*k)])
    for g in gs:
        for p in getattr(g,'geoms',None) or [g]:
            if p.is_empty:continue
            if lw:d.line(f(p.coords),255,int(lw*k)) if 'Line' in p.geom_type else 0
            elif p.geom_type=='Polygon':
                d.polygon(f(p.exterior.coords),255)
                for r in p.interiors:d.polygon(f(r.coords),0)
    return np.asarray(im.resize((int(W*s),int(H*s)),Image.BOX)).astype(np.float32)/255
L=[shape(f['geometry']) for f in load('ne_50m_land')];K=[shape(f['geometry']) for f in load('ne_50m_lakes') if 'eservoir' not in f['properties'].get('featurecla','') and 'ral' not in (f['properties'].get('name') or '')]+[shape({'type':'Polygon','coordinates':[[(58.3,43.9),(59.3,43.6),(60.4,43.9),(61.1,44.5),(61.4,45.2),(61.9,46.0),(61.3,46.6),(60.3,46.4),(59.6,46.5),(59.0,45.9),(58.5,45.6),(58.2,44.8),(58.3,43.9)]]}).buffer(.12)]  # Арал ол кезде толық еді
near=lambda gs:[g for g in gs if g.bounds[2]>LO0-2 and g.bounds[0]<LO1+2 and g.bounds[3]>LA0-2 and g.bounds[1]<LA1+2]
def shade(E,px,k):  # px — м/пиксель
    out=0
    for s,w in((1.2,.55),(3.5,.75),(9,.7)):
        e=gf(E,s);gy,gx=np.gradient(e);gx=gx/px*k;gy=gy/px*k;n=1/np.sqrt(1+gx*gx+gy*gy)
        out=out+w*((gx*.55+gy*.62+.56)*n-.56)
    return out
C=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)
def color(E,land,lat,lon,sh,rng):
    nz=lambda s:(lambda z:z/z.std())(gf(rng.standard_normal(E.shape).astype(np.float32),s))
    g=np.clip((lat-43)/7,0,1)+np.clip((lon-104)/10,0,1)*np.clip((36-lat)/6,0,1)*.8+np.clip((28-lat)/6,0,1)*np.clip((lon-75)/6,0,1)*.7
    g=np.clip(g+.10*nz(14),0,1)[...,None]
    c=C('#c9ab72')*(1-g)+C('#9aa06a')*g
    hi=np.clip((E-1200)/1800,0,1)[...,None];c=c*(1-.45*hi)+C('#b98d56')*.45*hi
    sn=np.clip((E-3600)/1200,0,1)[...,None];c=c*(1-.75*sn)+C('#e6dcc3')*.75*sn
    c=c*(1+np.clip(sh,-.62,.55))[...,None]*(1+.035*nz(1.2)+.03*nz(5))[...,None]
    d=edt(land<.5);w=np.exp(-d/18)[...,None];sea=C('#0b2f33')*(1-w)+C('#1f5a58')*w;sea=sea*(1+.05*nz(10))[...,None]
    l=land[...,None];e=np.clip(1-np.abs(land-.5)*2,0,1);e=gf(e,1)[...,None];o=sea*(1-l)+c*l
    return o*(1-.6*e)+C('#2a1d10')*.6*e
rng=np.random.default_rng(3)
yy=np.arange(H)+Y0;lat=np.degrees(np.arctan(np.sinh(math.pi*(1-2*yy/S))))[:,None].astype(np.float32)*np.ones((1,W),np.float32);lon=((np.arange(W)+X0)/S*360-180)[None].astype(np.float32)*np.ones((H,1),np.float32)
land=np.clip(rast(near(L))-rast(near(K)),0,1)
sh=shade(np.maximum(E,-50),2445*np.cos(np.radians(lat)),7.5);img=color(E,land,lat,lon,sh,rng)
rv=rast([shape(f['geometry']) for f in load('ne_50m_rivers_lake_centerlines') if (f['properties'].get('scalerank')or 9)<=5],1,1.6)[...,None]*.6*land[...,None]
img=img*(1-rv)+C('#2c4f4c')*rv
Image.fromarray(np.clip(img,0,255).astype(np.uint8)).save(f'{O}/map.jpg',quality=90)
Image.fromarray(np.clip(128+sh*150,0,255).astype(np.uint8)).save(f'{O}/shade.jpg',quality=88)
Image.fromarray((land[::2,::2]*255).astype(np.uint8)).save(f'{O}/land.png')
# ---- шекаралар: әр кезеңге қашықтық өрісі, аралығы жұмсақ жайылады ----
F=json.load(open(f'{G}/k.json'));sel=lambda n,y:unary_union([shape(f['geometry']).buffer(0) for f in F if f['properties']['Name']==n and f['properties']['FromYear']<=y<=f['properties']['ToYear']])
for f in F:
    p=f['properties']
    if p['FromYear']<=1208<=p['ToYear'] and p['Type']=='POLITY' and shape(f['geometry']).buffer(0).contains(Point(89.2,42.9)):print('Гаочан:',p['Name'],p['Area'])
M='Mongol Empire';s0=Point(110,48.8).buffer(.6);s1=sel(M,1206)|s0;s2=s1|sel(M,1212);s3=s2|sel(M,1217);s4=s3|sel('Kara-Khitans',1217);s5=s4|sel(M,1222);s6=s5|sel(M,1230)
uy=sel('Kara-Khitans',1207).intersection(shape({'type':'Polygon','coordinates':[[(82,40.5),(96,40),(97,44),(92,45.6),(83,44.4),(82,40.5)]]})).difference(s1);xi=sel('Western Xia',1207).difference(s1)
q=.125;w,h=int(W*q),int(H*q);sm=lambda g:g.buffer(.35).buffer(-.7).buffer(.35)
def sdf(g):
    m=rast([g] if g.geom_type=='Polygon' else list(g.geoms),q)>.5;return gf((edt(m)-edt(~m)).astype(np.float32),.9)/q
A=[sdf(g) for g in(s0,s1,sm(s2),sm(s3),sm(s4),sm(s5),sm(s6))]
for i in range(1,7):A[i]=np.maximum(A[i],A[i-1])
A.append(np.zeros_like(A[0]));np.stack(A[:4],-1).astype('<f2').tofile(f'{O}/sa.bin');np.stack(A[4:],-1).astype('<f2').tofile(f'{O}/sb.bin')
np.stack([sdf(uy),sdf(xi),A[0]*0,A[0]*0],-1).astype('<f2').tofile(f'{O}/sv.bin')
print('sdf',w,h,[round((a>0).mean(),3) for a in A])
# ---- әлем картасы (Робинсон) ----
RX=[1,.9986,.9954,.99,.9822,.973,.96,.9427,.9216,.8962,.8679,.835,.7986,.7597,.7186,.6732,.6213,.5722,.5322];RY=[0,.062,.124,.186,.248,.31,.372,.434,.4958,.5571,.6176,.6769,.7346,.7903,.8435,.8936,.9394,.9761,1]
w2,h2=2080,1056;u=(np.arange(w2)+.5)/w2*2-1;v=1-(np.arange(h2)+.5)/h2*2;la=np.interp(np.abs(v),RY,np.arange(19)*5)*np.sign(v);r=np.interp(np.abs(la),np.arange(19)*5,RX)
lo=u[None]/r[:,None]*180;la2=la[:,None]*np.ones((1,w2));ins=np.abs(lo)<=180;lo=np.clip(lo,-180,180);lo0=lo+10*0
E3=dem(3,0,7,0,7);S3=2048;pj=lambda la:(1-np.log(np.tan(np.radians(la))+1/np.cos(np.radians(la)))/math.pi)/2
lc=np.clip(la2,-84.5,84.5);px=(lo0+180)/360*S3;py=pj(lc)*S3
e=mc(E3,[py,px],order=1,mode='wrap')
im=Image.new('L',(4096,4096));d=ImageDraw.Draw(im);pf=lambda c:[((a+180)/360*4096,float(pj(np.clip(b,-85,84.9)))*4096) for a,b,*_ in c]
for g in L:
    for p in getattr(g,'geoms',None) or [g]:d.polygon(pf(p.exterior.coords),255)
for g in K:
    if g.area>1.5:
        for p in getattr(g,'geoms',None) or [g]:d.polygon(pf(p.exterior.coords),0)
ld=mc(np.asarray(im).astype(np.float32)/255,[py*2,px*2],order=1);ld=np.where(la2<-84,1,ld).astype(np.float32)
s=shade(np.maximum(e,-50).astype(np.float32),19000,30);c=color(e.astype(np.float32),ld,la2.astype(np.float32),lo0.astype(np.float32),s*.8,rng)
ice=(np.clip((-la2-62)/3,0,1)+np.clip((la2-60)/8,0,1)*((lo0>-58)&(lo0<-18)))*ld;ice=np.clip(ice,0,1)[...,None]*.85;c=c*(1-ice)+C('#e8e0cb')*(1+.4*np.clip(s,-.5,.4))[...,None]*ice
a=gf(ins.astype(np.float32),.8);Image.fromarray(np.dstack([np.clip(c,0,255),a*255]).astype(np.uint8),'RGBA').save(f'{O}/world.webp',quality=90)
uv=np.stack([(mx(lo)-X0)/W,(my(lc)-Y0)/H],-1)[1::4,1::4];uv.astype('<f4').tofile(f'{O}/wuv.bin');print('uv',uv.shape)
json.dump(dict(X0=X0,Y0=Y0,W=W,H=H,S=S,sw=w,sh=h,uw=uv.shape[1],uh=uv.shape[0]),open(f'{O}/map.json','w'))
