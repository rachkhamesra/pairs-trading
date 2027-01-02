// The second band on the page: in at 2.95, stop at 4 for every trade. Runs the page's own engine; verify25.py recounts it from prices.
const fs=require('fs'),{run,calm}=require('../lib/bands.js'),{st,D}=require('./stops.js'),{RES}=require('./results_gap.js'),{stat}=require('./regime.js'),{oth}=require('./trendhold.js');
const J=f=>JSON.parse(fs.readFileSync(__dirname+'/../config/'+f)),{alt,...Q}=J('rules.json'),cur=J('pairs.json').filter(x=>!x.watch),from=D.dates.findIndex(d=>d>=Q.from),B={...Q,...alt};
const all=(L,q)=>L.flatMap(x=>run(st[x.a],st[x.b],calm(q,RES[x.a],RES[x.b]),from).trades.map(c=>({...c,k:x.a+'/'+x.b,y:D.dates[c.t].slice(0,4),mo:D.dates[c.t].slice(0,7)})));
const V=[['1.95 band (stop 3.5, or 4 with the 50 EMA)',Q],['2.95 band, stop 4 for every trade',B],['1.95 band, stop 4 for every trade',{...Q,stop:4}],['1.95 band, stop 3 (4 with the 50 EMA), the rule before',{...Q,stop:3}]];
module.exports={V,all,cur,oth,stat};
if(require.main===module)for(const [n,L] of [['LIST',cur],['OTHER SAME-SECTOR',oth]])for(const [m,q] of V){const t=all(L,q),s=stat(t);console.log(n,m,s.n,s.win.toFixed(0)+'%',s.avg.toFixed(3),'±'+s.se.toFixed(2),'worst',Math.min(...t.map(c=>c.p)).toFixed(1),['2024','2025','2026'].map(y=>{const z=stat(t.filter(c=>c.y===y));return z.avg.toFixed(2)+'('+z.n+')'}).join(' '))}
