const fs=require('fs'),E=require('../lib/sector_engine.js');
const h=fs.readFileSync(__dirname+'/data_2026-12-30.html','utf8'),part=id=>{const a=h.indexOf('>',h.indexOf(`<script id="${id}"`))+1;return JSON.parse(h.slice(a,h.indexOf('</script>',a)))},D=part('data'),X=part('sector-data'),N=D.dates.length,T=N-1,st={};
for(const s of X.pairs.fo){const a=JSON.parse(D.stocks[s].a);st[s]=E.stock({c:a.c,h:a.c,l:a.c,dq:[],oi:a.oi})}
require('./prices.js').attach(st,D.dates);
const bench=Float64Array.from(X.idx['Nifty 50'],v=>v??NaN),y=k=>D.dates.findIndex(d=>d.startsWith(k)),f=y('2026'),p=y('2025'),COST=.3;
const shared=(a,b)=>X.pairs.factors.filter(g=>g[2].includes(a)&&g[2].includes(b)).map(g=>g[0]),kin=(a,b)=>X.groups[a]&&X.groups[a]===X.groups[b]?['sector',X.groups[a]]:(g=>g.length?['factor',g.join('; ')]:['none',''])(shared(a,b));
const rz={};const F=Object.keys(st).filter(s=>{for(let t=f;t<=T;t++)if(E.inFo(st[s],t))return true}),rows=[];for(const s of F)rz[s]=E.residual(st[s],bench,f,T);
for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const [a,b]=[F[i],F[j]],[kd,link]=kin(a,b),r=E.reverts(st[a],st[b],N,f,T);if(!r.n)continue;const q=E.reverts(st[a],st[b],N,p,f-1,T),z=E.zline(st[a],st[b],N),G=E.gaps(z,T);
 rows.push({a,b,kd,link,...r,net:r.pnl-COST*r.n,score:r.closed-r.failed,c:E.correl(rz[a],rz[b]),raw:E.correl(st[a].ret.slice(f),st[b].ret.slice(f)),pc:q.closed,pf:q.failed,z:z.z[T],state:G.state,now:G.now&&{t:G.now.t,cheap:G.now.s<0?a:b,back:G.back},fo:[a,b].every(s=>E.inFo(st[s],T))})}
rows.sort((a,b)=>b.score-a.score||b.net-a.net);module.exports={rows,st,D,X,N,T,f,E,F};
if(require.main===module){const show=(n,L)=>{console.log('\n'+n);for(const r of L)console.log([r.a+'/'+r.b,r.link.slice(0,60),'C'+r.closed,'F'+r.failed,'O'+r.open+(r.left?' L'+r.left:''),'days',r.days,'net',r.net.toFixed(1),'worst',r.worst.toFixed(1),'c',r.c.toFixed(2),'25:',r.pc+'/'+(r.pc+r.pf),r.state,r.z.toFixed(1),r.fo?'':'NOT F&O NOW'].join(' | '))};
 console.log('stocks',F.length,'pairs',rows.length);show('FACTOR',rows.filter(r=>r.kd==='factor').slice(0,25));show('SECTOR',rows.filter(r=>r.kd==='sector').slice(0,25));show('NONE',rows.filter(r=>r.kd==='none').slice(0,12));
 show('EXAMPLES',rows.filter(r=>['ASHOKLEY/SHRIRAMFIN','ULTRACEMCO/JSWSTEEL','SHRIRAMFIN/ASHOKLEY','JSWSTEEL/ULTRACEMCO'].includes(r.a+'/'+r.b)))
 show('BOTH YEARS',rows.filter(r=>r.kd!=='none'&&r.closed>=3&&!r.failed&&r.pc>=2&&!r.pf))
 show('BOTH YEARS loose',rows.filter(r=>r.kd!=='none'&&r.closed>=3&&r.closed>=3*r.failed&&r.pc>=2&&r.pc>=3*r.pf&&r.net>0&&r.c>=.15))}
