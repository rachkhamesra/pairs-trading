// Rules on the 20-session bands of a price ratio. A signal is known at a close, so every entry and exit is in the next session.
const E=require('./sector_engine.js');
function sma(v,n){const N=v.length,o=new Float64Array(N).fill(NaN);for(let t=n-1;t<N;t++){let s=0,m=0;for(let k=t-n+1;k<=t;k++)if(v[k]===v[k]){s+=v[k];m++}if(m>=n*.9)o[t]=s/m}return o}
function bands(A,B,n){const N=A.c.length,R=Float64Array.from({length:N},(_,t)=>A.c[t]/B.c[t]),m=sma(R,n),sd=new Float64Array(N).fill(NaN),z=new Float64Array(N).fill(NaN);
 for(let t=n-1;t<N;t++){let q=0,w=0;for(let j=t-n+1;j<=t;j++)if(R[j]===R[j]){q+=(R[j]-m[t])**2;w++}sd[t]=Math.sqrt(q/w);if(sd[t]>0)z[t]=(R[t]-m[t])/sd[t]}return{R,m,sd,z,e50:ema(R,50),e100:ema(R,100)}}
const stock=a=>{const s=E.stock({c:a.c,h:a.c,l:a.c,dq:[],oi:a.oi});s.own=null;return s},own=(S,n)=>S.own??=sma(S.c,n);
// dealing prices: with an array e on both stocks (the day's volume-weighted average), trades are done at e on the entry and exit days. Signals, stops and bands still go by closes. Without e everything is at the close.
const deal=(A,B,t)=>A.e&&B.e&&A.e[t]===A.e[t]&&B.e[t]===B.e[t]?[A.e[t],B.e[t]]:[A.c[t],B.c[t]];
// % of one leg at the close of session x for a trade entered in session i, at the dealing price
const unit=(A,B,s,i,x)=>{const o=deal(A,B,i);return-s*((A.c[x]/o[0]-1)-(B.c[x]/o[1]-1))*100};
// result in % of one leg at each close from entry to exit; the last one is at the dealing price if the trade was closed by an order (not still open, not out because a stock left F&O). A trade entered on the signal day itself (some old tests) can only be dealt at that close
const path=(A,B,c)=>{const o=c.i===c.t?[A.c[c.i],B.c[c.i]]:deal(A,B,c.i),u=[];for(let t=c.i;t<=c.x;t++){const q=t===c.x&&c.how!=='open'&&c.how!=='left'&&!c.due&&c.x>c.end?deal(A,B,t):[A.c[t],B.c[t]],v=-c.s*((q[0]/o[0]-1)-(q[1]/o[1]-1))*100;u.push(v===v?v:u.at(-1)??0)}return u};
// r: window, entry, stop, target (0 is the average, -1.5 is that far on the other side), cost, dma; optional minw (least band spread %) block(session) to refuse an entry, and flat(session) to close a trade at the next close.
// fixed: the stop is a ratio level (lv), the entry day's average plus or minus stop SDs of that day, and never moves. Dealing at closes, there is no trade if the ratio is past it at the entry close; dealing through the day, the trade is already on, so it is stopped and leaves the next day. Without fixed the stop follows the moving bands.
// max: a signal at or past this many SDs is skipped (and always if past the stop)
// e50: the trade goes with the ratio's trend (buys the ratio above its 50 EMA, or sells it below). cross: the 50 EMA against the 100 EMA agrees with the trade (above when buying, below when selling). null without enough history.
// far: 'e50' or 'cross', hold trades with that tag to the far band instead of the target, with their own stop farStop. trail: once such a trade has closed past the average, leave when the ratio gives back that many SDs (of the day it crossed, tsd) from its best close since. tag, only with dma: the expensive stock is below its own average (older research)
// how: target, stopped, trail, results (closed by flat), left (a stock left F&O), open. due: the exit signal came at the last close, so the exit is still to be done.
function run(A,B,r,from=0){const N=A.c.length,T=N-1,b=A.bn===B&&A.bw===r.window?A.bv:(A.bn=B,A.bw=r.window,A.bv=bands(A,B,r.window)),{R,m,sd,z}=b,both=t=>E.inFo(A,t)&&E.inFo(B,t),stop=r.stop??Infinity;let c=null,signal=null,skip=null;const out=[];
 for(let t=r.window;t<=T;t++){if(!(R[t]===R[t]))continue;
  if(c){if(r.fixed&&t===c.i){if(!A.e&&both(t)&&c.s*z[t]>=c.st){c=null;continue}c.lv=m[t]+c.s*c.st*sd[t]}
   const held=r.far&&c[r.far];if(held&&r.trail){if(c.mid==null&&c.s*z[t]<=0){c.mid=t;c.best=R[t];c.tsd=sd[t]}else if(c.mid!=null&&c.s*(R[t]-c.best)<0)c.best=R[t]}
   const how=!both(t)?'left':c.s*z[t]<=(held?-r.entry:r.target)?'target':(r.fixed?c.s*(R[t]-c.lv)>=0:c.s*z[t]>=c.st)?'stopped':c.mid!=null&&c.s*(R[t]-c.best)>=r.trail*c.tsd?'trail':r.flat&&r.flat(t)?'results':null;if(!how)continue;
   c.how=how;if(how==='left')c.end=c.x=t-1;else{c.end=t;c.x=Math.min(t+1,T);c.due=t===T;if(!both(c.x))c.x=t}out.push(c);c=null}
  else if(Math.abs(z[t])>=r.entry&&Math.abs(z[t-1])<r.entry&&Math.abs(z[t])<Math.min(r.max??Infinity,stop)){const s=Math.sign(z[t]),d=s>0?A:B,tr=(x,y)=>x===x&&y===y?-s*(x-y)>0:null,w=2*r.entry*sd[t]/m[t]*100;if(r.minw&&w<r.minw)continue;if(r.block&&r.block(t+1)){if(t===T&&both(T))skip={t,s,z:z[t]};continue}c={t,i:t+1,s,z:z[t],w,tag:r.dma?!(d.c[t]>own(d,r.dma)[t]):undefined,e50:tr(R[t],b.e50[t]),cross:tr(b.e50[t],b.e100[t])};c.st=r.far&&c[r.far]&&r.farStop!==undefined?r.farStop??Infinity:stop;c.lv=m[t]+s*c.st*sd[t]}}
 if(c){if(c.t===T){if(both(T))signal=c}else{c.how='open';c.end=c.x=T;out.push(c)}}
 const trades=out.filter(c=>c.t>=from&&c.t<T&&both(c.t)&&both(c.t+1)).map(c=>{const u=path(A,B,c);c.p=(u.at(-1)??0)-r.cost;c.worst=Math.min(0,...u);c.days=c.end-c.t;return c});
 return{trades,signal,skip,bands:b}}
// near(resA,resB,before,after): is a session within that many sessions of either stock's results?
const near=(a,b,before,after)=>i=>[a,b].some(q=>q&&q.some(x=>x-i<=before&&i-x<=after));
// r.results: no entry from that many sessions before to that many after either stock's results
const calm=(r,a,b)=>r.results&&(a||b)?{...r,block:near(a,b,r.results,r.results)}:r;
// exponential average, started from the simple average of the first n closes
function ema(v,n){const N=v.length,o=new Float64Array(N).fill(NaN),k=2/(n+1);let e=NaN,q=0,m=0;for(let t=0;t<N;t++){if(v[t]!==v[t])continue;if(m<n){q+=v[t];if(++m===n)o[t]=e=q/n}else o[t]=e+=k*(v[t]-e)}return o}
// one-day move of the ratio in standard deviations of its previous n daily moves
function moves(R,n=60){const N=R.length,d=new Float64Array(N).fill(NaN),x=new Float64Array(N).fill(NaN),sd=new Float64Array(N).fill(NaN);for(let t=1;t<N;t++)d[t]=Math.log(R[t]/R[t-1]);for(let t=n+1;t<N;t++){let s=0,q=0,m=0;for(let j=t-n;j<t;j++)if(d[j]===d[j]){s+=d[j];q+=d[j]*d[j];m++}if(m<n*.9)continue;sd[t]=Math.sqrt(q/m-(s/m)**2);x[t]=(d[t]-s/m)/sd[t]}return{d,x,sd}}
// the result of a finished trade: pay is the last value of path
const pay=(A,B,c)=>c.i<=c.x?path(A,B,c).at(-1):0;
module.exports={deal,path,pay,unit,ema,moves,near,calm,run,stock,bands,sma,own,E};
