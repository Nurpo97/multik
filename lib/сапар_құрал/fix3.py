import json
P,L=json.load(open('legs3.json'));E=json.load(open('rel.json'))['elements']
N={e['id']:(e['lon'],e['lat']) for e in E if e['type']=='node'};W={e['id']:[N[i] for i in e['nodes']] for e in E if e['type']=='way'}
w=[e for e in E if e['type']=='relation' and e['id']==2860201][0]
def rings(role):
  seg=[list(W[m['ref']]) for m in w['members'] if m.get('role')==role and m['type']=='way'];out=[]
  while seg:
    c=seg.pop(0);ok=True
    while c[0]!=c[-1] and ok:
      ok=False
      for i,s in enumerate(seg):
        if s[0]==c[-1]:c+=s[1:]
        elif s[-1]==c[-1]:c+=s[::-1][1:]
        else:continue
        seg.pop(i);ok=True;break
    out.append(c)
  return out
O,I=rings('outer'),rings('inner');json.dump([O,I],open('shar.json','w'));print('сақина',[(len(x),x[0]==x[-1]) for x in O],len(I))
from PIL import Image,ImageDraw
im=Image.new('L',(6000,6000));d=ImageDraw.Draw(im);f=lambda p:((p[0]-67.8)/.8*6000,(41.4-p[1])/.6*6000)
for x in O:d.polygon([f(p) for p in x],fill=1)
for x in I:d.polygon([f(p) for p in x],fill=0)
for n,l in enumerate(L[:4]):
  c=t=0
  for a,b in zip(l[1],l[1][1:]):
    for k in range(5):
      X,Y=f((a[0]+(b[0]-a[0])*k/5,a[1]+(b[1]-a[1])*k/5));t+=1
      if 0<=X<6000 and 0<=Y<6000 and im.getpixel((int(X),int(Y))):c+=1
  print('суда',n,c,'/',t)
s=open('relief10.py').read()
a="      if not any(60<a[0]<78 and 36<a[1]<50 for a in r):continue\n";assert a in s
s=s.replace(a,a+"      if min(q[0] for q in r)<68.15<max(q[0] for q in r) and min(q[1] for q in r)<41.15<max(q[1] for q in r) and max(q[0] for q in r)-min(q[0] for q in r)<3:print('NE алынды',len(r));continue\n")
s=s.replace("m=m.filter(","""for k_,rr_ in enumerate(json.load(open('shar.json'))):
  for r in rr_:d.polygon([tuple(SS*v for v in pr(*a)) for a in r],fill=0 if k_ else 255)
m=m.filter(""",1).replace('relief10.jpg','relief11.jpg')
open('relief11.py','w').write(s)
b=open('build2.py').read()
for x,y in [("legs1.json","legs3.json"),("vo2.txt","vo3.txt"),("түркістан2_","түркістан3_")]:
  assert x in b;b=b.replace(x,y)
b=b.replace("open('roads.py').read()","open('roads.py').read().replace('r1.json','r3.json')");open('build3.py','w').write(b)
v=open('vo2.txt').read()
v=v.replace("Жетісайдан өтіп, Сырдария бойындағы Шардараға жетеміз.","Жетісайдан соң, су қойманы айналып өтіп, трассамен Шардараға жетеміз.")
v=v.replace("бір мың елу километр. Кобальт сексен литрдей бензин жағады, бұл жиырма мың теңгедей ақша.","бір мың сексен бес километр. Кобальт сексен екі литрдей бензин жағады, бұл жиырма мың теңгедей ақша.")
open('vo3.txt','w').write(v)
