import json,re,numpy as np,pandas as pd
h=open('data_2026-12-30.html',encoding='utf-8').read(); a=h.index('>',h.index('<script id="data"'))+1; D=json.loads(h[a:h.index('</script>',a)]); d=D['dates']; N=len(d); f=next(i for i,x in enumerate(d) if x>='2026'); J=json.load(open('rule.json'))
P={}
def g(s):
    if s not in P: q=json.loads(D['stocks'][s]['a']); P[s]=(np.array(q['c'],float),pd.Series(q['oi'],dtype=float).notna().values)
    return P[s]
import random; random.seed(4); bad=0; cnt=0
for r in random.sample(J['pairs'],150):
    (a,fa),(b,fb)=g(r['a']),g(r['b']); L=pd.Series(np.log(a/b)); r60=L.shift(1).rolling(60,min_periods=54); m=r60.mean().values; z=((L-r60.mean())/r60.std()).values; L=L.values; F=fa&fb; t=1; net=0; n=0; c={}
    while t<N:
        if abs(z[t])>=2.5 and abs(z[t-1])<2.5 and abs(z[t])<3:
            s=np.sign(z[t]); e=t+1; how='open'
            while e<N:
                if np.isnan(L[e]): e+=1; continue
                if not F[e]: how='left'; break
                if s*(L[e]-m[t])<=0: how='reverted'; break
                if s*z[e]>=3: how='stopped'; break
                if e-t>=60: how='time'; break
                e+=1
            if t>=f and t+1<N and F[t] and F[t+1]:
                x=N-1 if how=='open' else e-1 if how=='left' else min(e+1,N-1)
                if not F[x]: x=e
                n+=1; c[how]=c.get(how,0)+1; net+=(-s*((a[x]/a[t+1]-1)-(b[x]/b[t+1]-1))*100 if t+1<=x and F[t+1] else 0)-.3
            t=e
        t+=1
    cnt+=n
    if n!=r['n'] or abs(net-r['net'])>.01 or c.get('stopped',0)!=r['stop']: bad+=1; print('differs',r['a'],r['b'],n,r['n'],net,r['net'])
print('checked 150 pairs,',cnt,'trades, differing pairs:',bad)
