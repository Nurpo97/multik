
from PIL import Image as I_,ImageDraw as D_
mk_=I_.new('L',(3584,4864));d_=D_.Draw(mk_)
for nm,rs in fe:
  if nm in('Zhambyl','Almaty','AlmatyCity'):
    for h in rs:d_.polygon([tuple(c) for c in h],fill=255)
ms=np.asarray(mk_);ins=lambda p:0<=p[0]<3583 and 0<=p[1]<4863 and ms[int(p[1]),int(p[0])]>0
nr=lambda r:r.replace('H','Н').replace('B','В').replace('K','К').replace('X','Х').replace('A','А').replace('КZ','KZ')
HW=('А-2','А-3','М-36','ҮАААЖ')
def nat(r,x,y):
  r=nr(r)
  la,lo=pr(69.66,42.35)
  if r.endswith('Z08'):return 'А-3'
  if r=='KZ02-01':return 'ҮАААЖ'
  if r.endswith('Z01'):return 'М-36'
  if r.endswith('Z06'):return 'А-2'
  return {'KZ13-03':'А-2','KZ13-01':'А-15','KZ17-01':'Р-32','KАZ01':'М-36'}.get(r,r)
roads=[[],[],[]];ref={}
for e in json.load(open('ov.json'))['elements']:
  if 'ЭМ' in e['tags']['ref'] or 'M-0' in e['tags']['ref'] or 'М-0' in e['tags']['ref']:continue
  g=[pr(q['lon'],q['lat']) for q in e['geometry']];k={'motorway':0,'trunk':0,'primary':1,'secondary':2}[e['tags']['highway']]
  cur=[]
  for p in g+[None]:
    if p and ins(p):cur.append(p);continue
    if len(cur)>1:
      n_=nat(e['tags']['ref'],*cur[0]);kk=0 if n_ in('А-2','А-3','М-36','ҮАААЖ') else 1 if n_ in HW or n_.startswith('KZ') else k or 1
      q=[[round(v,1) for v in c] for c in simp(cur,.5)];roads[kk].append(q);ref.setdefault(n_,[]).extend(cur)
    cur=[]
sp=[(pr(s['lon'],s['lat'])) for s in P];sh=[]
far=lambda p,L_,d:all(math.hypot(p[0]-q[0],p[1]-q[1])>d for q in L_)
for n_ in sorted(ref,key=lambda n:(n not in HW,-len(ref[n]))):
  N_=n_ in HW;own=[];cand=ref[n_]
  if not N_ and (max(c[0] for c in cand)-min(c[0] for c in cand)+max(c[1] for c in cand)-min(c[1] for c in cand))<110:continue
  cx=sorted(cand,key=lambda c:math.hypot(c[0]-np.mean([a[0] for a in cand]),c[1]-np.mean([a[1] for a in cand])))
  if n_=='KZ05-04':continue
  for p in cx:
    if far(p,sp,75) and far(p,[q[:2] for q in sh],95) and far(p,own,300 if N_ else 1e9):sh.append([round(p[0]),round(p[1]),n_,int(N_)]);own.append(p)
print('белгі',len(sh),[q[2] for q in sh])
NM={'А-3':'Алматы – Өскемен','ҮАААЖ':'Үлкен Алматы айналма жолы','А-2':'Алматы – Ташкент','М-32':'Самара – Шымкент','А-15':'Жетісай – Сарыағаш','Р-32':'республикалық жол','KZ08-04':'Меркі – Бурылбайтал'}
sg=[]
for l in json.load(open('r.json'))['routes'][0]['legs']:
  q=[];a=0
  for s_ in l['steps']:
    c=s_['geometry']['coordinates'][0];r_=nat(s_['ref'],*pr(*c)) if s_.get('ref') else ''
    nm_='Алматы – Қорғас' if r_=='А-2' and c[0]>76.9 else NM.get(r_)
    if s_['distance']>2500 and r_ not in('КХSN-13',) and 'TL' not in r_:
      if not q or q[-1][1]!=r_:q.append([round(a/l['distance'],3),r_,(nm_ or ('республикалық жол' if r_.startswith('KZ') else 'облыстық жол' if r_ else 'қала маңындағы жол'))])
    a+=s_['distance']
  if q:q[0][0]=0
  sg.append(q)
print(sg)
