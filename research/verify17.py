# separate recount from prices: a stop level fixed on the entry day (or the signal day), against the stop on the moving bands
import json,os,numpy as np,pandas as pd
os.chdir(os.path.dirname(os.path.abspath(__file__)))
h=open('data_2026-12-30.html',encoding='utf-8').read()
def part(i): a=h.index('>',h.index(f'<script id="{i}"'))+1; return json.loads(h[a:h.index('</script>',a)])
D,X=part('data'),part('sector-data'); d=D['dates']; N=len(d); L=json.load(open('../config/pairs.json')); C,F={},{}
for s in {x for q in L for x in (q['a'],q['b'])}: q=json.loads(D['stocks'][s]['a']); C[s]=np.array(q['c'],float); F[s]=pd.Series(q['oi'],dtype=float).notna().values
RES={k:list(x) for k,x in X['res'].items()}; RES['MCX']=[next(i for i,y in enumerate(d) if y>=x) for x in json.load(open('../config/results_extra.json'))['MCX']]
def count(mode,k=2.5):
    P=[]
    for q in L:
        a,b=q['a'],q['b']; A,B=C[a],C[b]; ok=F[a]&F[b]; r=pd.Series(A/B); w=r.rolling(20); m=w.mean().values; sd=w.std(ddof=0).values; r=r.values; z=(r-m)/sd; t=20
        while t<N-1:
            if not(1.95<=abs(z[t])<2.5 and abs(z[t-1])<1.95) or any(abs(v-t-1)<=5 for v in RES[a]+RES[b]): t+=1; continue
            s=np.sign(z[t]); i=t+1
            if mode=='entry' and ok[i] and s*z[i]>=k: t=i+1; continue
            j=i if mode=='entry' else t; level=m[j]+s*k*sd[j]
            later=range(i,N); hit=[e for e in later if not ok[e] or s*(r[e]-m[e])<=0 or (s*z[e]>=k if mode=='roll' else s*r[e]>=s*level)]
            e=hit[0] if hit else None
            x=N-1 if e is None else e-1 if not ok[e] else min(e+1,N-1)
            if e is not None and ok[e] and not ok[x]: x=e
            if ok[t] and ok[i]: P.append((d[t][:4],-s*((A[x]/A[i]-1)-(B[x]/B[i]-1))*100-.3))
            if e is None: break
            t=e+1
    T=pd.DataFrame(P,columns=['y','p']); return T
for mode,k in (('roll',2.5),('entry',2.5),('signal',2.5),('entry',3),('entry',3.5),('entry',4)):
    T=count(mode,k); print(mode,k,len(T),round(T.p.mean(),3),f'won {(T.p>0).mean():.0%}','worst',round(T.p.min(),1),'over 10:',(T.p<-10).sum(),T.groupby('y').p.mean().round(2).tolist())
