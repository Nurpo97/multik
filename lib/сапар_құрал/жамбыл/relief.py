import numpy as np,json,math
from PIL import Image,ImageDraw,ImageFilter
x0,x1,y0,y1=706,729,358,393;T=256
H=np.zeros(((y1-y0+1)*T,(x1-x0+1)*T),np.float32)
for x in range(x0,x1+1):
  for y in range(y0,y1+1):
    try:a=np.asarray(Image.open(f'../dem10/{x}_{y}.png').convert('RGB')).astype(np.float32)
    except Exception as e:print(x,y,e);continue
    H[(y-y0)*T:(y-y0+1)*T,(x-x0)*T:(x-x0+1)*T]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
print(H.shape,H.min(),H.max())
gy,gx=np.gradient(H);s=900/40
nx,ny,nz=-gx/17,-gy/17,1
n=np.sqrt(nx*nx+ny*ny+1);sh=(nx*-.55+ny*-.55+.63)/n
e=[-200,0,150,350,600,1000,1700,2800,4500]
c=np.array([(150,186,140),(168,198,146),(190,208,150),(214,214,158),(226,206,146),(212,180,124),(178,146,108),(160,140,128),(245,247,250)],float)
rgb=np.stack([np.interp(H,e,c[:,i]) for i in range(3)],-1)
rgb=rgb*(0.45+0.87*np.clip(sh,0,1.1))[...,None]
im=Image.fromarray(np.clip(rgb,0,255).astype('uint8'))
W=T*1024
def pr(lo,la):return ((lo+180)/360*W-x0*T,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*W-y0*T)
SS=1
def polys(g):return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
m=Image.new('L',im.size,0);d=ImageDraw.Draw(m)
def water(f,only=None):
  for q in json.load(open(f))['features']:
    for p in polys(q['geometry']):
      r=p[0]
      if not any(60<a[0]<78 and 36<a[1]<50 for a in r):continue
      if min(q[0] for q in r)<68.15<max(q[0] for q in r) and min(q[1] for q in r)<41.15<max(q[1] for q in r) and max(q[0] for q in r)-min(q[0] for q in r)<3:print('NE алынды',len(r));continue
      d.polygon([tuple(SS*v for v in pr(*a)) for a in r],fill=255)
      for h in p[1:]: d.polygon([tuple(SS*v for v in pr(*a)) for a in h],fill=0)
water('../geo/ne_10m_lakes.json')
for o_,i_ in json.load(open('lakes.json')):
  for r in o_:d.polygon([pr(*a) for a in r],fill=255)
  for r in i_:d.polygon([pr(*a) for a in r],fill=0)
m=m.filter(ImageFilter.GaussianBlur(1))
im.paste((84,156,196),(0,0),m)
L=Image.new('L',im.size,0);dl=ImageDraw.Draw(L)
for q in json.load(open('../geo/ne_10m_admin_0_countries_lakes.json'))['features']:
  for p in polys(q['geometry']):
    if any(40<a[0]<95 and 35<a[1]<60 for a in p[0]): dl.polygon([tuple(SS*v for v in pr(*a)) for a in p[0]],fill=255)
from PIL import ImageChops
sea=ImageChops.subtract(ImageChops.invert(L.filter(ImageFilter.GaussianBlur(1))),m);im.paste((70,140,186),(0,0),sea);m=ImageChops.add(m,sea)
# сыртқы елдерді күңгірттеу
k=Image.new('L',im.size,0);dk=ImageDraw.Draw(k)
for q in json.load(open('../geo/adm1.json'))['features']:
  if 1:
    for p in polys(q['geometry']):
      dk.polygon([tuple(SS*v for v in pr(*a)) for a in p[0]],fill=255)
a=np.asarray(im).astype(np.float32);kk=(np.asarray(k.filter(ImageFilter.GaussianBlur(2)))/255.)[...,None]; w=(np.asarray(m)/255.)[...,None]
grey=a.mean(-1,keepdims=True)*.45+a*.15+np.array([52,58,66])*.5
dim=(grey*.62+np.array([4,10,20]))*(1-w)+a*w*.72
out=a*kk+dim*(1-kk)
np.save('wm.npy',np.asarray(m));Image.fromarray(np.clip(out,0,255).astype('uint8')).save('rel_zh.jpg',quality=84);print(im.size)
