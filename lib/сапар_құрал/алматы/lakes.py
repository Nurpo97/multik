import json,glob
from PIL import Image,ImageDraw
P,L=json.load(open('legs.json'));seen={}
for f in glob.glob('wz_*.json'):
  for e in json.load(open(f))['elements']:seen[(e['type'],e['id'])]=e
def rings(w,role):
  seg=[[(p['lon'],p['lat']) for p in m['geometry'] if p] for m in w['members'] if (m.get('role')or'outer')==role and m.get('geometry')];out=[]
  while seg:
    c=seg.pop(0);ok=True
    while c[0]!=c[-1] and ok:
      ok=False
      for i,s in enumerate(seg):
        if s[0]==c[-1]:c=c+s[1:]
        elif s[-1]==c[-1]:c=c+s[::-1][1:]
        else:continue
        seg.pop(i);ok=True;break
    if c[0]==c[-1] and len(c)>3:out.append(c)
  return out
ar=lambda c:abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(c,c[1:])))/2*81*111
W=[]
for e in seen.values():
  o,i=([[(p['lon'],p['lat']) for p in e['geometry']]],[]) if e['type']=='way' else (rings(e,'outer'),rings(e,'inner'))
  o=[c for c in o if ar(c)>.6]
  if o:W.append((sum(map(ar,o)),e['tags'].get('name'),e['tags'].get('water'),o,i))
W.sort(key=lambda a:-a[0]);print(len(W),[(round(w[0]),w[1],w[2]) for w in W[:16]]);json.dump([[w[3],w[4]] for w in W],open('lakes.json','w'))
f=lambda a:((a[0]-72.8)*1100,(46-a[1])*1500)
im=Image.new('I',(8900,5400));d=ImageDraw.Draw(im)
for k,w in enumerate(W):
  for c in w[3]:d.polygon([f(a) for a in c],fill=k+1)
  for c in w[4]:d.polygon([f(a) for a in c],fill=0)
for i,l in enumerate(L):
  h={}
  for a,b in zip(l[1],l[1][1:]):
    for k in range(4):
      q=im.getpixel(tuple(map(int,f((a[0]+(b[0]-a[0])*k/4,a[1]+(b[1]-a[1])*k/4)))))
      if q:h[W[q-1][1:3]]=h.get(W[q-1][1:3],0)+1
  if h:print('су үсті',P[i]['n'],P[i+1]['n'],h)
