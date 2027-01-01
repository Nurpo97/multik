# Тұтас Қазақстан сыятын кең карта (сол стиль, z6). python3 кең_карта.py <geo папкасы>
import sys,os,math,urllib.request
from concurrent.futures import ThreadPoolExecutor as T
G=sys.argv[1]+'/w';O=os.path.dirname(os.path.abspath(__file__));A,B,C,D=39,49,15,30
for k in 'bd':os.makedirs(f'{G}/{k}',exist_ok=True)
for n in('lakes','rivers_lake_centerlines'):
    if not os.path.exists(f'{G}/ne_50m_{n}.json'):os.symlink(f'{sys.argv[1]}/ne_50m_{n}.json',f'{G}/ne_50m_{n}.json')
def g(a):
    k,x,y=a;u=f'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/2004-08-01/GoogleMapsCompatible_Level8/6/{y}/{x}.jpeg' if k=='b' else f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/6/{x}/{y}.png'
    f=f'{G}/{k}/{x}_{y}'
    for _ in range(4):
        if os.path.exists(f):return
        try:d=urllib.request.urlopen(u,timeout=20).read();open(f,'wb').write(d)
        except Exception as e:er=e
    if not os.path.exists(f):raise er
with T(16) as p:list(p.map(g,[(k,x,y) for k in 'bd' for x in range(A,B) for y in range(C,D)]))
s=open(O+'/../жоңғар_соғысы/map.py').read().split('# шекаралар')[0]
for a,b in(('Z=7','Z=6'),('TX=range(81,100);TY=range(35,54);X0,Y0=81*256,35*256',f'TX=range({A},{B});TY=range({C},{D});X0,Y0={A}*256,{C}*256'),('(x-81)*256',f'(x-{A})*256'),('(x-80)*256',f'(x-{A-1})*256'),('(y-35)*256',f'(y-{C})*256'),('(y-34)*256',f'(y-{C-1})*256'),(',-70)',',-35)'),("O+'/map.jpg'","O+'/кең.jpg'")):
    assert a in s,a;s=s.replace(a,b)
sys.argv[1]=G;exec(s.replace('O=os.path.dirname(os.path.abspath(__file__));',''))
