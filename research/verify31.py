# separate recount from prices: holding company pairs and cross-sector pairs, from the verify25.py count with other lists
import os
H=os.path.dirname(os.path.abspath(__file__)); import numpy as np
s=open(os.path.join(H,'verify29.py')).read(); exec(s[s.index('cl=lambda'):s.index('def load')])
src=open(os.path.join(H,'verify25.py')).read(); src=src[:src.index("show('1.95 band'")]
for f in('holding','cross'):
    G={'__file__':os.path.join(H,'verify25.py')}; exec(src.replace('RES[a]+RES[b]','RES.get(a,[])+RES.get(b,[])').replace('../config/pairs.json','../config/'+f+'.json'),G); T=G['count'](G['yes'],G['e'],G['four'],1); F=T[T.done]
    T['v']=[score(F[(F.k==k)&(F.xd<G['d'][t])]) for k,t in zip(T.k,T.t)]; K=T[~(T.v<4)]
    for n,t in(('every trade',T),('the rule',K)): print(f,n.ljust(12),len(t),f'{(t.p>0).mean():.0%}',round(t.p.mean(),2),'|',*[f'{x.p.mean():.2f} ({len(x)})' for _,x in t.groupby('y')])
