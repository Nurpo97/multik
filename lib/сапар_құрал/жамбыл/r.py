import json,urllib.request,itertools
S=json.load(open('../w/stops.json'));Q=[s for s in S if s['n']=='Шаян']+[s for s in S if s['reg']=='Жамбыл облысы'];n=len(Q)
def get(u):return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'map-video-script'}),timeout=60))
B='https://router.project-osrm.org/';c=lambda o:';'.join(f"{Q[i]['lon']},{Q[i]['lat']}" for i in o)
t=get(B+'table/v1/driving/'+c(range(n))+'?annotations=distance,duration')
def best(M):
  D={(1,0):(0,[0])}
  for _ in range(n-1):
    E={}
    for (m,l),(d,p) in D.items():
      for j in range(1,n):
        if not m>>j&1:
          k=(m|1<<j,j);v=d+M[l][j]
          if k not in E or E[k][0]>v:E[k]=(v,p+[j])
    D=E
  return sorted(D.values())
for a in('distances','durations'):
  for d,p in best(t[a])[:3]:print(a,round(d/1000,1) if a[1]=='i' else round(d/3600,2),round(sum(t['distances'][x][y] for x,y in zip(p,p[1:]))/1000),[Q[i]['n'] for i in p])
p=best(t['distances'])[0][1]
r=get(B+'route/v1/driving/'+c(p)+'?overview=false&geometries=geojson&steps=true');json.dump(r,open('r.json','w'));json.dump([Q[i] for i in p],open('P.json','w'))
from PIL import Image,ImageDraw
im=Image.new('L',(8000,6000));d=ImageDraw.Draw(im);f=lambda a:((a[0]-68)*1000,(46-a[1])*1500)
for q in json.load(open('../geo/adm1.json'))['features']:
  g=q['geometry']
  for pp in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]):d.polygon([f(a) for a in pp[0]],fill=1)
for i,l in enumerate(r['routes'][0]['legs']):
  out=[];refs=[]
  for s in l['steps']:
    for a in s['geometry']['coordinates']:
      x,y=f(a)
      if not im.getpixel((int(x),int(y))):out.append(a)
    if s['distance']>3000:refs.append((s.get('ref'),round(s['distance']/1000)))
  print(Q[p[i]]['n'],'→',Q[p[i+1]]['n'],round(l['distance']/1000),'км',round(l['duration']/60),'мин сыртта',len(out),out[:1],refs)
