import os,urllib.request
from concurrent.futures import ThreadPoolExecutor as E
def g(a):
  p=f'../dem10/{a[0]}_{a[1]}.png'
  if os.path.exists(p) and os.path.getsize(p)>100:return 0
  for _ in range(4):
    try:b=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/10/{a[0]}/{a[1]}.png',timeout=20).read();open(p,'wb').write(b);return 1
    except Exception as e:x=e
  print(a,x);return 0
with E(20) as e:print('тайл',sum(e.map(g,[(x,y) for x in range(716,744) for y in range(356,394)])))
