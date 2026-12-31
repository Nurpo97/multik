# өзендер: Natural Earth 10m + OpenStreetMap (Тула). Бөліктер бір тұтас сызыққа тізіледі.
import json,sys,math
d=json.load(open(sys.argv[1]));t=json.load(open(sys.argv[2]));S={}
for f in d['features']:
    g=f['geometry']
    if not g:continue
    for l in ([g['coordinates']] if g['type']=='LineString' else g['coordinates']):
        if any(99<x<122.5 and 44<y<53.6 for x,y in l):S.setdefault(f['properties']['name'].replace('’',''),[]).append([p[:2] for p in l])
S['Tuul']=next(r for r in t if r['osm_type']=='relation')['geojson']['coordinates']
def chain(L):
    L=[list(l) for l in L];c=L.pop(0)
    while L:
        b=min(((math.dist(c[e],l[k]),i,e,k) for i,l in enumerate(L) for e in (0,-1) for k in (0,-1)))
        if b[0]>.12:print('алшақ',b[0],len(L));break
        l=L.pop(b[1])
        if b[2]==-1:c=c+(l if b[3]==0 else l[::-1])
        else:c=(l if b[3]==-1 else l[::-1])+c
    return c
def thin(c,e=.012):
    o=[c[0]]
    for p in c[1:-1]:
        if math.dist(p,o[-1])>e:o.append(p)
    return [[round(x,4),round(y,4)] for x,y in o+[c[-1]]]
R={k:thin(chain(v)) for k,v in S.items() if k in('Onon','Herlen','Tuul','Selenga','Orhon','Argun','Hailar','Shilka','Ingoda','Ideriyn','Angara')}
# бағыты: бастауынан сағасына қарай
for k,start in dict(Onon=(108.9,48.9),Herlen=(109.1,48.7),Tuul=(108.2,48.6),Selenga=(100.7,49.26),Orhon=(101.5,47)).items():
    if math.dist(R[k][0],start)>math.dist(R[k][-1],start):R[k]=R[k][::-1]
G=json.load(open('мультик/шыңғысхан_1/geo.json'));Lk=[[n,[[round(a,4),round(b,4)] for a,b in (p if isinstance(p[0][0],(int,float)) else p[0])]] for n,p in G['l'] if n!='Qinghai Hu']
json.dump({'r':R,'l':Lk},open('мультик/шыңғысхан_2/geo.json','w'))
for k,v in R.items():print(k,len(v),v[0],v[-1])
for k in('Onon','Herlen','Tuul','Selenga'):print(k,[tuple(round(z,2) for z in p) for p in R[k][::max(1,len(R[k])//22)]])
