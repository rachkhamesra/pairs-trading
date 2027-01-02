// Every trade out at the average with a stop at 3.5, against holding trades with the 50 EMA to the far band (stop 4, trailing 1). With and without the score rule. 99 pairs, 2023-26.
const y=require('./year2023.js'),{all}=require('./band2.js'),{score}=require('../lib/tests.js'),{D}=require('./stops.js'),{stat}=require('./regime.js'),M={...y.Q,far:null};
const dt=(t,d)=>t.map(c=>({...c,td:d[c.t],xd:d[c.x]})),mark=t=>{const m={};for(const c of t)if(c.how!=='open')(m[c.k]??=[]).push(c);return t.map(c=>{const s=score((m[c.k]||[]).filter(x=>x.xd<c.td),x=>x.y);return{...c,v:s&&s.v}})};
const go=(q,L=y.cur)=>[...mark(dt(y.sim(L,q),y.d)),...mark(dt(all(L,q),D.dates))],FAR=go(y.Q),AVG=go(M),W=go({...M,entry:2.95,max:4,stop:4});
module.exports={go,FAR,AVG,W,M,stat};
if(require.main===module){const f=(v,n=2)=>v==null||v!==v?'-':v.toFixed(n),sh=(n,q)=>{const s=stat(q);console.log(n.padEnd(34),q.length,`${f(s.win,0)}% ${f(s.avg)} ±${f(s.se)} tot ${f(s.tot,0)} worst ${f(Math.min(...q.map(c=>c.p)),1)} days ${f(q.reduce((a,c)=>a+c.days,0)/q.length,1)} |`,...['2023','2024','2025','2026'].map(k=>{const z=q.filter(c=>c.y===k);return f(z.reduce((a,c)=>a+c.p,0)/z.length)+'('+z.length+')'}))};
 const tk=q=>q.filter(c=>c.v==null||c.v>=4);
 for(const [n,q] of [['Far band',FAR],['Average',AVG],['Average, 2.95',W]]){sh(n+', every trade',q);sh(n+', score rule',tk(q));sh(n+', refused',q.filter(c=>c.v!=null&&c.v<4));sh(n+', with 50 EMA',q.filter(c=>c.e50));sh(n+', against',q.filter(c=>c.e50===false));sh(n+', score 4 or more',q.filter(c=>c.v>=4));sh(n+', score 7 or more',q.filter(c=>c.v>=7))}}
