# independent recount in pandas of a few pairs: Z, gaps, trades
import json,re,numpy as np,pandas as pd
h=open('data_2026-12-30.html',encoding='utf-8').read()
a=h.index('>',h.index('<script id="data"'))+1; D=json.loads(h[a:h.index('</script>',a)]); dates=D['dates']; N=len(dates); f=next(i for i,d in enumerate(dates) if d>='2026')
def g(s):
    q=json.loads(D['stocks'][s]['a']); return pd.Series(q['c'],dtype=float),pd.Series(q['oi'],dtype=float).notna().values
for A,B in [('BSE','ANGELONE'),('SUPREMEIND','ASTRAL'),('RELIANCE','OIL'),('SHRIRAMFIN','ASHOKLEY'),('ULTRACEMCO','JSWSTEEL'),('ETERNAL','KALYANKJIL'),('IREDA','IEX'),('NESTLEIND','MARICO')]:
    (a,fa),(b,fb)=g(A),g(B); L=np.log(a/b); m=L.shift(1).rolling(60,min_periods=54).mean(); z=((L-m)/L.shift(1).rolling(60,min_periods=54).std()).values; m=m.values; L=L.values
    t=1; out=[]
    while t<N:
        if abs(z[t])>=2 and abs(z[t-1])<2:
            s=np.sign(z[t]); mu=m[t]; e=t+1
            while e<N and s*(L[e]-mu)>0 and e-t<60: e+=1
            if e>=N: out.append((t,N-1,s,'open')); break
            out.append((t,e,s,'closed' if s*(L[e]-mu)<=0 else 'failed')); t=e
        t+=1
    c=dict(closed=0,failed=0,open=0,left=0); net=0
    for t,e,s,how in out:
        if t<f or not(fa[t] and fb[t]): continue
        bad=[i for i in range(t+1,e+1) if not(fa[i] and fb[i])]
        if bad: e=bad[0]-1; how='left'
        c[how]+=1; x=min(e+1,N-1) if how in('closed','failed') else e
        if t+1<=x: net+=-s*((a[x]/a[t+1]-1)-(b[x]/b[t+1]-1))*100
        net-=.3
    print(A,B,c,round(net,1))
