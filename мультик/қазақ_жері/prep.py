# Ашық деректерден карта жинау: Cliopatria (Seshat, CC BY) + Natural Earth.
# python3 prep.py <геодеректер папкасы>  ->  data.json
import json,sys,math,os
from shapely.geometry import shape,box,mapping,Polygon,MultiPolygon,LineString,MultiLineString
from shapely.ops import polylabel,unary_union
G=sys.argv[1];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'data.json')
LO0,LO1,LA0,LA1=44,90,36,57;CS=math.cos(math.radians(47));K=1080/((LO1-LO0)*CS);MH=(LA1-LA0)*K
V=box(LO0-6,LA0-5,LO1+6,LA1+5);VIS=box(LO0,LA0,LO1,LA1)
px=lambda lon,lat:[round((lon-LO0)*CS*K,1),round((LA1-lat)*K,1)]
def polys(g):
    g=g.simplify(0.035,preserve_topology=True)
    if g.is_empty:return []
    gs=[g] if isinstance(g,Polygon) else [x for x in getattr(g,'geoms',[]) if isinstance(x,Polygon)]
    out=[]
    for p in gs:
        if p.area<0.02:continue
        out.append([[px(*c) for c in r.coords] for r in [p.exterior,*p.interiors]])
    return out
def lines(g):
    gs=[g] if isinstance(g,LineString) else list(getattr(g,'geoms',[]))
    return [[px(*c) for c in l.simplify(0.03).coords] for l in gs if isinstance(l,LineString)]
L=lambda f:json.load(open(os.path.join(G,f)))
ne=L('ne_50m_admin_0_countries.json')
KZ=[shape(f['geometry']) for f in ne['features'] if f['properties']['ADM0_A3']=='KAZ'][0];KA=KZ.area
land=unary_union([shape(f['geometry']).buffer(0).intersection(V) for f in L('ne_50m_land.json')['features'] if shape(f['geometry']).intersects(V)])
lakes=unary_union([shape(f['geometry']).buffer(0).intersection(V) for f in L('ne_50m_lakes.json')['features'] if shape(f['geometry']).intersects(V)])
hist=[shape(f['geometry']).buffer(0).intersection(V) for f in L('ne_50m_lakes_historic.json')['features'] if shape(f['geometry']).intersects(V)]
riv=[shape(f['geometry']).intersection(V) for f in L('ne_50m_rivers_lake_centerlines.json')['features'] if shape(f['geometry']).intersects(V) and (f['properties'].get('scalerank') or 9)<=6]
# Ескі Арал теңізі (1960 жылға дейінгі көлемі): lakes_historic ішінде болса
hist=unary_union(hist) if hist else None
cl=L('cliopatria.geojson')
rows=[];keep={}
for f in cl['features']:
    p=f['properties']
    if p['Type']!='POLITY' or p['ToYear']<-700:continue
    g=shape(f['geometry'])
    if not g.intersects(V):continue
    g=g.buffer(0);gv=g.intersection(V)
    if gv.area<0.3:continue
    sh=g.intersection(KZ).area/KA
    vis=g.intersection(VIS)
    lab=None
    if vis.area>1.5:
        big=max(vis.geoms,key=lambda x:x.area) if hasattr(vis,'geoms') else vis
        if isinstance(big,Polygon):
            q=polylabel(big,0.1);lab=px(q.x,q.y)+[round(vis.area,1)]
    rows.append({'n':p['Name'],'a':p['FromYear'],'b':p['ToYear'],'kz':round(sh,3),'g':polys(gv),'l':lab})
# Қаңлы мемлекеті (б.з.д. III ғ. — б.з. V ғ.): Cliopatria-да жоқ, сондықтан аумағы шамамен
# Сырдарияның орта және төменгі ағысы (Natural Earth өзені бойынша) + Қаратау мен Талас өңірі.
from shapely.geometry import LineString as LS
syr=unary_union([shape(f['geometry']) for f in L('ne_50m_rivers_lake_centerlines.json')['features'] if (f['properties'].get('name') or '')=='Syr Darya']).intersection(box(61.2,38,71.6,48))
kg=unary_union([syr.buffer(1.9),LS([(66.5,43.6),(69.5,43.4),(72.3,42.7)]).buffer(1.0)])
kg=kg.buffer(0.5).buffer(-0.5).intersection(land).difference(lakes)
wus=unary_union([shape(f['geometry']).buffer(0) for f in cl['features'] if f['properties']['Name']=='Wusun'])
kg=kg.difference(wus).buffer(0)
big=max(kg.geoms,key=lambda x:x.area) if hasattr(kg,'geoms') else kg;q=polylabel(big,0.1)
rows.append({'n':'Kangju','a':-200,'b':450,'kz':round(kg.intersection(KZ).area/KA,3),'g':polys(kg),'l':px(q.x,q.y)+[round(kg.area,1)]})
print('Kangju kz',rows[-1]['kz'])
# Деректе жоқ не тым кішкене мемлекеттер (аумағы шамамен, тарихи өңірлер бойынша)
def add_poly(n,a,b,g):
    g=g.intersection(land).difference(lakes).buffer(0)
    big=max(g.geoms,key=lambda x:x.area) if hasattr(g,'geoms') else g;q=polylabel(big,0.1)
    rows.append({'n':n,'a':a,'b':b,'kz':round(g.intersection(KZ).area/KA,3),'g':polys(g),'l':px(q.x,q.y)+[round(g.area,1)]})
    print(n,rows[-1]['kz'])
U=lambda nm:unary_union([shape(f['geometry']).buffer(0) for f in cl['features'] if f['properties']['Name']==nm and f['properties']['ToYear']>=-700])
saka=unary_union([LS([(59.5,45.6),(62,45.6),(66,44.1),(68.5,42.6)]),LS([(66,44.1),(70,46.6),(74,48.4),(78,49.3),(82,49.4),(85.5,48.6)]),LS([(69.5,42.9),(75,43.3),(79,44.6),(81,45.9)])]).buffer(1.9)
saka=unary_union([Polygon(g.exterior) for g in (saka.geoms if hasattr(saka,'geoms') else [saka])])
saka=saka.difference(U('Scythia')).difference(U('Achaemenid Empire').buffer(0.1))
add_poly('Saka',-700,-201,saka)
add_poly('Karluk',766,940,LS([(71.3,42.9),(73.5,42.8),(75.2,42.8),(77,43.4),(78.5,44.5),(80.5,45.6)]).buffer(1.3))
tg=[shape(f['geometry']).buffer(0) for f in cl['features'] if f['properties']['Name']=='Türgesh' and f['properties']['FromYear']==724][0]
add_poly('Türgesh',704,765,unary_union([tg,LS([(68.5,42.4),(71.3,42.9),(75.2,42.8),(77.5,43.6),(79.5,44.6)]).buffer(1.4)]))
add_poly('KenesaryU',1837,1847,LS([(62.5,50.0),(65,49.2),(67,48.6),(69.5,46.8),(72.5,45.0),(75,43.8)]).buffer(1.9).intersection(KZ))
add_poly('Naiman',1100,1204,LS([(80.5,48.0),(84,48.8),(87.5,48.5),(90,47.5)]).buffer(1.6))
rows[:]=[r for r in rows if not (r['n']=='Türgesh' and r['a']<704)] ; rows[:]=[r for r in rows if not (r['n']=='Türgesh' and r['a'] in (705,724))]
# Үш жүз (шамамен): Қазақ хандығының 1700 жылғы аумағын тарихи өңірлер бойынша бөлу
kh=[shape(f['geometry']).buffer(0) for f in cl['features'] if f['properties']['Name']=='Kazakh Khanate' and f['properties']['FromYear']<=1700<=f['properties']['ToYear']][0]
kh=kh.union(KZ).buffer(0)  # қазақ жері: хандық аумағы + қазіргі шекара
uly=Polygon([(65.6,36),(65.6,42.4),(67.3,43.6),(69.6,44.4),(72,45.1),(74.5,46.3),(78,46.7),(80.5,46.9),(92,46.9),(92,36)])
kishi=Polygon([(40,36),(40,60),(61.2,60),(61.2,47.5),(62.4,46.2),(63.4,44.8),(64.5,43.4),(64.5,36)])
Z={}
Z['Uly']=kh.intersection(uly);Z['Kishi']=kh.intersection(kishi);Z['Orta']=kh.difference(uly).difference(kishi)
Z['UlyJ']=Z['Uly'].intersection(box(74.2,30,95,60))  # Жетісу
ZJ={}
for k,g in Z.items():
    g=g.buffer(0);big=max(g.geoms,key=lambda x:x.area) if hasattr(g,'geoms') else g;q=polylabel(big,0.1)
    ZJ[k]={'g':polys(g),'l':px(q.x,q.y)+[round(g.area,1)],'kz':round(g.intersection(KZ).area/KA,3)}
g=unary_union(list(Z.values())).buffer(0);big=max(g.geoms,key=lambda x:x.area) if hasattr(g,'geoms') else g;q=polylabel(big,0.1)
ZJ['All']={'g':polys(g),'l':px(q.x,q.y)+[round(g.area,1)],'kz':round(g.intersection(KZ).area/KA,3)}
print({k:v['kz'] for k,v in ZJ.items()})
json.dump({'W':1080,'H':round(MH,1),'K':K,'view':[LO0,LO1,LA0,LA1],'land':polys(land),'lakes':polys(lakes),'hist':polys(hist) if hist else [],
 'riv':[l for r in riv for l in lines(r)],'kzb':polys(KZ),'zhuz':ZJ,'rows':rows},open(OUT,'w'),ensure_ascii=False,separators=(',',':'))
print(len(rows),'rows',os.path.getsize(OUT)//1024,'KB','map h',MH)
