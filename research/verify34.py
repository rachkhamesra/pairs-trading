# separate recount of the result of every trade in the main tests, priced at VWAP: trades come from the scripts, prices and sums from here
import json,os,subprocess,numpy as np
H=os.path.dirname(os.path.abspath(__file__))
JS=r"""
const P=f=>JSON.parse(require('fs').readFileSync(f)).filter(x=>!x.watch),{D,X,E,pairs,sim:z0,RULES}=require('./stops.js'),y=require('./year2023.js'),me=require('./meanexit.js'),fx=require('./fixedstop.js'),th=require('./trendhold.js'),hd=require('./holding.js'),sj=require('./strongjumps.js'),b2=require('./band2.js'),{sim:bb}=require('./bbs.js'),{LIST}=require('./bb.js'),{zrun,LIST:T}=require('../lib/tests.js'),{st}=require('./stops.js');
const O={},add=(n,q,dbl)=>O[n]=q.map(c=>{const [a,b]=c.k?c.k.split('/'):[c.a,c.b];return[a,b,c.y==='2023'?1:0,c.s,c.i??c.t+1,c.x,c.end??c.t+c.days,c.how,c.p,c.j??null]});
const L=P('../config/pairs.json'),L70=P('pairs_70.json'),L99=P('pairs_99.json'),f=q=>q.map(c=>({...c,y:c.y==='2023'?'2023':'x'}));
add('live, 108 pairs',f(me.go(me.M,L)));add('live, stop 5',f(me.go({...me.M,stop:5},L)));add('story rule, 99 pairs',f([...y.t23,...y.T]));add('2.95 band',f([...y.w23,...y.W]));
for(const [n,o] of fx.V)add('fixed stop: '+n,f(fx.go(L70,o)));
add('held to the far band',f(th.go(L70,{hold:()=>true,stop:()=>4})));add('trailing',f(th.go(L70,{hold:()=>true,stop:()=>4,trail:1})));
add('cross-sector',f(hd.live(hd.X)));add('holding',f(hd.live(hd.H)));add('unusual moves',f(sj.all(sj.cur)));
for(const r of [{k:1.95},{k:1.95,mv:2.5},{k:1.95,mv:2.5,out:-1.5}])add('bands, 40 pairs '+JSON.stringify(r),LIST.flatMap(x=>bb(x.a,x.b,r).map(c=>({...c,k:x.a+'/'+x.b}))));
for(const [n,o] of T[1][1])add('Z: '+n,L99.flatMap(x=>zrun(st[x.a],st[x.b],{cost:.3,...o}).map(c=>({...c,k:x.a+'/'+x.b,j:c.j!=null&&c.j<=c.x&&E.inFo(st[x.a],c.j)&&E.inFo(st[x.b],c.j)?c.j:null}))));
const lk=pairs.filter(p=>p[2]!=='none').slice(0,400);for(const [n,o] of RULES)add('old Z: '+n,lk.flatMap(([a,b])=>z0(a,b,E.zline(st[a],st[b],D.dates.length),o,0,D.dates.length-1,D.dates.length-1).map(c=>({...c,a,b}))));
process.stdout.write(JSON.stringify(O));
"""
out=json.loads(subprocess.run(['node','--max-old-space-size=3500','-e',JS],cwd=H,capture_output=True,text=True,check=True).stdout)
h=open(H+'/data_2026-12-30.html',encoding='utf-8').read(); a=h.index('>',h.index('<script id="data"'))+1; D=json.loads(h[a:h.index('</script>',a)]); Y=json.load(open(H+'/data_2023.json')); V=json.load(open(H+'/vwap.json')); at={d:i for i,d in enumerate(V['dates'])}
C=[{s:json.loads(v['a'])['c'] for s,v in D['stocks'].items()},{s:v['c'] for s,v in Y['stocks'].items()}]; d=[D['dates'],Y['dates']]
def px(s,f,t,deal):
    k=V['k'][s][at[d[f][t]]] if deal else 0
    return C[f][s][t]*(1+k/1e4)
bad=0
for n,q in out.items():
    w=[]
    for a,b,f,s,i,x,end,how,p,j in q:
        order=x>end and how not in('open','left')
        if x<i: r=-.3   # the stock left F&O the day after the signal
        else:
            r=0
            for e in [i]+([j] if j is not None else []): r+=-s*(px(a,f,x,order)/px(a,f,e,True)-px(b,f,x,order)/px(b,f,e,True))*100-.3
        w.append(abs(r-p))
    k=sum(v>1e-6 or v!=v for v in w); bad+=k; print(f'{n[:52]:52} {len(q):6} trades  average {np.mean([t[8] for t in q]):+.3f}  differ: {k}')
print('all match' if not bad else f'{bad} DIFFER')
