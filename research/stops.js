// entry / stop / time-limit rules on every pair. Signal at close t, act at close t+1, for entries and every kind of exit.
const R=require('./rank.js'),{rows,st,D,X,N,E}=R,COST=.3;
const shared=(a,b)=>X.pairs.factors.some(g=>g[2].includes(a)&&g[2].includes(b)),kin=(a,b)=>X.groups[a]&&X.groups[a]===X.groups[b]?'sector':shared(a,b)?'factor':'none';
const y=k=>D.dates.findIndex(d=>d.startsWith(k)),y25=y('2025'),y26=y('2026');
// rule: {en entry Z, zs rolling-Z stop, fz stop on Z with the average and SD frozen at the signal, pc loss stop %, days}
function sim(a,b,z,r,from,to,T){const A=st[a],B=st[b],L=z.lr,out=[];let c=null;
 for(let t=1;t<=T;t++){if(!E.ok(L[t]))continue;
  if(c){const g=c.s*(L[t]-c.mu);let how=null;if(!E.inFo(A,t)||!E.inFo(B,t))how='left';else if(g<=0)how='reverted';else if(t>c.t&&r.zs&&c.s*z.z[t]>=r.zs)how='stopped';else if(r.fz&&g/c.sd>=r.fz)how='stopped';else if(r.pc&&t>c.t+1&&pnl(A,B,c,t)<=-r.pc)how='stopped';else if(t-c.t>=r.days)how='time';
   if(how){c.end=how==='left'?t-1:t;c.how=how;c.x=how==='left'?t-1:Math.min(t+1,T);if(how!=='left'&&(!E.inFo(A,c.x)||!E.inFo(B,c.x)))c.x=t;out.push(c);c=null}}
  else if(Math.abs(z.z[t])>=r.en&&Math.abs(z.z[t-1])<r.en){if(Math.abs(z.z[t])>=(r.zs||r.fz||1e9))continue;const s=Math.sign(z.z[t]);c={t,s,mu:z.mu[t],sd:(L[t]-z.mu[t])/z.z[t],z:z.z[t],a,b}}}
 if(c){c.end=T;c.how='open';c.x=T;out.push(c)}
 return out.filter(c=>c.t>=from&&c.t<=to&&c.t<T&&E.inFo(A,c.t)&&E.inFo(B,c.t)&&E.inFo(A,c.t+1)&&E.inFo(B,c.t+1)).map(c=>{const i=c.t+1;c.p=-COST;c.worst=0;c.days=c.end-c.t;if(i<=c.x&&E.inFo(A,i)&&E.inFo(B,i)){for(let j=i;j<=c.x;j++)c.worst=Math.min(c.worst,pnl(A,B,c,j));c.p=pnl(A,B,c,c.x)-COST}return c})}
const pnl=(A,B,c,j)=>{const i=c.t+1;return -c.s*((A.c[j]/A.c[i]-1)-(B.c[j]/B.c[i]-1))*100};
const names=Object.keys(st),pairs=[];for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++)pairs.push([names[i],names[j],kin(names[i],names[j])]);
const RULES=[['2.0, no stop',{en:2,days:60}],['2.0, stop 3',{en:2,zs:3,days:60}],['2.0, stop 3.5',{en:2,zs:3.5,days:60}],['2.0, stop 4',{en:2,zs:4,days:60}],['2.5, no stop',{en:2.5,days:60}],['2.5, stop 3  <- asked',{en:2.5,zs:3,days:60}],['2.5, stop 3.5',{en:2.5,zs:3.5,days:60}],['2.5, stop 4',{en:2.5,zs:4,days:60}],['2.5, frozen stop 3.5',{en:2.5,fz:3.5,days:60}],['2.5, frozen stop 4',{en:2.5,fz:4,days:60}],['2.5, loss stop 5%',{en:2.5,pc:5,days:60}],['2.5, loss stop 10%',{en:2.5,pc:10,days:60}],['2.5, no stop, 20 days',{en:2.5,days:20}],['2.5, stop 3, 20 days',{en:2.5,zs:3,days:20}],['3.0, no stop',{en:3,days:60}]];
module.exports={sim,pairs,RULES,st,D,N,E,y25,y26,COST,kin,names,X};
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
function stat(t){const w=t.filter(e=>e.p>0),l=t.filter(e=>e.p<=0),m={};for(const e of t){const k=D.dates[e.t].slice(0,7);(m[k]??=[]).push(e.p)}const all=avg(t.map(e=>e.p)),k=Object.values(m),se=Math.sqrt(k.reduce((s,v)=>s+v.reduce((x,p)=>x+p-all,0)**2,0)*k.length/(k.length-1))/t.length,h=q=>(t.filter(e=>e.how===q).length/t.length*100);
 return {n:t.length,avg:all,se,win:w.length/t.length*100,aw:avg(w.map(e=>e.p)),al:avg(l.map(e=>e.p)),rev:h('reverted'),stop:h('stopped'),time:h('time'),open:h('open'),stopAvg:avg(t.filter(e=>e.how==='stopped').map(e=>e.p)),days:avg(t.map(e=>e.days)),months:k.length,pos:k.filter(v=>avg(v)>0).length,big:t.filter(e=>e.p<=-10).length/t.length*100}}
module.exports.stat=stat;
if(require.main===module){const only=process.argv[2]==='linked',P=only?pairs.filter(p=>p[2]!=='none'):pairs,res={};const acc=RULES.map(()=>[[],[]]);
 for(const [a,b] of P){const z=E.zline(st[a],st[b],N);RULES.forEach(([n,r],i)=>{for(const c of sim(a,b,z,r,0,y26-1,y26-1))acc[i][0].push(c);for(const c of sim(a,b,z,r,y26,N-1,N-1))acc[i][1].push(c)})}
 for(const q of [0,1]){console.log(process.argv[2],q?'2026':'2024-25');RULES.forEach(([n],i)=>{const s=stat(acc[i][q]),f=(v,d=1)=>v.toFixed(d).padStart(7);console.log(n.padEnd(24),'n',String(s.n).padStart(7),'avg',f(s.avg,2),'se',f(s.se,2),'win%',f(s.win,0),'avgW',f(s.aw),'avgL',f(s.al),'rev%',f(s.rev,0),'stop%',f(s.stop,0),'stopAvg',f(s.stopAvg),'time%',f(s.time,0),'open%',f(s.open,0),'days',f(s.days,0),'loss>10%',f(s.big,0),'months+',s.pos+'/'+s.months)})}
 // does a pair keep going after it first reaches level k? move in the direction of the stretch, from the next close, no costs
 console.log('after first reaching Z, further widening over h sessions (+ = trend continues), next-close start');
 for(const [lab,f,t] of [['2024-25',0,y26-1],['2026',y26,N-1]])for(const k of [2,2.5,3,3.5,4]){const v={5:{},10:{},20:{},40:{}};let n=0;for(const [a,b] of P){const z=E.zline(st[a],st[b],N),L=z.lr;for(let i=Math.max(1,f);i<=t;i++)if(Math.abs(z.z[i])>=k&&Math.abs(z.z[i-1])<k&&E.inFo(st[a],i)&&E.inFo(st[b],i)){n++;for(const h of [5,10,20,40])if(i+1+h<=t&&E.ok(L[i+1+h]))(v[h][D.dates[i].slice(0,7)]??=[]).push(Math.sign(z.z[i])*(L[i+1+h]-L[i+1])*100)}}
  console.log(lab,'Z',k,'n',n,[5,10,20,40].map(h=>{const m=Object.values(v[h]),t=m.flat(),A=avg(t),se=Math.sqrt(m.reduce((s,q)=>s+q.reduce((x,p)=>x+p-A,0)**2,0)*m.length/(m.length-1))/t.length;return `${h}d ${A.toFixed(2)} (se ${se.toFixed(2)})`}).join('  '))}}
