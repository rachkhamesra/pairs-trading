# separate recount from prices: no trade at a score under 4 on the signal day (2024 on from the verify25.py count, 2023 from verify27.py; each year set scored on its own trades)
import os,numpy as np,pandas as pd
H=os.path.dirname(os.path.abspath(__file__)); cl=lambda v,m:max(0,min(m,v))
def score(t):
    p=t.p.values; n=len(p)
    if n<6: return None
    g=[v.sum()>0 for _,v in t.groupby('y').p if len(v)>1] or [p.sum()>0]
    return max(1,int(cl((p.sum()/(n+10)+.75)/1.5*4,4)+cl(((p>0).sum()+5)/(n+10)/.3*3-3.5,3)+np.mean(g)*2+cl((p.min()+10)/5,1)+.5))
def load(f,cut,year=None):
    G={'__file__':os.path.join(H,f)}; s=open(G['__file__']).read(); exec(s[:s.index(cut)],G); T=G['count'](G['yes'],G['e'],G['four'],1); T['sd']=[G['d'][t] for t in T.t]
    if year: T=T[T.y==year].copy()
    F=T[T.done]; T['v']=[score(F[(F.k==k)&(F.xd<s)]) for k,s in zip(T.k,T.sd)]; return T
T=pd.concat([load('verify27.py',"w=count(yes",'2023'),load('verify25.py',"show('1.95 band'")])
def show(n,t): print(n.ljust(16),len(t),f'{(t.p>0).mean():.0%}',round(t.p.mean(),2),'|',*[f'{x.p.mean():.2f} ({len(x)})' for _,x in t.groupby('y')])
show('every trade',T); show('the rule',T[~(T.v<4)]); show('refused',T[T.v<4]); show('no score yet',T[T.v.isna()]); show('4 or more',T[T.v>=4])
