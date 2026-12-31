#!/usr/bin/env node
/* How much of the "Which pairs reverted most" list is luck. Run by hand on a built page: node pair_replay.js [site/index.html] [year] [shuffles]
   It writes config/pair_replay.json, which the Sectors > Pairs view shows. It uses the page's own engine and data, so it tests exactly what the list does.
   1. Shuffles: the sessions from 61 before the year to its end are put in a random order, the same order for every stock. Volatility and the links between stocks stay, any pull back to an average goes.
      Only stocks priced on every one of those sessions are used, in the actual year too.
   2. Carry-over: how the pairs with a clean record the year before did in the year. */
const fs=require('fs'),os=require('os'),path=require('path'),{Worker,isMainThread,workerData,parentPort}=require('worker_threads'),E=require('../lib/sector_engine.js');
const file=process.argv[2]||path.join(__dirname,'data_2026-12-30.html'),YEAR=process.argv[3]||'2026',REPS=+(process.argv[4]||48),KINDS=['factor','sector','none'];
function load(file){const h=fs.readFileSync(file,'utf8'),part=id=>{const a=h.indexOf('>',h.indexOf(`<script id="${id}"`))+1;return JSON.parse(h.slice(a,h.indexOf('</script>',a)))},D=part('data'),X=part('sector-data'),N=D.dates.length,st={};
 for(const s of X.pairs.fo)if(D.stocks[s]){const a=JSON.parse(D.stocks[s].a);st[s]=E.stock({c:a.c,h:a.c,l:a.c,dq:[],oi:a.oi})}
 const has={};for(const [f,,L] of X.pairs.factors)for(const s of L)(has[s]??=new Set()).add(f);
 const kind=(a,b)=>X.groups[a]&&X.groups[a]===X.groups[b]?'sector':[...(has[a]||[])].some(f=>has[b]?.has(f))?'factor':'none',from=D.dates.findIndex(d=>d.slice(0,4)===YEAR),to=D.dates.findLastIndex(d=>d.slice(0,4)===YEAR);
 return {D,N,st,kind,from,to}}
const pairsOf=(L,kind)=>L.flatMap((a,i)=>L.slice(i+1).map(b=>[a,b,kind(a,b)]));
function clean3(map,P,N,from,to){const o={factor:0,sector:0,none:0};for(const [a,b,k] of P){const r=E.reverts(map[a],map[b],N,from,to,to);if(r.closed>=3&&!r.failed)o[k]++}return o}
function setup(){const W=load(file),lo=W.from-61,L=Object.keys(W.st).filter(s=>{for(let t=lo-1;t<=W.to;t++)if(!E.ok(W.st[s].c[t]))return false;return true});return {...W,lo,L,P:pairsOf(L,W.kind)}}
if(!isMainThread){const {st,N,from,to,lo,L,P}=setup();let r=workerData.seed*7919+1;const rnd=()=>{r=r+0x6D2B79F5|0;let t=Math.imul(r^r>>>15,1|r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 for(let q=0;q<workerData.reps;q++){const ix=Array.from({length:to-lo+1},(_,i)=>lo+i);for(let i=ix.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[ix[i],ix[j]]=[ix[j],ix[i]]}
  const m={};for(const s of L){const S=st[s],c=new Float64Array(N).fill(NaN);c[lo-1]=S.c[lo-1];for(let t=lo;t<=to;t++)c[t]=c[t-1]*(1+S.ret[ix[t-lo]]);m[s]={c,oi:S.oi}}parentPort.postMessage(clean3(m,P,N,from,to))}
}else{const W=setup(),{D,N,st,kind,from,to,P}=W,k=Math.min(os.cpus().length,4),runs=[],actual=clean3(st,P,N,from,to);
 Promise.all(Array.from({length:k},(_,i)=>new Promise((ok,no)=>{const w=new Worker(__filename,{argv:process.argv.slice(2),workerData:{seed:i+1,reps:Math.floor(REPS/k)+(i<REPS%k?1:0)}});w.on('message',m=>runs.push(m));w.on('error',no);w.on('exit',ok)}))).then(()=>{
  const c={};for(const g of KINDS){const v=runs.map(r=>r[g]).sort((a,b)=>a-b);c[g]={actual:actual[g],mean:+(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1),lo:v[0],hi:v.at(-1),as_many:v.filter(x=>x>=actual[g]).length}}
  const before=String(YEAR-1),f0=D.dates.findIndex(d=>d.slice(0,4)===before),all={n:0,c:0,f:0},good={n:0,c:0,f:0,pairs:0},add=(o,r)=>{o.n+=r.closed+r.failed;o.c+=r.closed;o.f+=r.failed};
  for(const [a,b,g] of pairsOf(Object.keys(st),kind)){if(g==='none')continue;const p=E.reverts(st[a],st[b],N,f0,from-1,from-1),q=E.reverts(st[a],st[b],N,from,to,to);if(!p.n)continue;add(all,q);if(p.closed>=3&&!p.failed){good.pairs++;add(good,q)}}
  const out={year:YEAR,asof:D.dates[to],shuffles:runs.length,stocks:W.L.length,clean3:c,after:{from:before,to:YEAR,good:{pairs:good.pairs,n:good.n,closed:+(good.c/good.n*100).toFixed(1)},all:{n:all.n,closed:+(all.c/all.n*100).toFixed(1)}}};
  fs.writeFileSync(path.join(__dirname,'config','pair_replay.json'),JSON.stringify(out,null,1)+'\n');console.log(JSON.stringify(out,null,1))})}
