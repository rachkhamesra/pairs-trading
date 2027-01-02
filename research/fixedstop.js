// The stop as a fixed ratio level: the average on the day the trade is taken, plus or minus k standard deviations of that day. It replaces the stop on the moving bands. The exit at the average still moves unless tgt is 'fixed'.
const fs=require('fs'),{st,D}=require('./stops.js'),{near,bands,unit}=require('../lib/bands.js'),{stat}=require('./regime.js'),{RES}=require('./results_gap.js'),{oth}=require('./review.js'),E=require('../lib/sector_engine.js'),dt=D.dates,N=dt.length,T=N-1;
const cur=JSON.parse(fs.readFileSync(__dirname+'/../config/pairs.json'));
// from: 'entry' (bands at the entry close; no trade if the ratio is already past the level there), 'signal' (bands at the signal close), 'roll' (the old rule)
function sim(a,b,o){const A=st[a],B=st[b],{R,m,sd,z}=bands(A,B,20),g=near(RES[a],RES[b],5,5),both=t=>E.inFo(A,t)&&E.inFo(B,t),out=[],k=o.k||2.5;let c=null;
 for(let t=20;t<=T;t++){if(R[t]!==R[t])continue;if(c){
   if(t===c.i&&o.from==='entry'){if(both(t)&&c.s*z[t]>=k){c=null;continue}c.lv=m[t]+c.s*k*sd[t]}
   const tg=o.tgt==='fixed'&&t>=c.i?(c.tm??=m[c.i],c.s*(R[t]-c.tm)<=0):c.s*z[t]<=0,how=!both(t)?'left':tg?'target':(o.from==='roll'?c.s*z[t]>=k:c.s*(R[t]-c.lv)>=0)?'stopped':null;if(!how)continue;c.how=how;c.end=how==='left'?t-1:t;c.x=how==='left'?t-1:Math.min(t+1,T);if(how!=='left'&&!both(c.x))c.x=t;out.push(c);c=null}
  else if(Math.abs(z[t])>=1.95&&Math.abs(z[t-1])<1.95&&Math.abs(z[t])<2.5&&!g(t+1)){const s=Math.sign(z[t]);c={t,i:t+1,s,lv:m[t]+s*k*sd[t]}}}
 if(c){c.how='open';c.end=c.x=T;out.push(c)}
 return out.filter(c=>c.t<T&&both(c.t)&&both(c.t+1)).map(c=>({...c,k:a+'/'+b,p:unit(A,B,c.s,c.i,c.x)-.3,days:c.end-c.t,y:dt[c.t].slice(0,4),mo:dt[c.t].slice(0,7)}))}
const V=[['Rolling stop at 2.5',{from:'roll'}],['Fixed on entry day, 2.5',{from:'entry'}],['Fixed on signal day, 2.5',{from:'signal'}],['Fixed on entry day, 3',{from:'entry',k:3}],['Fixed on entry day, 3.5',{from:'entry',k:3.5}],['Fixed on entry day, 4',{from:'entry',k:4}],['Fixed stop 2.5 and fixed target',{from:'entry',tgt:'fixed'}]],go=(L,o)=>L.flatMap(x=>sim(x.a,x.b,o));
module.exports={sim,go,V,cur,oth};
if(require.main===module){const f=(v,d=2)=>v==null||v!==v?'-':v.toFixed(d);for(const [n,L] of [['70',cur],['OTHER',oth]]){console.log(n);for(const [m,o] of V){const q=go(L,o),s=stat(q),p=q.map(c=>c.p);console.log(m.padEnd(32),s.n,f(s.win,0)+'%',f(s.avg),'±'+f(s.se),'tot',f(s.tot,0),'win',f(s.w,1),'loss',f(s.l,1),'worst',f(Math.min(...p),1),'>10:',p.filter(v=>v<-10).length,'>5:',p.filter(v=>v<-5).length,'stopped',f(s.stop,0)+'%','days',f(s.days,1),'|',['2024','2025','2026'].map(y=>f(stat(q.filter(c=>c.y===y)).avg)).join(' '))}}
 for(const o of [V[1][1],V[2][1]])console.log(sim('BANKBARODA','INDIANB',o).slice(-3).map(c=>`${dt[c.i]} to ${dt[c.x]} ${c.how} ${f(c.p,1)} level ${f(c.lv,4)}`).join(' | '));
 const a=go(cur,V[0][1]),b=new Map(go(cur,V[1][1]).map(c=>[c.k+c.t,c])),q=a.map(c=>[c,b.get(c.k+c.t)]).filter(x=>x[1]&&x[1].how==='stopped'),s=(i)=>f(q.reduce((u,x)=>u+x[i].p,0)/q.length);console.log('same trades, fixed stop hit:',q.length,'fixed',s(1),'old rule',s(0),'old rule ended in profit',q.filter(x=>x[0].p>0).length)}
