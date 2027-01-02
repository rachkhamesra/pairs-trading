# separate recount from prices: pair totals by year, one-day jumps in the ratio, trades with and against the 30 and 50 EMA
import json,os,numpy as np,pandas as pd
os.chdir(os.path.dirname(os.path.abspath(__file__)))
h=open('data_2026-12-30.html',encoding='utf-8').read()
def part(i): a=h.index('>',h.index(f'<script id="{i}"'))+1; return json.loads(h[a:h.index('</script>',a)])
D,X=part('data'),part('sector-data'); d=D['dates']; N=len(d); L=json.load(open('../config/pairs.json')); C,F={},{}
for s in {x for q in L for x in (q['a'],q['b'])}: q=json.loads(D['stocks'][s]['a']); C[s]=np.array(q['c'],float); F[s]=pd.Series(q['oi'],dtype=float).notna().values
RES={k:list(x) for k,x in X['res'].items()}; RES['MCX']=[next(i for i,y in enumerate(d) if y>=x) for x in json.load(open('../config/results_extra.json'))['MCX']]
def ema(r,n):
    o=np.full(N,np.nan); ix=[i for i in range(N) if r[i]==r[i]]
    if len(ix)<n: return o
    e=np.mean([r[i] for i in ix[:n]]); o[ix[n-1]]=e
    for i in ix[n:]: e=r[i]*2/(n+1)+e*(1-2/(n+1)); o[i]=e
    return o
P=[];flags=0;big=[]
for q in L:
    a,b=q['a'],q['b']; A,B=C[a],C[b]; ok=F[a]&F[b]; r=A/B; w=pd.Series(r).rolling(20); z=((r-w.mean())/w.std(ddof=0)).values; e3,e5=ema(r,30),ema(r,50)
    g=pd.Series(np.log(r)).diff(); pr=g.shift(1).rolling(60,min_periods=54); x=((g-pr.mean())/pr.std(ddof=0)).values.copy(); x[:61]=np.nan; f=np.abs(x)>=3; flags+=f.sum(); big+=[(abs(x[i]),a+'/'+b,d[i]) for i in np.where(f)[0]]
    t=20
    while t<N:
        if not(1.95<=abs(z[t])<2.5 and abs(z[t-1])<1.95) or any(abs(v-t-1)<=5 for v in RES[a]+RES[b]): t+=1; continue
        s=np.sign(z[t]); e=t+1; how='open'
        while e<N:
            if not ok[e]: how='left'; break
            if s*z[e]<=0 or s*z[e]>=2.5: how='x'; break
            e+=1
        k=N-1 if how=='open' else e-1 if how=='left' else min(e+1,N-1)
        if how=='x' and not ok[k]: k=e
        if t+1<N and ok[t] and ok[t+1]: P.append((a+'/'+b,d[t][:4],-s*((A[k]/A[t+1]-1)-(B[k]/B[t+1]-1))*100-.3,*[np.nan if v[t]!=v[t] else float(s*(r[t]-v[t])<0) for v in (e3,e5)],np.nan if t<69 or e5[t-20]!=e5[t-20] else float(-s*(e5[t]/e5[t-20]-1)>0)))
        t=e+1
T=pd.DataFrame(P,columns=['k','y','p','e30','e50','sl'])
print(len(T),round(T.p.mean(),3)); g=T.pivot_table(index='k',columns='y',values='p',aggfunc='sum').round(1); g['tot']=T.groupby('k').p.sum().round(1); g['won']=T.groupby('k').p.apply(lambda v:f'{(v>0).sum()}/{len(v)}'); print(g.sort_values('tot').iloc[[0,1,2,3,-3,-2,-1]])
for c in ('e30','e50','sl'): print(c,T.groupby(c).p.agg(['size','mean']).round(3).values.tolist())
print('flags',flags,sorted(big,reverse=True)[:3])
