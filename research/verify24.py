# separate recount from prices: top 10 and 20 by score in each year, and how often a good or bad year repeats
import json,os,numpy as np,pandas as pd
os.chdir(os.path.dirname(os.path.abspath(__file__)))
h=open('data_2026-12-30.html',encoding='utf-8').read()
def part(i): a=h.index('>',h.index(f'<script id="{i}"'))+1; return json.loads(h[a:h.index('</script>',a)])
D,X=part('data'),part('sector-data'); d=D['dates']; N=len(d); L=[q for q in json.load(open('../config/pairs.json')) if 'watch' not in q]; C,F={},{}
for s in {x for q in L for x in (q['a'],q['b'])}: q=json.loads(D['stocks'][s]['a']); C[s]=np.array(q['c'],float); F[s]=pd.Series(q['oi'],dtype=float).notna().values
RES={k:list(x) for k,x in X['res'].items()}; RES['MCX']=[next(i for i,y in enumerate(d) if y>=x) for x in json.load(open('../config/results_extra.json'))['MCX']]
def ema(r,n):
    o=np.full(N,np.nan); ix=[i for i in range(N) if r[i]==r[i]]
    if len(ix)<n: return o
    e=np.mean([r[i] for i in ix[:n]]); o[ix[n-1]]=e
    for i in ix[n:]: e=r[i]*2/(n+1)+e*(1-2/(n+1)); o[i]=e
    return o
P={}
for q in L:
    a,b=q['a'],q['b']; r=pd.Series(C[a]/C[b]); w=r.rolling(20); m=w.mean().values; sd=w.std(ddof=0).values; r=r.values; P[a+'/'+b]=(C[a],C[b],F[a]&F[b],r,m,sd,(r-m)/sd,ema(r,50),ema(r,100),RES[a]+RES[b])
def count(only,far,stop,trail=0):
    """only, far: functions of (with the 50 EMA, 50 v 100 agrees); stop: same, gives SDs"""
    O=[]
    for k,(A,B,ok,r,m,sd,z,e5,e1,res) in P.items():
        t=20
        while t<N-1:
            if not(1.95<=abs(z[t])<2.5 and abs(z[t-1])<1.95) or any(abs(v-t-1)<=5 for v in res): t+=1; continue
            s=np.sign(z[t]); g=(bool(s*(r[t]-e5[t])<0),bool(s*(e5[t]-e1[t])<0))
            if not only(*g): t+=1; continue
            i,K,tg=t+1,stop(*g),-1.95 if far(*g) else 0
            if ok[i] and s*z[i]>=K: t=i+1; continue
            lv=m[i]+s*K*sd[i]; e=None; past=None
            for j in range(i,N):
                if not ok[j]: e=j; break
                if past is None and s*z[j]<=0: past=j
                seen=r[past:j+1] if past is not None else None
                back=past is not None and trail and far(*g) and s*r[j]-(s*seen).min()>=trail*sd[past]
                if s*z[j]<=tg or s*r[j]>=s*lv or back: e=j; break
            x=N-1 if e is None else e-1 if not ok[e] else min(e+1,N-1)
            if e is not None and ok[e] and not ok[x]: x=e
            if ok[t] and ok[i]: O.append((k,t,N if e is None else x-1 if ok[e] and x>e else x,e is None,-s*((A[x]/A[i]-1)-(B[x]/B[i]-1))*100-.3,d[i-1][:4],d[x],e is not None))
            if e is None: break
            t=e+1
    return pd.DataFrame(O,columns=['k','t','end','open','p','y','xd','done'])
def show(n,T): print(n,len(T),f'won {(T.p>0).mean():.0%}',round(T.p.mean(),3),'worst',round(T.p.min(),1),'over 10:',(T.p<-10).sum())
yes,no=lambda a,b:True,lambda a,b:False
e,four=lambda a,b:a,lambda a,b:4 if a else 3.5
live=count(yes,e,four,1); show('live rule',live)
import math
def pts(t):
    n=len(t); cl=lambda v,m: max(0,min(m,v))
    if n<6: return None
    g=[q for _,q in t.groupby('y') if len(q)>1] or [t]
    return cl((t.p.sum()/(n+10)+.75)/1.5*4,4)+cl(((t.p>0).sum()+5)/(n+10)/.3*3-3.5,3)+2*sum(q.p.mean()>0 for q in g)/len(g)+cl((t.p.min()+10)/5,1)
def scores(cut):
    done=live[live.done&(live.xd<cut)]; o=[(pts(t),k) for k,t in done.groupby('k')]
    return sorted([(s,k) for s,k in o if s is not None],key=lambda x:(-x[0],x[1]))
col=lambda s: (lambda v:'g' if v>=7 else 'am' if v>=4 else 'r')(max(1,math.floor(s+.5)))
def line(n,K,y=None):
    q=live[live.k.isin(K)&((live.y==y) if y else True)]; print(n,len(K),len(q),'%.0f%%'%((q.p>0).mean()*100),round(q.p.mean(),3))
for n in (10,20):
    for cut in ('2099','2025-01-01','2026-01-01'):
        q=live[live.k.isin([k for _,k in scores(cut)[:n]])]; print('top',n,cut,[f"{t.p.sum()/n:.1f}% {(t.p>0).mean():.0%} ({len(t)})" for _,t in q.groupby('y')])
o={'kept':0,'broke':0,'started':0,'bad':0}
for k,t in live.groupby('k'):
    for a,b in (('2024','2025'),('2025','2026')):
        x,y=t[t.y==a].p,t[t.y==b].p
        if len(x)>2 and len(y)>2: o[('kept' if y.mean()>0 else 'broke') if x.mean()>0 else ('started' if y.mean()>0 else 'bad')]+=1
print(o)
