# separate recount of the whole walk-forward from prices: trades, quarterly ranking, picks
import json,numpy as np,pandas as pd
h=open('data_2026-12-30.html',encoding='utf-8').read()
def part(i): a=h.index('>',h.index(f'<script id="{i}"'))+1; return json.loads(h[a:h.index('</script>',a)])
D,X=part('data'),part('sector-data'); d=D['dates']; N=len(d); W=json.load(open('walk.json')); C,F={},{}
for s in X['pairs']['fo']: q=json.loads(D['stocks'][s]['a']); C[s]=np.array(q['c'],float); F[s]=pd.Series(q['oi'],dtype=float).notna().values
f=X['pairs']['factors']; prs={tuple(sorted((a,b))) for _,_,L in f for a in L for b in L if a!=b and a in C and b in C}; G=X['groups']; prs|={tuple(sorted((a,b))) for a in C for b in C if a<b and G.get(a) and G.get(a)==G.get(b)}
order={s:i for i,s in enumerate(C)}; R=json.load(open('dbl_linked.json')); f25=next(i for i,x in enumerate(d) if x>='2025'); names={(0,0):0,(3,0):1,(0,-1.5):2,(3,-1.5):3}; key=['Plain: exit at average','Double at 3, exit at average','Plain, hold to 1.5 other side','Double at 3, hold to 1.5 other side']
base=[]
for p in prs:
    a,b=sorted(p,key=order.get); A,B=C[a],C[b]; L=pd.Series(np.log(A/B)); r=L.shift(1).rolling(60,min_periods=54); m=r.mean().values; sd=r.std().values; L=L.values; base.append((A,B,F[a]&F[b],L,m,sd,(L-m)/sd))
for roll in (False,True):
    for (add,out),k in names.items():
        P=[];Q=[]
        for A,B,ok,L,m,sd,z in base:
            t=61
            while t<N:
                if not(2.5<=abs(z[t])<3.5 and abs(z[t-1])<2.5): t+=1; continue
                s=np.sign(z[t]); j=t+1 if add and abs(z[t])>=add else None; how='open'; e=t+1
                while e<N:
                    if np.isnan(L[e]): e+=1; continue
                    fz=s*(L[e]-m[t])/sd[t]; q=s*z[e] if roll else fz
                    if not ok[e]: how='left'; break
                    if (fz<=0 if out==0 else q<=out) or q>=3.5 or e-t>=60: how='x'; break
                    if add and j is None and q>=add and e+1<N: j=e+1
                    e+=1
                x=N-1 if how=='open' else e-1 if how=='left' else min(e+1,N-1)
                if how=='x' and not ok[x]: x=e
                g=lambda i:-s*((A[x]/A[i]-1)-(B[x]/B[i]-1))*100-.3
                if t>=f25 and t+1<N and ok[t] and ok[t+1]:
                    u=g(t+1)
                    if j is not None and j<=x and ok[j]: Q.append(g(j)); u+=Q[-1]
                    P.append(u)
                t=e+1
        w=next(x for x in R if x['roll']==roll and x['n']==key[k] and x['g']=='linked 25-26')
        print('moving' if roll else 'frozen',key[k],len(P),w['s']['n'],round(np.mean(P),4),round(w['s']['avg'],4),'| added',len(Q),(w['add'] or {}).get('n'),round(np.mean(Q),4) if Q else '',round(w['add']['avg'],4) if w['add'] else '')
