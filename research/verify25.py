# separate recount from prices: the 2.95 band with a stop at 4, next to the 1.95 band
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
show('1.95 band',count(yes,e,four,1)); show('1.95 band, stop 3',count(yes,e,lambda a,b:4 if a else 3,1)); show('1.95 band, stop 4',count(yes,e,lambda a,b:4,1))
EN,MX=2.95,4; w=count(yes,e,lambda a,b:4,1); show('2.95 band',w); print(w.groupby('y').p.agg(['size','mean']).round(3))
