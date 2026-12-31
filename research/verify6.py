# separate recount of the whole walk-forward from prices: trades, quarterly ranking, picks
import json,numpy as np,pandas as pd
h=open('data_2026-12-30.html',encoding='utf-8').read()
def part(i): a=h.index('>',h.index(f'<script id="{i}"'))+1; return json.loads(h[a:h.index('</script>',a)])
D,X=part('data'),part('sector-data'); d=D['dates']; N=len(d); W=json.load(open('walk.json')); C,F={},{}
for s in X['pairs']['fo']: q=json.loads(D['stocks'][s]['a']); C[s]=np.array(q['c'],float); F[s]=pd.Series(q['oi'],dtype=float).notna().values
f=X['pairs']['factors']; prs={tuple(sorted((a,b))) for _,_,L in f for a in L for b in L if a!=b and a in C and b in C}; G=X['groups']; prs|={tuple(sorted((a,b))) for a in C for b in C if a<b and G.get(a) and G.get(a)==G.get(b)}
import sys; from multiprocessing import Pool
order={s:i for i,s in enumerate(C)}; R=json.load(open('tight_linked.json')); f25=next(i for i,x in enumerate(d) if x>='2025'); base=[]
for p in prs:
    a,b=sorted(p,key=order.get); A,B=C[a],C[b]; L=pd.Series(np.log(A/B)); r=L.shift(1).rolling(60,min_periods=54); m=r.mean().values; sd=r.std().values; L=L.values; base.append((A,B,F[a]&F[b],L,m,sd,(L-m)/sd))
V=[(n,sp,1,c,b,t) for sp in (3,3.5) for n,c,b,t in (('Protect',0,1,0),('Cut 10',10,0,0),('Turn',0,0,1),('Protect + cut 10',10,1,0),('Protect + turn',0,1,1),('Cut 10 + turn',10,0,1),('All three',10,1,1))]+[('JUMP',3,1,0,0,0)]
R=json.load(open('jump_linked.json'))
def go(v):
    n,sp,lag,cut,be,turn=v; P=[]; K=[]
    for A,B,ok,L,m,sd,z in base:
        az=np.abs(z); pv=np.r_[np.nan,az[:-1]]; sg=np.sign(z)
        with np.errstate(invalid='ignore'): c=(pv>=2.5)&(az<2.5)&(sg==np.r_[np.nan,sg[:-1]]) if turn else (az>=2.5)&(pv<2.5)&(az<sp)
        free=61
        for t in np.flatnonzero(c):
            if t<free: continue
            s=sg[t]; i=t+lag; stop=sp; how='open'
            g=lambda i,x:-s*((A[x]/A[i]-1)-(B[x]/B[i]-1))*100
            for e in range(t+1,N):
                if np.isnan(L[e]): continue
                q=s*(L[e]-m[t])/sd[t]
                if be and q<=be: stop=min(stop,az[t])
                if not ok[e]: how='left'; break
                if q<=0 or q>=stop or (cut and e-i==cut and g(i,e)<0) or e-t>=60: how='x'; break
            free=e+1 if how!='open' else N
            x=N-1 if how=='open' else e-1 if how=='left' else min(e+lag,N-1)
            if how=='x' and not ok[x]: x=e
            if t>=f25 and t+1<N and ok[t] and ok[t+1]: P.append((g(i,x) if i<=x else 0)-.3); K.append((t,np.nanmax(np.r_[0,s*(L[t-9:t+1]-L[t-10:t])])/(s*(L[t]-m[t]))))
    P=np.array(P)
    if n=='JUMP':
        c=next(x for x in R['jump'] if x['key']=='J' and 'cut' in x); f26=next(i for i,x in enumerate(d) if x>='2026'); T=np.array([k[0] for k in K]); J=np.array([k[1] for k in K]); o=[]
        for g_,mk in (('25-26',T>=0),('2026',T>=f26)):
            w=next(x for x in R['jump'] if x['key']=='J' and x['g']==g_ and 'cut' in x)
            for lab,q in (('keep',J<c['cut']),('skip',J>=c['cut'])): o.append((g_,lab,int((mk&q).sum()),w[lab]['n'],round(P[mk&q].mean(),4),round(w[lab]['avg'],4)))
        return ('JUMP',o)
    w=next(x for x in R['combo'] if x['n']==n and x['sp']==sp and x['g']=='25-26')['s']
    return n,sp,len(P),w['n'],round(P.mean(),4),round(w['avg'],4),len(P)==w['n'] and abs(P.mean()-w['avg'])<1e-6
if __name__=='__main__':
    with Pool(3) as p:
        for x in p.imap(go,V): print(*x)
