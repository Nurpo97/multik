# 2-бөлім: музыка + эффект + дауыс -> .tmp/mix2.wav (1-бөлімнің аспаптарымен)
import json,re,numpy as np
src=open('мультик/шыңғысхан_1/build_audio.py').read();b=src.index('# ---- микс');MIX=src[b:];a=src.index('for i,t in enumerate(sh[1:])')
q0=src.index('sec=[(0,');q1=src.index('\n',q0)
SEC="""sec=[(0,'dark'),(sc['s02'],'calm'),(wt('s02','Ал'),'myst'),(sc['s03'],'calm'),(wt('s03','Есукей',1),'epic'),(sc['s04'],'calm'),(wt('s04','Бірақ'),'myst'),(wt('s04','Есукей',1),'sad'),(sc['s05'],'sad'),(sc['s06'],'myst'),(wt('s06','Темүжін',1),'war'),(wt('s06','Ақыры'),'sad'),(sc['s07'],'myst'),(wt('s07','ұрып'),'war'),(wt('s07','Өзенге'),'myst'),(wt('s07','Сосын'),'calm'),(sc['s08'],'calm'),(wt('s08','Бірде'),'war'),(wt('s08','Екеуі'),'epic'),(sc['s09'],'calm'),(wt('s09','Темүжін',1),'epic'),(sc['s10'],'myst'),(wt('s10','Енді'),'war'),(wt('s10','Ал'),'sad'),(wt('s10','Меркіттер'),'war'),(wt('s10','Темүжінді'),'sad'),(sc['s11'],'calm'),(wt('s11','Тоғрыл'),'epic'),(wt('s11','Олар'),'war'),(wt('s12','Темүжін'),'sad'),(wt('s12','Екеуі'),'calm'),(sc['s13'],'calm'),(wt('s13','Бірақ'),'epic'),(wt('s13','Алайда'),'myst'),(wt('s13','Анты'),'dark'),(wt('s13','Тіркелуді'),'epic'),(dur+1,'x')]"""
head=(src[:q0]+SEC+src[q1:a]).replace("D+'timeline.json'","'мультик/шыңғысхан_2/timeline.json'").replace('.tmp/voice.wav','.tmp/voice2.wav').replace("json.load(open('.tmp/shots.json'))","[0]")
# құрал функциялары эффектілер бөлігінде анықталған, exec бәрін ашады
exec(head)
for i,k in enumerate(list(sc)[1:]):add(wh[i%4],sc[k]-.2,fx,.13)
for t in [wt('s01','Алтын'),wt('s04','у'),wt('s06','бұғау'),wt('s10','қолға'),wt('s11','қырық'),wt('s12','қауышады'),wt('s13','Жамұқа')]:add(boom(),t,fx,.22)
def bed(a,b,lo,hi,g,am=.3):
    d=b-a;x=noise(d,lo,hi);t=tt(d)[:len(x)];x=x/np.std(x)*(1-am+am*np.sin(2*np.pi*.23*t+1))*env(len(x),.5,.5);add(x.astype(np.float32),a,fx,g)
def ride(a,b,v,L,o,g,near=1):
    for q in range(near):
        for i in range(int((b-a)*v/L)+2):
            for p in o:
                t=(i-p+q*.37)*L/v
                if 0<=t<b-a:add(hoof(),a+t,fx,g*(.75+.4*rg.random())*np.clip(min(t,b-a-t)/.6,.15,1))
W=(1.35,(0,.5,.75,.25));T=(2.0,(0,.5));G=(3.3,(0,.12,.55,.67))
ride(wt('s03','Екеуі')-1.2,wt('s03','Жолда'),2.6,*T,.08,2);ride(sc['s04'],wt('s04','кезігеді'),2.4,*T,.08);ride(wt('s04','Есукей',1),wt('s04','жетеді'),1.6,*W,.09)
ride(wt('s04','Темүжінді')+.6,wt('s05','Бірақ'),3,*T,.08,2);ride(wt('s05','Тайчиуттар'),wt('s05','Жесір')+2,1.5,*W,.04,6);ride(wt('s06','Тайчиуттар'),wt('s06','кіріп'),7.5,*G,.05,5);ride(wt('s06','түседі')+.5,wt('s06','бұғау')+.8,3,*T,.05,4)
ride(wt('s07','Сосын'),wt('s08','отбасын'),7,*G,.10);ride(wt('s08','ұрылар'),wt('s08','Екеуі'),8,*G,.05,6);ride(wt('s08','Екеуі'),wt('s08','Боорчу',1)+1,5,*T,.05,5)
ride(sc['s09'],wt('s09','Дей-Шешен'),7,*G,.09);ride(wt('s09','Темүжін',1),wt('s09','ханы'),6,*G,.09);ride(wt('s10','Енді')-.5,wt('s10','қолға'),8.4,*G,.06,7);ride(wt('s10','Меркіттер'),wt('s10','Темүжінді')+3,7,*G,.05,6)
ride(wt('s11','Тоғрыл',0)+.4,wt('s11','қосылады'),4,*T,.045,9);ride(wt('s11','Олар'),wt('s12','Темүжін')+1,8,*G,.05,9);ride(wt('s12','Темүжін'),wt('s12','арбадан'),7,*G,.10)
bed(0,dur-.6,120,520,.006);bed(sc['s02'],sc['s03'],400,2600,.009,.4);bed(wt('s07','Өзенге'),wt('s07','Қайта'),400,2600,.018,.4);bed(sc['s05'],sc['s06'],250,900,.022,.5);bed(sc['s13'],dur-.5,250,900,.012,.5)
for a,b in ((sc['s04']+1,wt('s04','Есукей',1)),(sc['s07'],wt('s07','Өзенге')),(wt('s07','Қайта'),wt('s07','Сосын')),(wt('s11','түнде'),wt('s12','Темүжін')+1)):
    for _ in range(int((b-a)*9)):q=tt(.03);add((rg.standard_normal(len(q))*np.exp(-q*220)).astype(np.float32),a+rg.random()*(b-a),fx,.04+.08*rg.random())
add(howl(),wt('s06','тоғыз')+.4,fx,.22);add(howl(),wt('s13','Анты')+.2,fx,.28);add(cry(),wt('s02','Батысында')+.6,fx,.4);add(cry(),wt('s08','Көк')+.4,fx,.35)
x=tt(.9);add((sum(np.sin(2*np.pi*f*x)*np.exp(-x*d) for f,d in ((880,5),(1460,8)))*.06).astype(np.float32),wt('s04','у')+.02,fx,.7)
add(crack(),wt('s07','ұрып')+.15,fx,.09);bed(wt('s07','түсіп')-.1,wt('s07','түсіп')+.9,600,5000,.05,.1)
exec(MIX.replace('.tmp/mix0.wav','.tmp/mix2.wav').replace('fx шың','эффект шыңы'))
