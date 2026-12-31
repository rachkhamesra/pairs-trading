// entry 2.5, one position, exit at the signal-day average, Z measured with the signal-day average and SD. How tight a stop, and other ways out early.
const fs=require('fs'),S=require('./stops.js'),{pairs,st,D,N,E,y25,y26,COST}=S,avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
const unit=(A,B,s,i,x)=>-s*((A.c[x]/A.c[i]-1)-(B.c[x]/B.c[i]-1))*100;
// r: sp stop Z, lag 1 next close / 0 same close, cut: leave if losing after this many sessions, be: once Z is back to this, the stop moves to the signal Z, turn: enter when Z falls back under 2.5
function sim(a,b,z,r,T=N-1){const A=st[a],B=st[b],L=z.lr,Z=z.z,out=[],lag=r.lag??1;let c=null;
 for(let t=1;t<=T;t++){if(!E.ok(L[t]))continue;
  if(c){const g=c.s*(L[t]-c.mu),f=g/c.sd;let how=null;if(r.be&&f<=r.be)c.sp=Math.min(c.sp,Math.abs(c.z));
   if(!E.inFo(A,t)||!E.inFo(B,t))how='left';else if(g<=0)how='target';else if(f>=c.sp)how=c.sp<r.sp?'gave back':'stopped';else if(r.cut&&t-c.i===r.cut&&unit(A,B,c.s,c.i,t)<0)how='cut';else if(t-c.t>=60)how='time';
   if(how){c.end=how==='left'?t-1:t;c.how=how;c.x=how==='left'?t-1:Math.min(t+lag,T);if(how!=='left'&&(!E.inFo(A,c.x)||!E.inFo(B,c.x)))c.x=t;out.push(c);c=null}}
  else{const v=Math.abs(Z[t]),u=Math.abs(Z[t-1]),go=r.turn?u>=2.5&&v<2.5&&v>0&&Math.sign(Z[t])===Math.sign(Z[t-1]):v>=2.5&&u<2.5&&v<r.sp;if(go)c={a,b,t,i:t+lag,s:Math.sign(Z[t]),mu:z.mu[t],sd:(L[t]-z.mu[t])/Z[t],z:Z[t],sp:r.sp}}}
 if(c){c.end=T;c.how='open';c.x=T;out.push(c)}
 return out.filter(c=>c.t<T&&E.inFo(A,c.t)&&E.inFo(B,c.t)&&E.inFo(A,c.t+1)&&E.inFo(B,c.t+1)).map(c=>{c.p=(c.i<=c.x?unit(A,B,c.s,c.i,c.x):0)-COST;c.days=c.end-c.t;c.zx=c.s*(L[c.x]-c.mu)/c.sd;c.zi=c.s*(L[c.i]-c.mu)/c.sd;c.worst=0;for(let k=c.i;k<=c.x;k++)c.worst=Math.min(c.worst,unit(A,B,c.s,c.i,k));return c})}
function stat(t){const A=avg(t.map(e=>e.p)),m={};for(const e of t)(m[D.dates[e.t].slice(0,7)]??=[]).push(e.p);const k=Object.values(m),w=t.filter(e=>e.p>0),l=t.filter(e=>e.p<=0),aw=avg(w.map(e=>e.p)),al=avg(l.map(e=>e.p)),h=q=>t.filter(e=>e.how===q).length/t.length*100,sx=t.filter(e=>e.how==='stopped');
 return {n:t.length,avg:A,se:Math.sqrt(k.reduce((s,v)=>s+v.reduce((x,p)=>x+p-A,0)**2,0)*k.length/(k.length-1))/t.length,win:w.length/t.length*100,need:-al/(aw-al)*100,aw,al,target:h('target'),stop:h('stopped'),other:h('cut')+h('gave back'),time:h('time'),open:h('open'),days:avg(t.map(e=>e.days)),big:t.filter(e=>e.p<=-10).length/t.length*100,zx:avg(sx.map(e=>e.zx)),stopAvg:avg(sx.map(e=>e.p)),zi:avg(t.map(e=>e.zi))}}
const RULES=[['Stop 2.75',{sp:2.75}],['Stop 3 (asked)',{sp:3}],['Stop 3.25',{sp:3.25}],['Stop 3.5 (before)',{sp:3.5}],['Stop 4',{sp:4}],['No stop',{sp:99}],['Stop 3, same-day close',{sp:3,lag:0}],['Stop 3.5, same-day close',{sp:3.5,lag:0}],['Stop 3, cut losers after 5',{sp:3,cut:5}],['Stop 3, cut losers after 10',{sp:3,cut:10}],['Stop 3.5, cut losers after 5',{sp:3.5,cut:5}],['Stop 3.5, cut losers after 10',{sp:3.5,cut:10}],['Stop 3, protect once at 1',{sp:3,be:1}],['Stop 3.5, protect once at 1',{sp:3.5,be:1}],['Wait for turn, stop 3',{sp:3,turn:1}],['Wait for turn, stop 3.5',{sp:3.5,turn:1}]];
const Qs=[];for(const y of ['2025','2026'])for(const m of ['01','04','07','10'])Qs.push(D.dates.findIndex(d=>d>=`${y}-${m}-01`));Qs.push(N);
// quarterly picks ranked on this rule's own finished trades
function own(by){const out=[],q=[];for(let i=0;i<8;i++){const L=[];for(const [k,t] of by){const o=t.filter(c=>c.x<Qs[i]&&c.how!=='open');if(o.length>=3)L.push([avg(o.map(c=>c.p)),k,t])}L.sort((x,y)=>y[0]-x[0]||(x[1]<y[1]?-1:1));const now=L.slice(0,Math.floor(L.length/4)).flatMap(x=>x[2].filter(c=>c.t>=Qs[i]&&c.t<Qs[i+1]));out.push(...now);q.push(avg(now.map(c=>c.p)))}return[out,q]}
module.exports={sim,stat,RULES,own,avg};
if(require.main===module){const only=process.argv[2]==='linked',P=only?pairs.filter(p=>p[2]!=='none'):pairs,pick={},res=[],qi=t=>Qs.findIndex((f,i)=>t>=f&&t<Qs[i+1]);
 if(only)JSON.parse(fs.readFileSync('walk.json')).q.forEach((q,i)=>{for(const x of q.list)(pick[x.a+'|'+x.b]??=new Set()).add(i)});
 const f=(v,x=1)=>v.toFixed(x);
 for(const [n,r] of RULES){const T=[],by=new Map();for(const [a,b] of P){const t=sim(a,b,E.zline(st[a],st[b],N),r);if(only&&t.length)by.set(a+'|'+b,t);for(const c of t)T.push(c)}
  const G={'2024-25':T.filter(c=>c.t<y26),'2026':T.filter(c=>c.t>=y26)};let q=null;if(only){G['linked 25-26']=T.filter(c=>c.t>=y25);G['same picks']=T.filter(c=>pick[c.a+'|'+c.b]?.has(qi(c.t)));[G['own picks'],q]=own(by)}
  console.log(n);for(const [g,t] of Object.entries(G)){const s=stat(t);res.push({n,g,s,...(g==='own picks'?{q}:{})});console.log(' ',g.padEnd(13),'n',s.n,'avg',f(s.avg,2),'se',f(s.se,2),'win',f(s.win),'need',f(s.need),'aw',f(s.aw),'al',f(s.al),'tgt',f(s.target,0),'stop',f(s.stop,0),'other',f(s.other,0),'time',f(s.time,0),'open',f(s.open,0),'days',f(s.days,0),'>10',f(s.big),'| zin',f(s.zi,2),'stop fill Z',f(s.zx,2),'stopAvg',f(s.stopAvg),g==='own picks'?'q '+q.map(v=>f(v,2)).join(' '):'')}
  if(only&&/asked|3, same/.test(n))fs.writeFileSync(/asked/.test(n)?'tight_next.json':'tight_same.json',JSON.stringify(T.filter(c=>c.t>=y25).map(c=>({...c,q:pick[c.a+'|'+c.b]?.has(qi(c.t))||false}))))}
 fs.writeFileSync(`tight_${process.argv[2]}.json`,JSON.stringify(res))}
