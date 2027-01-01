# Ein Nutzer mit viel Verlauf: 3 Jahre Training, 8 Ziele, viele Beiträge
import random,datetime as D
import pp
T=D.date.today();iso=lambda n:(T+D.timedelta(n)).isoformat()
def schwer(jahre=3):
    d=pp.data();random.seed(9);W=[];n=0
    for i in range(365*jahre,0,-1):
        k=iso(-i)
        for j in range(2 if random.random()<.12 else 1):
            if random.random()<.35:continue
            n+=1;u=random.random();b=dict(kind='workout',id=f'h{n}',at=int(D.datetime.fromisoformat(k).timestamp()*1000)+j*36e5,date=k,rpe=random.randint(3,9),plan='',gps='',gpsBad=False)
            f=1+(365*jahre-i)/(365*jahre)*.5
            if u<.45:
                exs=random.sample(['bench','squat','crow','legp','dead','press','curl','dips','pull','latp','row','rdl'],5)
                W.append(dict(b,type='gym',sport='Krafttraining',title=random.choice(['Push','Pull','Beine','Ganzkörper']),ex=[dict(id=e,goalReps=8,sets=[dict(kg=round(40*f*random.uniform(.6,1.6)/2.5)*2.5,reps=random.randint(4,12)) for _ in range(4)]) for e in exs],km=0,sec=random.randint(2400,5400)))
            elif u<.75:km=random.choice([5,8,10,12,16,21.1]);W.append(dict(b,type='run',sport='Laufen',title='Lauf',ex=[],km=km,sec=int(km*(360-60*(1-i/(365*jahre))))))
            elif u<.87:W.append(dict(b,type='bike',sport='Radfahren',title='Rad',ex=[],km=random.choice([30,50,80]),sec=random.randint(3600,9000)))
            else:W.append(dict(b,type='other',sport=random.choice(['Fußball','Schwimmen','Yoga','Klettern']),title='Sport',ex=[],km=0,sec=random.randint(2700,6000)))
    d['W']=W
    d['S']['goals']+= [dict(id='g6',k='lift',ex='squat',start=100,target=150,date=iso(200),prio=2,d0=iso(-90)),dict(id='g7',k='end',sport='bike',km=90,start=12000,target=10800,date=iso(190),prio=2,d0=iso(-60)),dict(id='g8',k='bw',start=80,target=84,date=iso(120),prio=3,d0=iso(-60))]
    d['S']['form']={iso(-i):dict(p=random.randint(45,95),sl=random.choice([6,7,7.5,8]),q=3,en=3,mk=2,st=2) for i in range(1,60)}
    return d
if __name__=='__main__':
    x=schwer();import json;print(len(x['W']),len(json.dumps(x)))
