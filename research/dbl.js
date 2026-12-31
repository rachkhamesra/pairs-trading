// double up at Z 3 (stop 3.5), and/or hold to Z -1.5 on the other side. Signal at close t, every fill at the next close.
const fs=require('fs'),S=require('./stops.js'),{pairs,st,D,N,E,y25,y26,COST}=S,avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
const unit=(A,B,s,i,x)=>-s*((A.c[x]/A.c[i]-1)-(B.c[x]/B.c[i]-1))*100;
// r: {add: Z to add at (0 none), out: Z to leave at (0 or -1.5), roll: use the moving Z, days}
function sim(a,b,z,r,T=N-1){const A=st[a],B=st[b],L=z.lr,out=[],en=2.5,sp=3.5;let c=null;
 for(let t=1;t<=T;t++){if(!E.ok(L[t]))continue;
  if(c){const g=c.s*(L[t]-c.mu),f=g/c.sd,q=r.roll?c.s*z.z[t]:f;if(c.zero==null&&g<=0)c.zero=t;let how=null;
   if(!E.inFo(A,t)||!E.inFo(B,t))how='left';else if(r.out===0?g<=0:q<=r.out)how='target';else if(q>=sp)how='stopped';else if(t-c.t>=r.days)how='time';
   if(how){c.end=how==='left'?t-1:t;c.how=how;c.x=how==='left'?t-1:Math.min(t+1,T);if(how!=='left'&&(!E.inFo(A,c.x)||!E.inFo(B,c.x)))c.x=t;out.push(c);c=null}
   else if(r.add&&c.j==null&&q>=r.add&&t+1<=T)c.j=t+1}
  else if(Math.abs(z.z[t])>=en&&Math.abs(z.z[t-1])<en&&Math.abs(z.z[t])<sp){const s=Math.sign(z.z[t]);c={a,b,t,s,mu:z.mu[t],sd:(L[t]-z.mu[t])/z.z[t],z:z.z[t]};if(r.add&&Math.abs(c.z)>=r.add)c.j=t+1}}
 if(c){c.end=T;c.how='open';c.x=T;out.push(c)}
 return out.filter(c=>c.t<T&&E.inFo(A,c.t)&&E.inFo(B,c.t)&&E.inFo(A,c.t+1)&&E.inFo(B,c.t+1)).map(c=>{c.i=c.t+1;c.p1=unit(A,B,c.s,c.i,c.x)-COST;c.u=1;c.p2=0;if(c.j!=null&&c.j<=c.x&&E.inFo(A,c.j)&&E.inFo(B,c.j)&&!(c.j===c.x&&c.how!=='open'&&c.j>c.i&&0)){c.u=2;c.p2=unit(A,B,c.s,c.j,c.x)-COST}else c.j=null;c.p=c.p1+c.p2;
  c.worst=0;for(let k=c.i;k<=c.x;k++)c.worst=Math.min(c.worst,unit(A,B,c.s,c.i,k)+(c.u===2&&k>=c.j?unit(A,B,c.s,c.j,k):0));c.days=c.end-c.t;return c})}
function stat(t){const A=avg(t.map(e=>e.p)),m={};for(const e of t)(m[D.dates[e.t].slice(0,7)]??=[]).push(e);const k=Object.values(m),cl=f=>{const M=avg(t.map(f));return Math.sqrt(k.reduce((s,v)=>s+v.reduce((x,e)=>x+f(e)-M,0)**2,0)*k.length/(k.length-1))/t.length};const w=t.filter(e=>e.p>0),l=t.filter(e=>e.p<=0),d=t.filter(e=>e.u===2),h=q=>t.filter(e=>e.how===q).length/t.length*100;
 return {n:t.length,avg:A,se:cl(e=>e.p),per:t.reduce((s,e)=>s+e.p,0)/t.reduce((s,e)=>s+e.u,0),win:w.length/t.length*100,aw:avg(w.map(e=>e.p)),al:avg(l.map(e=>e.p)),target:h('target'),stop:h('stopped'),time:h('time'),open:h('open'),days:avg(t.map(e=>e.days)),big:t.filter(e=>e.p<=-10).length/t.length*100,big20:t.filter(e=>e.p<=-20).length/t.length*100,sd:Math.sqrt(avg(t.map(e=>(e.p-A)**2))),added:d.length/t.length*100}}
const seOf=(t,f)=>{const m={};for(const e of t)(m[D.dates[e.t].slice(0,7)]??=[]).push(f(e));const M=avg(t.map(f)),k=Object.values(m);return Math.sqrt(k.reduce((s,v)=>s+v.reduce((x,p)=>x+p-M,0)**2,0)*k.length/(k.length-1))/t.length};
const RULES=[['Plain: exit at average',{add:0,out:0}],['Double at 3, exit at average',{add:3,out:0}],['Plain, hold to 1.5 other side',{add:0,out:-1.5}],['Double at 3, hold to 1.5 other side',{add:3,out:-1.5}]];
module.exports={sim,stat,RULES,seOf,avg};
if(require.main===module){const only=process.argv[2]==='linked',P=only?pairs.filter(p=>p[2]!=='none'):pairs,Z=new Map(),pick={};
 if(only)for(const q of JSON.parse(fs.readFileSync('walk.json')).q)for(const x of q.list)(pick[x.a+'|'+x.b]??=new Set()).add(q.n);
 const qn=t=>{const d=D.dates[t];return d.slice(0,4)+' Q'+(Math.floor((+d.slice(5,7)-1)/3)+1)},res=[];
 for(const roll of [false,true])for(const [n,r] of RULES){const T=[];for(const [a,b,k] of P)for(const c of sim(a,b,E.zline(st[a],st[b],N),{...r,roll,days:60}))T.push({...c,k});
  const G={'2024-25':T.filter(c=>c.t<y26),'2026':T.filter(c=>c.t>=y26)};if(only)G['picked 25-26']=T.filter(c=>pick[c.a+'|'+c.b]?.has(qn(c.t))),G['linked 25-26']=T.filter(c=>c.t>=y25);
  console.log((roll?'MOVING ':'FROZEN ')+n);for(const [g,t] of Object.entries(G)){const s=stat(t),d=t.filter(c=>c.u===2);const f=(v,x=1)=>v.toFixed(x);
   const add=d.length?{n:d.length,avg:avg(d.map(c=>c.p2)),se:seOf(d,c=>c.p2),win:d.filter(c=>c.p2>0).length/d.length*100,target:d.filter(c=>c.how==='target').length/d.length*100,stop:d.filter(c=>c.how==='stopped').length/d.length*100}:null;
   // trades that got back to the average: what holding on past the next close added
   const ze=r.out<0?t.filter(c=>c.zero!=null&&c.zero+1<=c.x):[],ex=ze.map(c=>({t:c.t,v:unit(st[c.a],st[c.b],c.s,c.i,c.x)-unit(st[c.a],st[c.b],c.s,c.i,Math.min(c.zero+1,N-1)),how:c.how,b:unit(st[c.a],st[c.b],c.s,c.i,Math.min(c.zero+1,N-1))}));
   const hold=ex.length?{n:ex.length,avg:avg(ex.map(e=>e.v)),se:seOf(ex,e=>e.v),reach:ex.filter(e=>e.how==='target').length/ex.length*100,stop:ex.filter(e=>e.how==='stopped').length/ex.length*100,better:ex.filter(e=>e.v>0).length/ex.length*100}:null;
   res.push({roll,n,g,s,add,hold});console.log(' ',g.padEnd(13),'n',s.n,'avg',f(s.avg,2),'se',f(s.se,2),'per unit',f(s.per,2),'win',f(s.win,0),'aw',f(s.aw),'al',f(s.al),'tgt',f(s.target,0),'stop',f(s.stop,0),'time',f(s.time,0),'open',f(s.open,0),'days',f(s.days,0),'>10',f(s.big,0),'>20',f(s.big20,1),'sd',f(s.sd),'added',f(s.added,0),add?`| ADD n ${add.n} avg ${f(add.avg,2)} se ${f(add.se,2)} win ${f(add.win,0)} tgt ${f(add.target,0)} stop ${f(add.stop,0)}`:'',hold?`| HOLD n ${hold.n} extra ${f(hold.avg,2)} se ${f(hold.se,2)} reach ${f(hold.reach,0)} stop ${f(hold.stop,0)} better ${f(hold.better,0)}`:'')}
  if(only&&!roll)fs.writeFileSync('dbl_t'+RULES.findIndex(x=>x[0]===n)+'.json',JSON.stringify(T.map(c=>({...c,q:pick[c.a+'|'+c.b]?.has(qn(c.t))||false}))))}
 fs.writeFileSync(`dbl_${process.argv[2]}.json`,JSON.stringify(res))}
