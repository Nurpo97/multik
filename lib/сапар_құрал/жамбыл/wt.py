import json,os,urllib.request,urllib.parse,time
from concurrent.futures import ThreadPoolExecutor as E
def g(b):
  p=f'wz_{b[0]}_{b[1]}.json'
  if os.path.exists(p):return 1
  q=f"[out:json][timeout:20];(way[natural=water](if:length()>5000)({b[0]},{b[1]},{b[0]+.55:.2f},{b[1]+.8:.2f});relation[natural=water]({b[0]},{b[1]},{b[0]+.55:.2f},{b[1]+.8:.2f}););out geom;"
  for k in range(3):
    try:
      r=json.load(urllib.request.urlopen(urllib.request.Request('https://maps.mail.ru/osm/tools/overpass/api/interpreter',urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'map-video-script'}),timeout=28));json.dump(r,open(p,'w'));return 1
    except Exception as e:time.sleep(1+k)
  return 0
B=[(round(42.4+.55*i,2),round(69.3+.8*j,2)) for i in range(4) for j in range(7)]
with E(4) as e:r=list(e.map(g,B));print(sum(r),'/',len(B),[b for b,k in zip(B,r) if not k])
