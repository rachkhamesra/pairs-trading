// Every pair inside three groups of banks, on the live rule. SBI is in both the PSU and the large-cap group.
const {go}=require('./trendhold.js'),{stat}=require('./regime.js'),e=c=>c.e50===true,LIVE={hold:e,stop:c=>e(c)?4:3,trail:1};
const [psu,large,mid]=require('../config/tested.json').filter(x=>/bank/i.test(x.t)).map(x=>x.stocks),G={psu,large,mid};
// a pair already on the page's list keeps the order it has there
const cfg=require('../config/pairs.json'),on=(a,b)=>cfg.find(x=>x.a===a&&x.b===b||x.a===b&&x.b===a),all=g=>G[g].flatMap((a,i)=>G[g].slice(i+1).map(b=>{const l=on(a,b);return{a:l?l.a:a,b:l?l.b:b,sector:g,listed:!!l}}));
const run=L=>go(L,LIVE),flip=L=>L.map(x=>({...x,a:x.b,b:x.a}));
module.exports={G,all,run,flip,stat};
if(require.main===module){const f=(v,d=2)=>v==null||v!==v?'-':v.toFixed(d),ln=(n,q)=>{const s=stat(q);return n.padEnd(32)+[s.n,f(s.win,0)+'%',f(s.avg),'±'+f(s.se),'tot',f(s.tot,1),'worst',q.length?f(Math.min(...q.map(c=>c.p)),1):'-','|',['2024','2025','2026'].map(y=>f(stat(q.filter(c=>c.y===y)).avg)).join(' ')].join(' ')};
 for(const g in G){const L=all(g),q=run(L),r=run(flip(L));console.log('\n'+ln(g+' all '+L.length,q));console.log(ln('   ratio the other way up',r));
  if(g==='psu'){const k=new Set(L.filter(x=>x.listed).map(x=>x.a+'/'+x.b));console.log(ln('   on the list '+k.size,q.filter(c=>k.has(c.k))));console.log(ln('   left out',q.filter(c=>!k.has(c.k))));for(const s of ['SBIN','BANKINDIA','MAHABANK'])console.log(ln('   with '+s,q.filter(c=>c.k.split('/').includes(s))))}
  if(g==='mid')for(const s of G.mid)console.log(ln('   with '+s,q.filter(c=>c.k.split('/').includes(s))));
  if(g==='large')for(const s of G.large)console.log(ln('   with '+s,q.filter(c=>c.k.split('/').includes(s))));
  for(const x of L){const k=x.a+'/'+x.b,t=q.filter(c=>c.k===k),u=r.filter(c=>c.k===x.b+'/'+x.a);console.log(ln((x.listed?' * ':'   ')+k,t),'| other way',f(stat(u).tot,1))}}}
