# Кенесары көтерілісі 1837–1847: оқиғалар мен көтеріліс аймағы. python3 gen.py <geo папкасы (data.bin, data.json)>
# Дерек: Бекмаханов, Қасымбаев, Әбдіров еңбектеріне сүйенген шолулар (cyclowiki «Мятеж Кенесары Касымова», iie.kz, e-history.kz, ru.wikipedia «Май-Тобинское сражение», elimai.kz). Аймақ тек өседі, кішіреймейді.
import json,os,sys,math,numpy as np
from shapely.geometry import LineString,Point,Polygon,box
from shapely.ops import unary_union
from scipy.ndimage import gaussian_filter1d as gf
O=os.path.dirname(os.path.abspath(__file__));G=sys.argv[1];g=json.load(open(O+'/../жоңғар_соғысы/geo.json'));S=g['S']
mx=lambda l:(l+180)/360*S-g['X0']
my=lambda a:(1-math.log(math.tan(math.radians(a))+1/math.cos(math.radians(a)))/math.pi)/2*S-g['Y0']
M=lambda y,m:(y-1837)*12+m-1   # 1837 қаңтардан бергі ай
C=[67.3,48.5]
# k/e — дереккөзде бар әскер саны (жоқ болса жазылмайды, картада сан көрінбейді); fk/fe — тулардың жиілігі ғана; dd — нақты күні
E=[
dict(m=M(1837,12),hm=1,d=3.5,t="Керуенге шабуыл",s="Күзеттегі 55 казактың 27-сі қаза тапты",fk=1000,e=55,p=[70.2,46.1,"Ташкент жолы"],c=[69.5,48.3,20],r=[[68.3,49,1.1],[72.2,48.5,1.2]],a=-.1,w='hit'),
dict(m=M(1838,5),dd="26",d=3.3,t="Ақмоланы қоршады",s="5 000 сарбаз бекіністі қоршауға алды",k=5000,fe=900,p=[71.45,51.17,"Ақмола"],up=1,c=[70.2,50.2,17],r=[[71.1,50.3,1.2]],a=.1,w='hit'),
dict(m=M(1838,8),dd="7",d=3.5,t="Ақмола бекінісі өртенді",s="Басығара батыр осы шайқаста қаза тапты",k=5000,fe=900,p=[71.45,51.17,"Ақмола"],up=1,c=[70.2,50.2,16],r=[[71.4,50.9,1.35],[69.5,50.3,1.5]],a=.1,w='win'),
dict(m=M(1838,10),d=3.0,t="Торғай даласына көшті",s="Жоламан батырдың жасағы қосылды",fk=5000,fe=1000,c=[65.5,49.8,20],r=[[65,50.2,1.6],[63.9,49.7,1.7]],a=-.5,f=[63.2,51.8],w='win'),
dict(m=M(1840,5),d=2.9,t="Әкесі Қасым төре қаза тапты",s="Оны Қоқан билеушілері өлтірді",fk=5000,fe=3000,n='qo',c=[67,46.5,19],r=[[64.6,48.6,1.9]],a=.1,f=[67.5,46],w='sad'),
dict(id='q1',m=M(1841,8),hm=1,d=4.6,t="Қоқанға қарсы жорық",s="Созақ, Жаңақорған, Жөлек, Ақмешіт алынды",fk=6000,e=5000,n='qo',c=[67,45.6,16],r=[[68.4,44.3,.9],[67.3,44,.8],[66.5,44.3,.8],[65.6,44.9,.9],[65.2,46,1.7]],a=.1,f=[66.9,43.8],b=1,w='hit'),
dict(id='khan',m=M(1841,9),hm=1,d=3.8,t="Кенесары хан сайланды",s="Үш жүздің өкілдері оны хан көтерді",fk=8000,fe=3000,c=[67,48.3,23],r=[[63.7,49.5,2.1]],a=-.5,f=[62.2,51.3],j=1,w='win'),
dict(m=M(1843,7),dd="10",d=3.3,t="Лебедев жасағы аттанды",s="Ырғызға дейін барып, нәтижесіз қайтты",k=1500,e=1900,c=[62.5,49.8,19],r=[[62.2,49,1.9]],a=-.75,f=[59.5,50.9],j=1,w='sad'),
dict(m=M(1843,8),d=3.5,t="Бизянов 5 000 әскермен шықты",s="Ауыр ұрыстан кейін Орскіге шегінді",k=3500,e=5000,p=[61.9,50.2,"Ұлқаяқ"],up=1,c=[63,49.4,19],r=[[61.2,48.3,1.7],[64.8,47.6,1.8]],a=-.6,j=1,w='win'),
dict(m=M(1844,2),dd="27",d=3.4,t="Күнімжан ханым тұтқындалды",s="Рыбин жасағы Кенесары ауылын шапты",k=500,e=215,p=[67.8,47.9,"Қаракеңгір"],c=[67.5,49.3,19],r=[[66,47.4,1.8]],a=.15,f=[69,52],nb=1,j=1,w='sad'),
dict(m=M(1844,7),dd="20–21",d=3.5,t="Жантөрин жасағы талқандалды",s="Түнгі шабуылда үш сұлтан қаза тапты",k=2000,fe=2000,p=[61.9,51,"Ұлқаяқ"],up=1,c=[63.5,50.5,18],r=[[62.2,51.5,1.3]],a=-.45,j=1,w='win'),
dict(m=M(1844,8),dd="14",d=3.5,t="Екатерининск станицасын шапты",s="Станица маңы өртеніп, 40 адам тұтқындалды",k=2000,fe=2000,p=[61.2,53,"Екатерининск"],c=[63,51.3,19],r=[[61.3,52.4,1],[58.9,49.3,1.1],[61.3,48,1.8]],a=-.55,j=1,w='hit'),
dict(id='bek',m=M(1845,6),d=3.1,t="Бекіністер қысып барады",s="Ресей Ырғыз бен Торғайға бекініс салды",fk=8000,fe=8000,c=[63.5,49.8,21],r=[[66.5,46.9,1.9]],a=-.75,f=[59.5,50.5],j=1,w='sad'),
dict(id='q2',m=M(1845,10),d=3.6,t="Қоқанға екінші жорық",s="Созақ, Жөлек, Жаңақорған қайта алынды",fk=8000,fe=5000,n='qo',c=[67,45.6,16],r=[[67.2,44.6,1.2]],a=.1,f=[66.9,43.8],b=1,j=1,w='hit'),
dict(m=M(1846,2),d=3.5,t="Қамал түбегінде қоршалды",s="Қоршаудан шығып, Іленің сол жағына өтті",fk=8000,fe=5000,p=[74.3,46,"Қамал түбегі"],c=[72.5,46.8,19],r=[[74.3,45.9,1.3],[76,44.6,1.2]],a=-.75,f=[76,47.2],j=1,w='hit'),
dict(m=M(1846,12),hm=1,d=3.1,t="Ұлы жүз рулары қосылды",s="Орыс есебінде: 20 мыңға дейін үй",fk=10000,fe=12000,n='kg',c=[74,45.2,18],r=[[77,43.9,1.1],[76,43.4,1.1]],a=-.3,f=[76.6,43],j=1,w='win'),
dict(m=M(1847,4),dd="17–25",d=4.6,t="Соңғы шайқас – Майтөбе",s="Әскерінің көбі ұрыс алдында кетіп қалды",k=10000,e=40000,n='kg',p=[75.3,42.8,"Майтөбе"],c=[74.3,44.6,16],r=[[75.3,43,.8]],a=-.3,j=1,w='sad'),
dict(m=M(1847,4)+.9,d=3.6,t="Қазақтың соңғы ханы",s="Ел азаттығы жолында қаза тапты",fk=0,fe=0,n='kg',c=[67,48.3,44],r=[],a=-.3,f=[75.2,42.75],j=1,w='sad')]
for e in E:
    for q,f in(('k','fk'),('e','fe')):
        e[q+'v']=int(q in e);v=e.get(q,e.get(f));e[f]=v;e[q]=v
acc=Point(mx(C[0]),my(C[1])).buffer(95);prev=None;cx,cy=mx(C[0]),my(C[1]);N=120;deg=S/360/math.cos(math.radians(48))
def radii(a):
    r=[]
    for i in range(N):
        th=2*math.pi*i/N;I=LineString([(cx,cy),(cx+6000*math.cos(th),cy+6000*math.sin(th))]).intersection(a)
        r.append(0 if I.is_empty else max(math.hypot(x-cx,y-cy) for h in getattr(I,'geoms',[I]) for x,y in h.coords))
    return gf(np.array(r),1.6,mode='wrap')
R0=radii(acc);last=R0
for e in E:
    gs=[acc]
    for x,y,w in e.pop('r'):
        q=(mx(x),my(y),w*deg)
        if prev:
            for k in np.linspace(0,1,14):gs.append(Point(prev[0]+(q[0]-prev[0])*k,prev[1]+(q[1]-prev[1])*k).buffer(prev[2]+(q[2]-prev[2])*k))
        gs.append(Point(q[0],q[1]).buffer(q[2]));prev=q
    acc=unary_union(gs);last=np.maximum(last,radii(acc));e['R']=[round(float(v),1) for v in last]
    f=e.get('f') or e['p'];e['th']=round(math.atan2(my(f[1])-cy,mx(f[0])-cx),3);e.setdefault('n','ru');e.setdefault('j',0);e['sz']=1;e['y']=0
    if 'p' in e and 'nb' not in e:e['b']=1
for e in E:e.pop('sz');e.pop('y')
# жерлер
d=json.load(open(G+'/data.json'));F=np.fromfile(G+'/data.bin',np.float16).reshape(-1,d['H'],d['W']).astype(np.float32)
i=[k for k,a in enumerate(d['layers']) if a==['R',1849]][0];q=(d['L1']-d['L0'])/d['W'];bx=[]
for r in range(d['H']):
    v=np.flatnonzero(np.diff(np.r_[0,(F[i][r]>0).astype(int),0]));bx+=[box(d['L0']+a*q,d['A1']-(r+1)*q,d['L0']+c*q,d['A1']-r*q) for a,c in zip(v[::2],v[1::2])]
Ru=unary_union(bx).buffer(.1).buffer(-.1);K=unary_union([Polygon(p) for p in g['K']])
south=Polygon([(57,38),(61.3,45.6),(65.5,45.5),(68.5,45),(71.5,44.7),(70.7,43.8),(71.2,42.8),(70.4,41.9),(70.4,38)]).intersection(K)
uly=Polygon([(70.4,38),(70.4,41.9),(71.2,42.8),(70.7,43.8),(71.5,44.7),(71.5,45),(74.5,46.3),(78,46.7),(81,46.9),(90,46.9),(90,38)]).intersection(K)
Ru=unary_union([Ru,K]).buffer(.4).buffer(-.4).difference(south.buffer(.02)).difference(uly.buffer(.02)).simplify(.04)
rg=lambda a:[[[round(x,2),round(y,2)] for x,y in p.exterior.coords] for p in getattr(a,'geoms',[a]) if p.geom_type=='Polygon' and p.area>.5]
json.dump(dict(hook=2.6,end=5.0,C=C,R0=[round(float(v),1) for v in R0],ru=[[[x,74 if y>63.7 else y] for x,y in r] for r in rg(Ru)],qo=rg(south.simplify(.04)),uly=rg(uly.simplify(.04)),kzb=d['kzb'],ev=[{**e,'mus':e['w']} for e in E]),open(O+'/оқиға.json','w'),ensure_ascii=False)
json.dump(dict(hook=2.6,end=5.0,ev=[dict(d=e['d'],m=e['w']) for e in E]),open(O+'/ырғақ.json','w'))
print(7.6+sum(e['d'] for e in E),len(rg(Ru)))
