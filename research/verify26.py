# separate recount from prices: the groups left off the list, and the list before and after power equipment
import json,os,numpy as np,pandas as pd
os.chdir(os.path.dirname(os.path.abspath(__file__)))
h=open('data_2026-12-30.html',encoding='utf-8').read()
def part(i): a=h.index('>',h.index(f'<script id="{i}"'))+1; return json.loads(h[a:h.index('</script>',a)])
D,X=part('data'),part('sector-data'); d=D['dates']; N=len(d); P=json.load(open('pairs_84.json')); O={frozenset((q['a'],q['b'])):q for q in P}; GR=[dict(t='Power equipment',stocks=['BHEL','CGPOWER','SIEMENS','ABB']),dict(t='Defence',stocks=['HAL','BEL','BDL','MAZDOCK','COCHINSHIP'])]+[g for g in json.load(open('../config/tested.json')) if 'bank' not in g['t'].lower() and g['t']!='Real estate']; NOW=[q for q in json.load(open('../config/pairs.json')) if 'watch' not in q]; O.update({frozenset((q['a'],q['b'])):q for q in NOW}); SEC=[]; P84=P
for g in GR:
    for i,a in enumerate(g['stocks']):
        for b in g['stocks'][i+1:]:
            q=O.get(frozenset((a,b)),dict(a=a,b=b)); SEC.append((g['t'],q['a']+'/'+q['b'],dict(a=q['a'],b=q['b']),frozenset((a,b)) in O))
L=[x[2] for x in SEC]+NOW; C,F={},{}
for s in {x for q in L for x in (q['a'],q['b'])}: q=json.loads(D['stocks'][s]['a']); C[s]=np.array(q['c'],float); F[s]=pd.Series(q['oi'],dtype=float).notna().values
RES={k:list(x) for k,x in X['res'].items()}; RES['MCX']=[next(i for i,y in enumerate(d) if y>=x) for x in json.load(open('../config/results_extra.json'))['MCX']]
def ema(r,n):
    o=np.full(N,np.nan); ix=[i for i in range(N) if r[i]==r[i]]
    if len(ix)<n: return o
    e=np.mean([r[i] for i in ix[:n]]); o[ix[n-1]]=e
    for i in ix[n:]: e=r[i]*2/(n+1)+e*(1-2/(n+1)); o[i]=e
    return o
P={}
for q in L:
    a,b=q['a'],q['b']; r=pd.Series(C[a]/C[b]); w=r.rolling(20); m=w.mean().values; sd=w.std(ddof=0).values; r=r.values; P[a+'/'+b]=(C[a],C[b],F[a]&F[b],r,m,sd,(r-m)/sd,ema(r,50),ema(r,100),RES[a]+RES[b])
def count(only,far,stop,trail=0):
    """only, far: functions of (with the 50 EMA, 50 v 100 agrees); stop: same, gives SDs"""
    O=[]
    for k,(A,B,ok,r,m,sd,z,e5,e1,res) in P.items():
        t=20
        while t<N-1:
            if not(1.95<=abs(z[t])<2.5 and abs(z[t-1])<1.95) or any(abs(v-t-1)<=5 for v in res): t+=1; continue
            s=np.sign(z[t]); g=(bool(s*(r[t]-e5[t])<0),bool(s*(e5[t]-e1[t])<0))
            if not only(*g): t+=1; continue
            i,K,tg=t+1,stop(*g),-1.95 if far(*g) else 0
            if ok[i] and s*z[i]>=K: t=i+1; continue
            lv=m[i]+s*K*sd[i]; e=None; past=None
            for j in range(i,N):
                if not ok[j]: e=j; break
                if past is None and s*z[j]<=0: past=j
                seen=r[past:j+1] if past is not None else None
                back=past is not None and trail and far(*g) and s*r[j]-(s*seen).min()>=trail*sd[past]
                if s*z[j]<=tg or s*r[j]>=s*lv or back: e=j; break
            x=N-1 if e is None else e-1 if not ok[e] else min(e+1,N-1)
            if e is not None and ok[e] and not ok[x]: x=e
            if ok[t] and ok[i]: O.append((k,t,N if e is None else x-1 if ok[e] and x>e else x,e is None,-s*((A[x]/A[i]-1)-(B[x]/B[i]-1))*100-.3))
            if e is None: break
            t=e+1
    return pd.DataFrame(O,columns=['k','t','end','open','p'])
w=count(lambda a,b:True,lambda a,b:a,lambda a,b:4 if a else 3.5,1)
for g in GR:
    t=w[w.k.isin([x[1] for x in SEC if x[0]==g['t']])]; print(g['t'],len(t),f'{(t.p>0).mean():.0%}',round(t.p.mean(),3))
for n,M in (('84',[q for q in P84 if 'watch' not in q]),('89',[q for q in json.load(open('pairs_89.json')) if 'watch' not in q]),('now',NOW)):
    t=w[w.k.isin([q['a']+'/'+q['b'] for q in M])]; print('list',n,len(M),len(t),f'{(t.p>0).mean():.0%}',round(t.p.mean(),3),'worst',round(t.p.min(),1),'over 10:',(t.p<-10).sum())
