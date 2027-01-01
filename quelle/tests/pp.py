from ap import *
from playwright.sync_api import sync_playwright
import datetime as D,json,random,sys
u='file://'+AP+'index.html'
T=D.date.today();d=lambda n:(T+D.timedelta(n)).isoformat()
def data():
    random.seed(4);W=[]
    for i in range(56,0,-1):
        k=d(-i);wd=(T-D.timedelta(i)).weekday()
        if wd in(0,2):W.append(dict(kind='workout',id=f'w{i}',at=1000-i,date=k,type='gym',sport='Krafttraining',title='Bankdrücken',ex=[dict(id='bench',goalReps=5,sets=[dict(kg=80+(56-i)//7*2.5,reps=5)]*4),dict(id='crow',goalReps=10,sets=[dict(kg=50,reps=10)]*3),dict(id='legp',goalReps=10,sets=[dict(kg=120,reps=10)]*3)],km=0,sec=3300,rpe=7,plan='',gps='',gpsBad=False))
        if wd in(1,5,6) and i%5:km=random.choice([8,10,14]);W.append(dict(kind='workout',id=f'r{i}',at=1000-i,date=k,type='run',sport='Laufen',title='Lockerer Lauf',ex=[],km=km,sec=int(km*(300-(56-i)*.6)),rpe=5,plan='',gps='',gpsBad=False))
        if wd==3:W.append(dict(kind='workout',id=f'f{i}',at=1000-i,date=k,type='other',sport='Fußball',title='Fußball',ex=[],km=0,sec=5400,rpe=8,plan='',gps='',gpsBad=False))
    av={str(i):dict(on=i!=4,time='18:00',min=m,fix='Fußball' if i==3 else '',on2=i in(0,2),time2='07:00',min2=60,fix2='') for i,m in enumerate([60,60,45,90,60,60,180])}
    G=[dict(id='a',k='lift',ex='bench',start=90,target=120,date=d(150),prio=1,d0=d(-56)),dict(id='b',k='end',sport='run',km=42.195,start=12600,target=10800,kmw=40,date=d(160),prio=1,d0=d(-56)),dict(id='c',k='own',name='Handstand',unit='s',start=5,cur=18,target=30,n=2,date=d(90),prio=3,h=[[d(-40),5],[d(-10),18]],d0=d(-50)),dict(id='e',k='hab',sport='Yoga',n=1,date=d(200),prio=3),dict(id='f',k='mus',mus='rü',date=d(100),prio=2)]
    S=dict(kind='settings',goals=G,avail=av,availB={},profile=dict(sex='m',age='22',height='182',weight='80',act=1.75),moved={},plan=dict(mode='auto'),follow=[],region=dict(land='Deutschland',bl='Bayern',lk='Schweinfurt'),sports=['Krafttraining','Laufen','Fußball'],pub=True,auto=True,start=d(-56),onb=1,nick='Alex',sp=dict(diet='veg',alg=['nu','gl'],no=[],lim=[],eq=['studio'],lvl=2,arzt=False,roll=False,calm=False,ab=False))
    return dict(S=S,W=W,C=[],FD=[],PP=[])
