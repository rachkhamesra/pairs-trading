// The base rule on one pair. A signal is known at a close, so every entry and exit is at the next close.
const E=require('./sector_engine.js');
function sma(v,n){const N=v.length,o=new Float64Array(N).fill(NaN);for(let t=n-1;t<N;t++){let s=0,m=0;for(let k=t-n+1;k<=t;k++)if(v[k]===v[k]){s+=v[k];m++}if(m>=n*.9)o[t]=s/m}return o}
function bands(A,B,n){const N=A.c.length,R=Float64Array.from({length:N},(_,t)=>A.c[t]/B.c[t]),m=sma(R,n),sd=new Float64Array(N).fill(NaN),z=new Float64Array(N).fill(NaN);
 for(let t=n-1;t<N;t++){let q=0,w=0;for(let j=t-n+1;j<=t;j++)if(R[j]===R[j]){q+=(R[j]-m[t])**2;w++}sd[t]=Math.sqrt(q/w);if(sd[t]>0)z[t]=(R[t]-m[t])/sd[t]}return{R,m,sd,z}}
const stock=a=>{const s=E.stock({c:a.c,h:a.c,l:a.c,dq:[],oi:a.oi});s.own=null;return s};
// returns {trades, signal, bands}. how: target, stopped, left (a stock left F&O), open. due: the exit signal came at the last close, so the exit is still to be done.
function run(A,B,r,from){const N=A.c.length,T=N-1,b=bands(A,B,r.window),{R,m,sd,z}=b,both=t=>E.inFo(A,t)&&E.inFo(B,t),own=S=>S.own??=sma(S.c,r.dma);let c=null,signal=null;const out=[];
 const unit=(s,i,x)=>-s*((A.c[x]/A.c[i]-1)-(B.c[x]/B.c[i]-1))*100,dear=s=>s>0?A:B;
 for(let t=r.window;t<=T;t++){if(!(R[t]===R[t]))continue;
  if(c){const how=!both(t)?'left':c.s*z[t]<=r.target?'target':c.s*z[t]>=r.stop?'stopped':null;if(!how)continue;
   c.how=how;if(how==='left')c.end=c.x=t-1;else{c.end=t;c.x=Math.min(t+1,T);c.due=t===T;if(!both(c.x))c.x=t}out.push(c);c=null}
  else if(Math.abs(z[t])>=r.entry&&Math.abs(z[t-1])<r.entry&&Math.abs(z[t])<r.stop){const s=Math.sign(z[t]);c={t,i:t+1,s,z:z[t],w:2*r.entry*sd[t]/m[t]*100,tag:!(dear(s).c[t]>own(dear(s))[t])}}}
 if(c){if(c.t===T){if(both(T))signal=c}else{c.how='open';c.end=c.x=T;out.push(c)}}
 const trades=out.filter(c=>c.t>=from&&c.t<T&&both(c.t)&&both(c.t+1)).map(c=>{c.p=(c.i<=c.x?unit(c.s,c.i,c.x):0)-r.cost;c.worst=0;for(let j=c.i;j<=c.x;j++)c.worst=Math.min(c.worst,unit(c.s,c.i,j));c.days=c.end-c.t;return c});
 return{trades,signal,bands:b}}
module.exports={run,stock,bands,sma,E};
