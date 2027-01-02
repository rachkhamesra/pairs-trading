// Sectors that were not on the page's list: every pair inside each tested group, on the live rule. Power equipment and defence went on the list afterwards.
const {go,LIVE,stat,D}={...require('./score.js'),...require('./stops.js')},T=require('../config/tested.json').filter(x=>!/bank|real estate/i.test(x.t)),PE={t:'Power equipment (now on the list)',stocks:['BHEL','CGPOWER','SIEMENS','ABB']},DF={t:'Defence (now on the list)',stocks:['HAL','BEL','BDL','MAZDOCK','COCHINSHIP']},on=[...require('./pairs_84.json'),...require('../config/pairs.json')];
// a pair on the list keeps the order it has there
const all=g=>g.stocks.flatMap((a,i)=>g.stocks.slice(i+1).map(b=>{const l=on.find(x=>x.a===b&&x.b===a);return l?{a:b,b:a}:{a,b}})),run=L=>go(L,LIVE),groups=[PE,DF,...T].map(g=>({t:g.t,L:all(g),q:run(all(g))}));
module.exports={groups,all,run,PE,DF};
if(require.main===module){const f=(v,d=2)=>v==null||v!==v?'-':v.toFixed(d),avg=q=>q.length?q.reduce((s,c)=>s+c.p,0)/q.length:NaN,ln=(n,q,r)=>console.log(n.padEnd(36),q.length,f(100*q.filter(c=>c.p>0).length/q.length,0)+'%',f(avg(q)),'±'+f(stat(q).se),'|',['2024','2025','2026'].map(y=>f(avg(q.filter(c=>c.y===y)))).join(' '),'| ratio the other way up',f(avg(r)));
 for(const g of groups)ln(g.t,g.q,run(g.L.map(x=>({a:x.b,b:x.a}))));for(const x of all(PE))ln('  '+x.a+'/'+x.b,run([x]),run([{a:x.b,b:x.a}]))}
