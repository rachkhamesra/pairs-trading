# separate recount from prices: the live rule in 2023, on the 99 pairs of 2 January 2027
import json,os,numpy as np,pandas as pd
os.chdir(os.path.dirname(os.path.abspath(__file__)))
D=json.load(open('data_2023.json')); d=D['dates']; N=len(d); L=[q for q in json.load(open('pairs_99.json')) if 'watch' not in q and q['a'] in D['stocks'] and q['b'] in D['stocks']]
C={s:np.array([np.nan if v is None else v for v in x['c']],float) for s,x in D['stocks'].items()}; F={s:np.array(x['fo'],bool) for s,x in D['stocks'].items()}
RES={s:[next(i for i,y in enumerate(d) if y>=r) for r in x['res'] if r<=d[-1]] for s,x in D['stocks'].items()}
def ema(r,n):
    o=np.full(N,np.nan); ix=[i for i in range(N) if r[i]==r[i]]
    if len(ix)<n: return o
    e=np.mean([r[i] for i in ix[:n]]); o[ix[n-1]]=e
    for i in ix[n:]: e=r[i]*2/(n+1)+e*(1-2/(n+1)); o[i]=e
    return o
P={}
for q in L:
    a,b=q['a'],q['b']; r=pd.Series(C[a]/C[b]); w=r.rolling(20); m=w.mean().values; sd=w.std(ddof=0).values; r=r.values; P[a+'/'+b]=(C[a],C[b],F[a]&F[b],r,m,sd,(r-m)/sd,ema(r,50),ema(r,100),RES[a]+RES[b])
EN,MX=1.95,2.5
def count(only,far,stop,trail=0):
    """only, far: functions of (with the 50 EMA, 50 v 100 agrees); stop: same, gives SDs"""
    O=[]
    for k,(A,B,ok,r,m,sd,z,e5,e1,res) in P.items():
        t=20
        while t<N-1:
            if not(EN<=abs(z[t])<MX and abs(z[t-1])<EN) or any(abs(v-t-1)<=5 for v in res): t+=1; continue
            s=np.sign(z[t]); g=(bool(s*(r[t]-e5[t])<0),bool(s*(e5[t]-e1[t])<0))
            if not only(*g): t+=1; continue
            i,K,tg=t+1,stop(*g),-EN if far(*g) else 0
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
w=count(yes,e,four,1); w=w[w.y=='2023']; show('1.95 band 2023',w)
SEC={q['a']+'/'+q['b']:q['sector'] for q in L}; print(w.groupby(w.k.map(SEC)).p.agg(['size','mean']).round(3))
EN,MX=2.95,4; w=count(yes,e,lambda a,b:4,1); show('2.95 band 2023',w[w.y=='2023'])
