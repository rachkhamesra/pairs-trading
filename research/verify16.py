# separate recount from prices: pausing pairs whose ratio keeps making new 60-session highs or lows, and the 70-pair list
import json,os,numpy as np,pandas as pd
os.chdir(os.path.dirname(os.path.abspath(__file__)))
h=open('data_2026-12-30.html',encoding='utf-8').read()
def part(i): a=h.index('>',h.index(f'<script id="{i}"'))+1; return json.loads(h[a:h.index('</script>',a)])
D,X=part('data'),part('sector-data'); d=D['dates']; N=len(d); L72=json.load(open('pairs_72.json')); L70=json.load(open('../config/pairs.json')); L=L72+L70; C,F={},{}
for s in {x for q in L for x in (q['a'],q['b'])}: q=json.loads(D['stocks'][s]['a']); C[s]=np.array(q['c'],float); F[s]=pd.Series(q['oi'],dtype=float).notna().values
RES={k:list(x) for k,x in X['res'].items()}; RES['MCX']=[next(i for i,y in enumerate(d) if y>=x) for x in json.load(open('../config/results_extra.json'))['MCX']]
def ema(r,n):
    o=np.full(N,np.nan); ix=[i for i in range(N) if r[i]==r[i]]
    if len(ix)<n: return o
    e=np.mean([r[i] for i in ix[:n]]); o[ix[n-1]]=e
    for i in ix[n:]: e=r[i]*2/(n+1)+e*(1-2/(n+1)); o[i]=e
    return o
def count(L,rule):
    P=[]
    for q in L:
        a,b=q['a'],q['b']; A,B=C[a],C[b]; ok=F[a]&F[b]; r=pd.Series(A/B); w=r.rolling(20); z=((r-w.mean())/w.std(ddof=0)).values; pv=r.shift(1).rolling(60,min_periods=54); up=(r>pv.max()); dn=(r<pv.min()); up[:60]=False; dn[:60]=False
        tr=((up.rolling(20,min_periods=1).sum()>=3)|(dn.rolling(20,min_periods=1).sum()>=3)).values; t=20
        while t<N:
            if not(1.95<=abs(z[t])<2.5 and abs(z[t-1])<1.95) or any(abs(v-t-1)<=5 for v in RES[a]+RES[b]) or rule and tr[t]: t+=1; continue
            s=np.sign(z[t]); e=t+1; how='open'
            while e<N:
                if not ok[e]: how='left'; break
                if s*z[e]<=0 or s*z[e]>=2.5: how='x'; break
                e+=1
            k=N-1 if how=='open' else e-1 if how=='left' else min(e+1,N-1)
            if how=='x' and not ok[k]: k=e
            if t+1<N and ok[t] and ok[t+1]: P.append((d[t][:4],-s*((A[k]/A[t+1]-1)-(B[k]/B[t+1]-1))*100-.3,tr[t]))
            t=e+1
    T=pd.DataFrame(P,columns=['y','p','tr']); return T
for n,l in (('72',L72),('70',L70)):
    for rule in (0,1):
        T=count(l,rule); print(n,'rule' if rule else 'none',len(T),round(T.p.mean(),3),T.groupby('y').p.mean().round(3).tolist(),T.groupby('tr').p.agg(['size','mean']).round(3).values.tolist())
