# separate recount of the whole walk-forward from prices: trades, quarterly ranking, picks
import json,numpy as np,pandas as pd
h=open('data_2026-12-30.html',encoding='utf-8').read()
def part(i): a=h.index('>',h.index(f'<script id="{i}"'))+1; return json.loads(h[a:h.index('</script>',a)])
D,X=part('data'),part('sector-data'); d=D['dates']; N=len(d); W=json.load(open('walk.json')); C,F={},{}
for s in X['pairs']['fo']: q=json.loads(D['stocks'][s]['a']); C[s]=np.array(q['c'],float); F[s]=pd.Series(q['oi'],dtype=float).notna().values
f=X['pairs']['factors']; prs={tuple(sorted((a,b))) for _,_,L in f for a in L for b in L if a!=b and a in C and b in C}; G=X['groups']; prs|={tuple(sorted((a,b))) for a in C for b in C if a<b and G.get(a) and G.get(a)==G.get(b)}
L_=json.load(open('bb.json'))['list']; f25=next(i for i,x in enumerate(d) if x>='2025')
for out in (0,-1.5):
  for wid in (0,.08):
    P=[];U=[]
    for q in L_:
        a,b=q['a'],q['b']; A,B=C[a],C[b]; ok=F[a]&F[b]; r=pd.Series(A/B); w=r.rolling(20); m=w.mean().values; sd=w.std(ddof=0).values; r=r.values; z=(r-m)/sd; up=m+1.95*sd; lo=m-1.95*sd; da=pd.Series(A).rolling(30).mean().values; db=pd.Series(B).rolling(30).mean().values; t=20
        while t<N:
            if not(1.95<=abs(z[t])<2.5 and abs(z[t-1])<1.95 and (up[t]-lo[t])/m[t]>=wid): t+=1; continue
            s=np.sign(z[t]); e=t+1; how='open'
            while e<N:
                if not ok[e]: how='left'; break
                if s*z[e]<=out or s*z[e]>=2.5: how='x'; break
                e+=1
            x=N-1 if how=='open' else e-1 if how=='left' else min(e+1,N-1)
            if how=='x' and not ok[x]: x=e
            if t>=f25 and t+1<N and ok[t] and ok[t+1]: P.append(-s*((A[x]/A[t+1]-1)-(B[x]/B[t+1]-1))*100-.3); U.append(A[t]>da[t] if s>0 else B[t]>db[t])
            t=e+1
    P=np.array(P);U=np.array(U); print('PY out',out,'wid',wid,'filter',(~U).sum(),round(P[~U].mean(),4),'all',len(P),round(P.mean(),4))
