# separate recount of the Story's main figures from prices: stops, exits past the average, the 2.95 band, results days, sectors and years, on the live list at VWAP
import os,json,subprocess,numpy as np,pandas as pd
H=os.path.dirname(os.path.abspath(__file__)); h=open(H+'/data_2026-12-30.html',encoding='utf-8').read(); a=h.index('>',h.index('<script id="data"'))+1; D=json.loads(h[a:h.index('</script>',a)]); Y=json.load(open(H+'/data_2023.json')); V=json.load(open(H+'/vwap.json')); at={x:i for i,x in enumerate(V['dates'])}
out=json.loads(subprocess.run(['node','-e',"""const s=require('./story.js'),{D,st}=require('./stops.js'),y=require('./year2023.js'),{RES}=require('./results_gap.js'),n=Object.keys(st);
const P=JSON.parse(require('fs').readFileSync('../config/pairs.json')).filter(x=>!x.watch),S=[...new Set(P.flatMap(x=>[x.a,x.b]))];
process.stdout.write(JSON.stringify({story:s.story,res:Object.fromEntries(S.map(k=>[k,RES[k]])),fo:Object.fromEntries(S.map(k=>[k,Array.from(st[k].oi,v=>v===v&&v?1:0)]))}))"""],cwd=H,capture_output=True,text=True,check=True).stdout)
s=out['story']; L=[x for x in json.load(open(H+'/../config/pairs.json')) if not x.get('watch')]; d=D['dates']
def book(era):
    if era==0: dd=d; C={k:np.array(json.loads(v['a'])['c'],float) for k,v in D['stocks'].items() if k in out['fo']}; F=out['fo']; R=out['res']
    else:
        dd=Y['dates']; C={k:np.array(v['c'],float) for k,v in Y['stocks'].items()}; F={k:v['fo'] for k,v in Y['stocks'].items()}; R={k:[next((i for i,z in enumerate(dd) if z>=r),None) for r in v['res']] for k,v in Y['stocks'].items()}; R={k:[i for i in v if i is not None] for k,v in R.items()}
    E={k:C[k]*(1+np.array([V['k'][k][at[x]] if k in V['k'] and x in at and V['k'][k][at[x]] is not None else 0 for x in dd],float)/1e4) for k in C}
    return dd,C,F,R,E
B=[book(0),book(1)]
def sim(x,era,stop=3.5,fixed=True,en=1.95,mx=2.5,far=None,trail=None,calm=5):
    dd,C,F,R,E=B[era]; A,G=x['a'],x['b']
    if A not in C or G not in C: return []
    r=pd.Series(C[A]/C[G]); m=r.rolling(20,min_periods=18).mean(); sd=r.rolling(20,min_periods=18).std(ddof=0); m[:19]=np.nan; z=((r-m)/sd).values; m=m.values; sd=sd.values; r=r.values
    e=np.full(len(r),np.nan); g=[i for i in range(len(r)) if r[i]==r[i]]
    if len(g)>=50:
        v=np.mean(r[g[:50]]); e[g[49]]=v
        for i in g[50:]: v+=2/51*(r[i]-v); e[i]=v
    ok=[bool(F[A][t]) and bool(F[G][t]) and r[t]==r[t] for t in range(len(r))]; q=[*R.get(A,[]),*R.get(G,[])]; N=len(r); o=[]; c=None
    for t in range(20,N):
        if r[t]!=r[t]: continue
        if c:
            if fixed and t==c['i']: c['lv']=m[t]+c['s']*stop*sd[t]
            hold=far and c['e']
            if hold and trail:
                if c['mid'] is None and c['s']*z[t]<=0: c.update(mid=t,best=r[t],sd=sd[t])
                elif c['mid'] is not None: c['best']=min(c['best'],r[t]) if c['s']>0 else max(c['best'],r[t])
            how='left' if not ok[t] else 'target' if c['s']*z[t]<=(-en if hold else 0) else 'stop' if (c['s']*(r[t]-c['lv'])>=0 if fixed else c['s']*z[t]>=stop) else 'trail' if c['mid'] is not None and c['s']*(r[t]-c['best'])>=trail*c['sd'] else None
            if how:
                x1=t-1 if how=='left' else min(t+1,N-1); od=how!='left' and x1==t+1
                if how!='left' and not ok[x1]: x1=t; od=False
                o.append((c,x1,od)); c=None
        elif en<=abs(z[t])<min(mx,stop) and abs(z[t-1])<en and not(calm and any(abs(k-(t+1))<=calm for k in q)):
            k=np.sign(z[t]); c=dict(t=t,i=t+1,s=k,mid=None,lv=m[t]+k*stop*sd[t],e=bool(e[t]==e[t] and -k*(r[t]-e[t])>0))
    if c: o.append((c,N-1,False))
    w=[]
    for c,x1,od in o:
        t=c['t']
        if t>=N-1 or not ok[t] or not ok[t+1]: continue
        if era and not dd[t].startswith('2023'): continue
        if not era and dd[t]<'2024': continue
        f=E if od else C
        w.append((A+'/'+G,x['sector'],dd[t][:4],c['e'],(-c['s']*(f[A][x1]/E[A][c['i']]-f[G][x1]/E[G][c['i']])*100 if x1>=c['i'] else 0)-.3))
    return w
go=lambda era=0,**k:pd.DataFrame([w for x in L for w in sim(x,era,**k)],columns=['k','sec','y','e','p'])
T=go(); T3=go(1); bad=0
def ck(n,a,b):
    global bad; w=abs(a-b)>.0051; bad+=w; print(f'{n:44} story {b:9.2f}  recount {a:9.2f}{"   DIFFER" if w else ""}')
ck('trades',len(T),s['n']); ck('average',T.p.mean(),s['avg']); ck('hit rate',100*(T.p>0).mean(),s['win']); ck('average win',T.p[T.p>0].mean(),s['aw']); ck('average loss',T.p[T.p<=0].mean(),s['al'])
for (n,av,big),k in zip(s['stops'],[dict(stop=2.5,fixed=False),dict(stop=2.5),dict(stop=3),{}]):
    q=go(**k); ck(n,q.p.mean(),av); ck(n+', over 10%',(q.p<-10).sum(),big)
for (n,av,_),k in zip(s['hold'],[{},dict(far=1),dict(far=1,trail=1)]): q=go(**k); ck(n,q.p[q.e].mean(),av)
q=go(en=2.95,mx=4,stop=4); ck('2.95 band',q.p.mean(),s['band'][1][1]); ck('2.95 band trades',len(q),s['band'][1][2])
ck('through results',go(calm=0).p.mean(),s['gap'][0][1])
for n,av,_ in s['sectors']:
    if 'off the list' not in n: ck(n,T.p[T.sec==n].mean(),av)
Z=pd.concat([T3,T])
for y,av,_,k in s['years']: ck(y,Z.p[Z.y==y].mean(),av); ck(y+' trades',(Z.y==y).sum(),k)
ck('all',Z.p.mean(),s['all'][0]); ck('worst of 2023',T3.p.min(),s['worst']); ck('2023 '+s['sec23'][0],T3.p[T3.sec==s['sec23'][0]].mean(),s['sec23'][1])
# the best pairs picked again each year come from scores; the whole list does not
ck('whole list, a year',Z.p[Z.y!='2023'].sum()/3/len(L),s['again'][2][1])
print('all match' if not bad else f'{bad} DIFFER')
