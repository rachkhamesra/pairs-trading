// Trades with the ratio's trend, held to the far band instead of the average. Live rule otherwise: in at 1.95, stop fixed at 3 on the entry day, results rule, 0.3% cost, 70 pairs.
// e50: with trend when the ratio is above its 50 EMA (buying it) or below (shorting it). cross: with trend when the 50 EMA is above the 100 EMA (buying) or below (shorting). Known at the signal close.
const fs=require('fs'),{st,D}=require('./stops.js'),{near,bands,unit,ema}=require('../lib/bands.js'),{stat}=require('./regime.js'),{RES}=require('./results_gap.js'),{oth}=require('./review.js'),E=require('../lib/sector_engine.js'),dt=D.dates,N=dt.length,T=N-1;
const cur=JSON.parse(fs.readFileSync(__dirname+'/../config/pairs.json'));
// trail: once the ratio has closed past the average, leave when it gives back that many SDs. mode fix: from its best close since, in SDs of the day it crossed; roll: in today's SDs; z: the Z-score itself; avg: only when it is that far back on the wrong side of the average. cap: still out at the far band
// stop(c): SDs from the entry day's average. hold(c): hold this trade to the far band? only(c): take it at all?
function sim(a,b,{hold=()=>false,only=()=>true,stop=()=>3,be=false,trail=0,mode='fix',cap=true}={}){const A=st[a],B=st[b],{R,m,sd,z}=bands(A,B,20),e50=ema(R,50),e100=ema(R,100),g=near(RES[a],RES[b],5,5),both=t=>E.inFo(A,t)&&E.inFo(B,t),out=[];let c=null;
 for(let t=20;t<=T;t++){if(R[t]!==R[t])continue;if(c){
   if(t===c.i){if(both(t)&&c.s*z[t]>=c.st){c=null;continue}c.lv=m[t]+c.s*c.st*sd[t]}
   const q=c.s*z[t];if(c.h&&q<=0&&!c.mid){c.mid=t;c.best=R[t];c.bz=q;c.tsd=sd[t];if(be)c.lv=R[c.i]}
   if(c.mid){if(c.s*(R[t]-c.best)<0)c.best=R[t];c.bz=Math.min(c.bz,q)}
   const tr=trail&&c.mid&&(mode==='z'?q-c.bz>=trail:mode==='avg'?q>=trail:c.s*(R[t]-c.best)>=trail*(mode==='roll'?sd[t]:c.tsd));
   const how=!both(t)?'left':q<=(c.h?(cap?-1.95:-1e9):0)?'target':c.s*(R[t]-c.lv)>=0?'stopped':tr?'trail':null;if(!how)continue;c.how=how;c.end=how==='left'?t-1:t;c.x=how==='left'?t-1:Math.min(t+1,T);if(how!=='left'&&!both(c.x))c.x=t;out.push(c);c=null}
  else if(Math.abs(z[t])>=1.95&&Math.abs(z[t-1])<1.95&&Math.abs(z[t])<2.5&&!g(t+1)){const s=Math.sign(z[t]),w=(x,y)=>x===x&&y===y?-s*(x-y)>0:null,k={t,i:t+1,s,lv:m[t]+s*3*sd[t],e50:w(R[t],e50[t]),cross:w(e50[t],e100[t])};if(!only(k))continue;k.h=hold(k);k.st=stop(k);k.lv=m[t]+s*k.st*sd[t];c=k}}
 if(c){c.how='open';c.end=c.x=T;out.push(c)}
 return out.filter(c=>c.t<T&&both(c.t)&&both(c.t+1)).map(c=>({...c,k:a+'/'+b,p:unit(A,B,c.s,c.i,c.x)-.3,days:c.end-c.t,y:dt[c.t].slice(0,4),mo:dt[c.t].slice(0,7)}))}
const go=(L,o)=>L.flatMap(x=>sim(x.a,x.b,o)),F=[['With the 50 EMA',c=>c.e50===true],['50 EMA and 100 EMA agree with the trade',c=>c.cross===true],['Both',c=>c.e50===true&&c.cross===true]];
module.exports={sim,go,F,cur,oth};
if(require.main===module){const f=(v,d=2)=>v==null||v!==v?'-':v.toFixed(d),sh=(n,q)=>{const s=stat(q),p=q.map(c=>c.p);console.log(n.padEnd(58),s.n,f(s.win,0)+'%',f(s.avg),'±'+f(s.se),'tot',f(s.tot,0),'w',f(s.w,1),'l',f(s.l,1),'worst',f(Math.min(...p),1),'days',f(s.days,1),'tgt',f(q.filter(c=>c.how==='target').length/q.length*100,0),'|',['2024','2025','2026'].map(y=>{const z=q.filter(c=>c.y===y);return f(stat(z).avg)+'('+z.length+')'}).join(' '))};
 for(const [n,L] of [['70 PAIRS',cur],['OTHER SAME-SECTOR',oth]]){console.log(n);const all=go(L);sh('all, exit at average',all);
  for(const [m,w] of F){sh(m+', exit at average',go(L,{only:w}));const h=go(L,{only:w,hold:()=>true});sh(m+', hold to far band',h);sh('   bought the ratio (upside)',h.filter(c=>c.s<0));sh('   shorted the ratio',h.filter(c=>c.s>0));sh(m+', far band, stop to entry at average',go(L,{only:w,hold:()=>true,be:true}));sh('whole rule, holding only these',go(L,{hold:w}))}
  for(const [m,w] of F)for(const k of [3,3.5,4,5])for(const [x,h] of [['average',false],['far band',true]]){const o={hold:()=>h,stop:()=>k},q=go(L,{only:w,...o});sh(`${m}, stop ${k}, out at ${x}`,q);if(k===4){sh('   bought the ratio',q.filter(c=>c.s<0));sh('   shorted the ratio',q.filter(c=>c.s>0));sh('   WHOLE RULE',go(L,{hold:c=>h&&w(c),stop:c=>w(c)?4:3}))}}
  sh('everything held to the far band',go(L,{hold:()=>true}));sh('not with cross (false), average',all.filter(c=>c.cross===false))}}
