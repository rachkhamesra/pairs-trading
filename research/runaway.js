// Buying a ratio that keeps falling (or shorting one that keeps rising): can it be spotted, or cut sooner? Filters use only what is known at the signal close.
// Refused trades are still followed on paper, as with the score rule. 2023 and 2024-26 are separate price sets.
const y3=require('./year2023.js'),ms=require('./minscore.js'),S=require('./stops.js'),{RES}=require('./results_gap.js'),{all,oth}=require('./band2.js'),fs=require('fs'),L=require('../lib/bands.js'),{stat}=y3,Q=y3.Q;
// the same rule code, but entering when the ratio first closes back inside the band
const turn=(()=>{let s=fs.readFileSync(__dirname+'/../lib/bands.js','utf8');const a="Math.abs(z[t])>=r.entry&&Math.abs(z[t-1])<r.entry&&";if(s.split(a).length!==2)throw Error('entry line changed');s=s.replace(a,"Math.abs(z[t-1])>=r.entry&&Math.abs(z[t])<r.entry&&Math.abs(z[t])>.5&&z[t]*z[t-1]>0&&");const m={exports:{}};new Function('module','require',s)(m,f=>require('../lib/'+f.slice(2)));return m.exports.run})();
const R23={};for(const s in y3.D.stocks)R23[s]=y3.D.stocks[s].res.map(r=>y3.d.findIndex(y=>y>=r)).filter(i=>i>=0);
const SETS=[{st:y3.st,d:y3.d,res:R23,on:t=>y3.d[t].startsWith('2023')},{st:S.st,d:S.D.dates,res:RES,on:t=>S.D.dates[t]>='2024'}];
const med=v=>{const a=v.filter(x=>x===x).sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN};
function go(pairs,q={},run=L.run,sets=SETS){const out=[];for(const {st,d,res,on} of sets)for(const x of pairs){const A=st[x.a],B=st[x.b];if(!A||!B)continue;const o=run(A,B,L.calm({...Q,...q},res[x.a],res[x.b]),0),{R,m,sd,z,e50,e100}=o.bands,mv=L.moves(R,60);let pr=null;
 for(const c of o.trades){const t=c.t,s=c.s,y=d[t].slice(0,4);if(on(t)){let lo=1;for(let j=Math.max(0,t-60);j<t;j++)if(s*(R[j]-R[t])>0)lo=0;
  out.push({...c,k:x.a+'/'+x.b,sec:x.sector,y,mo:d[t].slice(0,7),td:d[t],xd:d[c.x],
   after:pr&&pr.how==='stopped'&&pr.s===s?t-pr.end:null,back:pr&&pr.how==='stopped'&&pr.s===s&&(()=>{for(let j=pr.end;j<t;j++)if(s*z[j]<=0)return 1;return 0})(),
   // how far the 20-session average and the 50 EMA moved against the trade, in SDs of the band
   sl:s*(m[t]-m[t-10])/sd[t],es:s*(e50[t]-e50[t-20])/sd[t],ext:lo,day:s*mv.x[t],wd:sd[t]/m[t]*100*Q.stop,wr:sd[t]/med([...sd.slice(Math.max(0,t-120),t)]),
   both:s*(R[t]-e50[t])>0&&s*(e50[t]-e100[t])>0})}pr=c}}return out}
module.exports={go,turn,SETS};
if(require.main===module){const cur=y3.cur,f=(v,n=2)=>v==null||v!==v?'-':v.toFixed(n),by={};for(const c of ms.L)by[c.k+c.td]=c.v;const ok=c=>{const v=by[c.k+c.td];return v==null||v>=4};
 const sh=(n,q)=>{const s=stat(q);console.log('  '+n.padEnd(46),String(q.length).padStart(5),q.length>1?`${f(100*q.filter(c=>c.p>0).length/q.length,0)}% ${f(s.avg)} ±${f(s.se)} worst ${f(Math.min(...q.map(c=>c.p)),1)} >10 ${q.filter(c=>c.p<-10).length} |`:'',...['2023','2024','2025','2026'].map(y=>{const z=q.filter(c=>c.y===y);return z.length?f(stat(z).avg)+'('+z.length+')':'-'}))};
 const base=go(cur),O=go(oth,{},L.run,[SETS[1]]),live=base.filter(ok);
 const F=[['after a stop, same way, within 10',c=>c.after!=null&&c.after<=10],['after a stop, same way, within 20',c=>c.after!=null&&c.after<=20],['after a stop, same way, within 40',c=>c.after!=null&&c.after<=40],['after a stop, same way, not back at average since',c=>c.after!=null&&!c.back],
  ['average moved 2+ SD against in 10',c=>c.sl>=2*1],['average moved 1.5+ SD against in 10',c=>c.sl>=1.5],['average moved 1+ SD against in 10',c=>c.sl>=1],['50 EMA moved 1+ SD against in 20',c=>c.es>=1],['50 EMA moved 2+ SD against in 20',c=>c.es>=2],['60-session extreme',c=>c.ext],['against both 50 and 100 EMA',c=>c.both],['signal day 2+ SD move',c=>c.day>=2],['bands 1.5x their usual width',c=>c.wr>=1.5],['stop over 6% away',c=>c.wd>=6],['stop over 8% away',c=>c.wd>=8]];
 for(const [n,q] of [['LIST, every trade',base],['LIST, score rule on',live],['OTHER SAME-SECTOR',O]]){console.log(n);sh('all',q);for(const [m,g] of F){sh('REFUSED '+m,q.filter(g));sh('   kept',q.filter(c=>!g(c)))}}
 console.log('ENTRY AND STOP CHANGES, list, every trade | other');const wt=go(cur,{},turn);sh('wait for the turn',wt);sh('  other pairs',go(oth,{},turn,[SETS[1]]));for(const k of [2.5,3]){sh('stop '+k,go(cur,{stop:k}))}
 const V=base.filter(c=>c.k==='VOLTAS/BLUESTARCO'&&c.td>'2026-08');for(const c of V)console.log(c.td,f(c.p),'| flagged by:',F.filter(x=>x[1](c)).map(x=>x[0]).join('; '));console.log('turn:',wt.filter(c=>c.k==='VOLTAS/BLUESTARCO'&&c.td>'2026-08').map(c=>c.td+' '+f(c.p)+' '+c.how).join(', '))}
