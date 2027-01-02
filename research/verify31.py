# separate recount from prices: every trade out at the average on the list, then holding company and cross-sector pairs, from the verify25.py count
import os
H=os.path.dirname(os.path.abspath(__file__)); src=open(os.path.join(H,'verify25.py')).read(); src=src[:src.index("show('1.95 band'")]
for f in('pairs_99.json','../config/pairs.json','../config/holding.json','../config/cross.json'):
    G={'__file__':os.path.join(H,'verify25.py')}; exec(src.replace('RES[a]+RES[b]','RES.get(a,[])+RES.get(b,[])').replace('pairs_99.json',f),G); T=G['count'](G['yes'],G['no'],lambda a,b:3.5)
    print(f.ljust(24),len(T),f'{(T.p>0).mean():.0%}',round(T.p.mean(),3),'|',*[f'{x.p.mean():.2f} ({len(x)})' for _,x in T.groupby('y')])
