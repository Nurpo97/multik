# Рельеф картасы: Terrarium биіктіктері + Natural Earth + Cliopatria (Seshat, CC BY). python3 map.py <geo папкасы> <шығу папкасы>
import sys,json,math,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt,map_coordinates as mc
from shapely.geometry import shape,Point
from shapely.ops import unary_union
G,O=sys.argv[1:3];LO0,LO1,LA0,LA1=36,104,18,72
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
json.dump(dict(W=W,H=H,X0=X0,Y0=Y0,S=S),open(f'{O}/map.json','w'))
