// Does the 1 to 10 score of a pair say anything about its later trades? And how would the best pairs have done, picked with hindsight or only on what was known?
const {go,oth:all}=require('./trendhold.js'),{stat}=require('./regime.js'),{D}=require('./stops.js'),{score,light}=require('../lib/tests.js'),e=c=>c.e50===true,LIVE={hold:e,stop:c=>e(c)?4:3.5,trail:1};
const cur=require('../config/pairs.json').filter(x=>!x.watch),key=x=>x.a+'/'+x.b,Y=['2024','2025','2026'],yr=c=>c.y,oth=all.filter(x=>!cur.some(y=>y.a===x.a&&y.b===x.b||y.a===x.b&&y.b===x.a));
// scores of every pair from trades closed before a date
function scores(L,Q,cut){const m=new Map(L.map(x=>[key(x),[]]));for(const c of Q)if(c.how!=='open'&&D.dates[c.x]<cut)m.get(c.k).push(c);return[...m].map(([k,t])=>{const s=score(t,yr);return{k,n:t.length,v:s&&s.v,raw:s?s.q.reduce((a,b)=>a+b,0):-1}}).filter(x=>x.v!=null).sort((a,b)=>b.raw-a.raw||(a.k<b.k?-1:1))}
const inn=(Q,K,y)=>{const S=new Set(K.map(x=>x.k));return Q.filter(c=>S.has(c.k)&&(!y||y.includes(c.y)))};
// closed trades by month of exit: total, deepest fall, worst months
function months(q){const m={};for(const c of q)if(c.how!=='open'){const k=D.dates[c.x].slice(0,7);m[k]=(m[k]||0)+c.p}let r=0,p=0,d=0,at='';for(const k of Object.keys(m).sort()){r+=m[k];p=Math.max(p,r);if(r-p<d){d=r-p;at=k}}return{m,d,at}}
module.exports={cur,oth,LIVE,scores,inn,months,go,stat,light,Y};
if(require.main===module){const f=(v,d=2)=>v==null||v!==v?'-':v.toFixed(d),s1=q=>{const s=stat(q);return`${s.n} ${f(s.win,0)}% ${f(s.avg)} ±${f(s.se)}`};
 for(const [n,L] of [['LIST '+cur.length,cur],['OTHER SAME-SECTOR '+oth.length,oth]]){const Q=go(L,LIVE);console.log('\n'+n);
  for(const [cut,nx] of [['2025-01-01',['2025']],['2025-01-01',['2025','2026']],['2026-01-01',['2026']]]){const R=scores(L,Q,cut),o=[];for(const c of ['g','am','r']){const K=R.filter(x=>light(x.v)===c);o.push(`${c}(${K.length}) ${s1(inn(Q,K,nx))}`)}const K=R.slice(0,10);console.log('known before',cut,'then',nx.join('+'),'|',o.join(' | '),'| top10',s1(inn(Q,K,nx)))}
  const R=scores(L,Q,'2099');console.log('now: hist',Array.from({length:10},(_,i)=>R.filter(x=>x.v===i+1).length).join(' '),'unscored',L.length-R.length);
  const T=R.slice(0,10);console.log('hindsight top10',T.map(x=>x.k+' '+x.v).join(', '));
  for(const [m,K] of [['hindsight top10',T],['hindsight green',R.filter(x=>light(x.v)==='g')],['all',R],['red',R.filter(x=>light(x.v)==='r')]]){const q=inn(Q,K),M=months(q);console.log(m,K.length,s1(q),'|',Y.map(y=>s1(q.filter(c=>c.y===y))).join(' | '),'fall',f(M.d,0),M.at,'worst months',Object.entries(M.m).sort((a,b)=>a[1]-b[1]).slice(0,4).map(x=>x[0]+' '+f(x[1],0)).join(', '),'losing months',Object.values(M.m).filter(v=>v<0).length+'/'+Object.keys(M.m).length)}
  if(L===cur)for(const k of ['GODREJCP/DABUR','NTPC/POWERGRID','BAJAJ-AUTO/EICHERMOT','TVSMOTOR/HEROMOTOCO','HDFCBANK/AXISBANK'])console.log(k,R.find(x=>x.k===k)?.v)}}
