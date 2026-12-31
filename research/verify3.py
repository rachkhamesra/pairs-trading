# separate recount of the whole walk-forward from prices: trades, quarterly ranking, picks
import json,numpy as np,pandas as pd
h=open('data_2026-12-30.html',encoding='utf-8').read()
def part(i): a=h.index('>',h.index(f'<script id="{i}"'))+1; return json.loads(h[a:h.index('</script>',a)])
D,X=part('data'),part('sector-data'); d=D['dates']; N=len(d); W=json.load(open('walk.json')); C,F={},{}
for s in X['pairs']['fo']: q=json.loads(D['stocks'][s]['a']); C[s]=np.array(q['c'],float); F[s]=pd.Series(q['oi'],dtype=float).notna().values
f=X['pairs']['factors']; prs={tuple(sorted((a,b))) for _,_,L in f for a in L for b in L if a!=b and a in C and b in C}; G=X['groups']; prs|={tuple(sorted((a,b))) for a in C for b in C if a<b and G.get(a) and G.get(a)==G.get(b)}
order={s:i for i,s in enumerate(C)}; tr={}
for p in prs:
    a,b=sorted(p,key=order.get); A,B=C[a],C[b]; ok=F[a]&F[b]; L=pd.Series(np.log(A/B)); r=L.shift(1).rolling(60,min_periods=54); m=r.mean().values; sd=r.std().values; L=L.values; z=(L-m)/sd; t=1; o=[]
    while t<N:
        if t>60 and abs(z[t])>=2.5 and abs(z[t-1])<2.5 and abs(z[t])<3.5:
            s=np.sign(z[t]); e=t+1; how='open'
            while e<N:
                if np.isnan(L[e]): e+=1; continue
                g=s*(L[e]-m[t])
                if not ok[e]: how='left'; break
                if g<=0: how='rev'; break
                if g/sd[t]>=3.5: how='stop'; break
                if e-t>=60: how='time'; break
                e+=1
            x=N-1 if how=='open' else e-1 if how=='left' else min(e+1,N-1)
            if how not in('open','left') and not ok[x]: x=e
            if t+1<N and ok[t] and ok[t+1]: o.append((t,x,how,-s*((A[x]/A[t+1]-1)-(B[x]/B[t+1]-1))*100-.3))
            t=e
        t+=1
    if o: tr[a,b]=o
st=[next(i for i,x in enumerate(d) if x>=q) for q in ('2025-01','2025-04','2025-07','2025-10','2026-01','2026-04','2026-07','2026-10')]+[N]; al=[]
for i,q in enumerate(W['q']):
    a0,a1=st[i],st[i+1]; R=[]
    for p,o in tr.items():
        old=[c[3] for c in o if c[1]<a0 and c[2]!='open']
        if len(old)>=3: R.append((np.mean(old),p))
    R.sort(key=lambda r:(-r[0],r[1][0]+r[1][1])); T=[p for _,p in R[:len(R)//4]]; v=[c[3] for p in T for c in tr[p] if a0<=c[0]<a1]; al+=v
    print(q['n'],'eligible',len(R),q['elig'],'trades',len(v),q['top']['n'],'avg',round(np.mean(v),3),round(q['top']['avg'],3),'same picks',set(T)=={(x['a'],x['b']) for x in q['list']})
print('overall',len(al),round(np.mean(al),3))
