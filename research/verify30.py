# separate recount from prices: trades against a break out of the 2 or 3 month range (rangebreak.js), and trades opened soon after a stop the same way (runaway.js)
import os,numpy as np,pandas as pd
H=os.path.dirname(os.path.abspath(__file__)); X=[]
for f,cut,yr in(('verify27.py','w=count(yes','2023'),('verify25.py',"show('1.95 band'",None)):
    G={'__file__':os.path.join(H,f)}; s=open(G['__file__']).read(); exec(s[:s.index(cut)],G); T=G['count'](G['yes'],G['e'],G['four'],1)
    for k,t in T.groupby('k'):
        A,B,ok,r,m,sd,z,e5,*_=G['P'][k]; pr=None
        for q in t.itertuples():
            i=q.t; s=1 if z[i]>0 else -1; o=dict(p=q.p,y=q.y,after=pr is not None and pr[0]==s and pr[1] and i-pr[2]<=20)
            for l in(42,63):
                w=r[max(0,i-7-l+1):i-6]; w=w[~np.isnan(w)]; far=np.nan
                if i-7-l+1>=0 and len(w)>=l*.9: lo,hi=w.min(),w.max(); far=((r[i]-hi) if s>0 else (lo-r[i]))/(hi-lo)
                o[l]=far
            if not yr or q.y==yr: X.append(o)
            g=s*(r[i]-e5[i])<0; lv=m[i+1]+s*(4 if g else 3.5)*sd[i+1]; pr=(s,q.done and ok[q.end] and s*r[q.end]>=s*lv,q.end)
X=pd.DataFrame(X); show=lambda n,t:print(n.ljust(34),len(t),f'{(t.p>0).mean():.0%}',round(t.p.mean(),2))
show('every trade',X); show('within 20 of a stop, same way',X[X.after])
for l in(42,63): show(f'{l}: against a break within 7',X[X[l]>0]); show(f'{l}: 25%+ of the range beyond it',X[X[l]>=.25])
