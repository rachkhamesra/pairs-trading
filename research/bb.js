const fs=require('fs'),S=require('./stops.js'),{pairs,st,D,N,E,y25,y26,X}=S,COST=.3,avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,f=(v,x=2)=>v==null||v!==v?'-':v.toFixed(x);
const bench=Float64Array.from(X.idx['Nifty 50'],v=>v??NaN),rz={};for(const s in st)rz[s]=E.residual(st[s],bench,1,y25-1);const by={},jun=D.dates.findIndex(d=>d>='2025-07');
const DROP=new Set(['ADANIGREEN/ADANIENSOL','INDUSTOWER/IDEA','ADANIPORTS/CONCOR']);
for(const [a,b,k] of pairs){if(k!=='sector')continue;const ok=s=>E.inFo(st[s],N-1)&&E.inFo(st[s],jun-1);if(!ok(a)||!ok(b))continue;const c=E.correl(rz[a],rz[b]);if(c>=.35)(by[X.groups[a]]??=[]).push({a,b,c,g:X.groups[a]})}
const LIST=Object.values(by).flatMap(L=>L.sort((x,y)=>y.c-x.c).slice(0,2)).filter(x=>!DROP.has(x.a+'/'+x.b)).sort((x,y)=>x.g<y.g?-1:1);
const unit=(A,B,s,i,x)=>-s*((A.c[x]/A.c[i]-1)-(B.c[x]/B.c[i]-1))*100;
function sma(v,n){const o=new Float64Array(N).fill(NaN);for(let t=n-1;t<N;t++){let s=0,m=0;for(let k=t-n+1;k<=t;k++)if(v[k]===v[k]){s+=v[k];m++}if(m>=n*.9)o[t]=s/m}return o}
const own={};for(const s in st)own[s]=sma(Float64Array.from(st[s].c,v=>v??NaN),30);
function sim(a,b,n,k,lag){const A=st[a],B=st[b],R=Float64Array.from({length:N},(_,t)=>A.c[t]/B.c[t]),m=sma(R,n),z=new Float64Array(N).fill(NaN),d30=sma(R,30),out=[];let c=null;
 for(let t=n-1;t<N;t++){let q=0,w=0;for(let j=t-n+1;j<=t;j++)if(R[j]===R[j]){q+=(R[j]-m[t])**2;w++}const sd=Math.sqrt(q/w);if(sd>0)z[t]=(R[t]-m[t])/sd}
 const T=N-1;for(let t=n;t<=T;t++){if(R[t]!==R[t])continue;if(c){let how=null;if(!E.inFo(A,t)||!E.inFo(B,t))how='left';else if(c.s*(R[t]-m[t])<=0)how='target';if(how){c.how=how;c.end=how==='left'?t-1:t;c.x=how==='left'?t-1:Math.min(t+lag,T);if(how!=='left'&&(!E.inFo(A,c.x)||!E.inFo(B,c.x)))c.x=t;out.push(c);c=null}}
  else if(Math.abs(z[t])>=k&&Math.abs(z[t-1])<k)c={a,b,t,i:t+lag,s:Math.sign(z[t]),z:z[t]}}
 if(c){c.how='open';c.end=c.x=T;out.push(c)}
 return out.filter(c=>c.t>=y25&&c.t<T&&[A,B].every(q=>E.inFo(q,c.t)&&E.inFo(q,c.t+1))).map(c=>{c.p=(c.i<=c.x?unit(A,B,c.s,c.i,c.x):0)-COST;c.worst=0;for(let j=c.i;j<=c.x;j++)c.worst=Math.min(c.worst,unit(A,B,c.s,c.i,j));c.days=c.end-c.t;const t=c.t,dear=c.s>0?a:b,cheap=c.s>0?b:a,up=s=>st[s].c[t]>own[s][t],rat=c.s*(R[t]-d30[t]),sl=c.s*(d30[t]-d30[t-10]);
  c.m1=rat>0&&up(dear)?'against':rat<0&&up(cheap)?'with':'neither'; // as worded: price and ratio both above their 30 DMA
  c.m2=sl>0?'against':sl<0?'with':'neither';                       // is the ratio's 30 DMA itself rising or falling
  c.m3=up(cheap)&&!up(dear)?'with':up(dear)&&!up(cheap)?'against':'neither'; // each stock against its own 30 DMA
  return c})}
function se(t,w=()=>1){const m={},W=t.reduce((s,e)=>s+w(e),0),M=t.reduce((s,e)=>s+e.p*w(e),0)/W;for(const e of t)(m[D.dates[e.t].slice(0,7)]??=[]).push((e.p-M)*w(e));const k=Object.values(m);return[M,Math.sqrt(k.reduce((s,v)=>s+v.reduce((x,y)=>x+y,0)**2,0)*k.length/(k.length-1))/W]}
const stat=t=>{if(!t.length)return{n:0};const [M,s]=se(t),w=t.filter(e=>e.p>0),l=t.filter(e=>e.p<=0),aw=avg(w.map(e=>e.p)),al=avg(l.map(e=>e.p));return{n:t.length,avg:M,se:s,win:w.length/t.length*100,need:-al/(aw-al)*100,aw,al,days:avg(t.map(e=>e.days)),big:t.filter(e=>e.p<=-10).length/t.length*100,worst:Math.min(...t.map(e=>e.p))}},line=s=>`n ${s.n} avg ${f(s.avg)} se ${f(s.se)} win ${f(s.win,1)} need ${f(s.need,1)} aw ${f(s.aw,1)} al ${f(s.al,1)} days ${f(s.days,0)} >10 ${f(s.big,1)} worst ${f(s.worst,0)}`;
module.exports={sim,LIST,stat,se};
if(require.main===module){const res={list:LIST,basic:[],mom:[]};console.log('LIST',LIST.length);console.log(LIST.map(x=>x.g+': '+x.a+'/'+x.b+' '+f(x.c)).join('\n'));
 const sec=pairs.filter(p=>p[2]==='sector'),non=pairs.filter((p,i)=>p[2]==='none'&&i%20===0),U=[['list',LIST.map(x=>[x.a,x.b])],['sector',sec],['random',non]];
 for(const [n,k,lag] of [[20,1.99,1],[20,1.95,1],[20,1.99,0],[30,1.99,1],[60,1.99,1]])for(const [u,P] of U){const T=P.flatMap(([a,b])=>sim(a,b,n,k,lag));for(const [g,t] of [['2025-26',T],['2025',T.filter(c=>c.t<y26)],['2026',T.filter(c=>c.t>=y26)]]){const s=stat(t);res.basic.push({n,k,lag,u,g,s});if(g==='2025-26'||u==='list')console.log(n,k,lag?'next':'same',u.padEnd(7),g.padEnd(8),line(s))}
  if(lag===1&&u!=='random')for(const m of ['m1','m2','m3']){const o={n,k,u,m,b:{}};for(const w of ['with','against','neither'])o.b[w]=stat(T.filter(c=>c[m]===w));for(const w of ['with','against']){o['x2'+w]=se(T,c=>c[m]===w?2:1);for(const [g,h] of [['25',c=>c.t<y26],['26',c=>c.t>=y26]])o[w+g]=stat(T.filter(c=>c[m]===w&&h(c)))}
   res.mom.push(o);console.log('   ',m,['with','against','neither'].map(w=>`${w} ${o.b[w].n} ${f(o.b[w].avg)}±${f(o.b[w].se)}`).join(' | '),`| 2x with ${f(o.x2with[0])}±${f(o.x2with[1])} 2x against ${f(o.x2against[0])}±${f(o.x2against[1])}`,`| 25/26 with ${f(o.with25.avg)}/${f(o.with26.avg)} against ${f(o.against25.avg)}/${f(o.against26.avg)}`)}
  if(u==='list'&&lag===1&&n===20){const q={};for(const c of T)(q[c.a+'/'+c.b]??=[]).push(c);const L=Object.entries(q).map(([p,t])=>({p,n:t.length,win:t.filter(c=>c.p>0).length,net:t.reduce((s,c)=>s+c.p,0),n25:t.filter(c=>c.t<y26).reduce((s,c)=>s+c.p,0),n26:t.filter(c=>c.t>=y26).reduce((s,c)=>s+c.p,0),worst:Math.min(...t.map(c=>c.worst))})).sort((a,b)=>b.net-a.net);res['pairs'+k]=L;if(k===1.99){console.log(L.map(x=>`${x.p} ${x.win}/${x.n} net ${f(x.net,1)} (${f(x.n25,1)}, ${f(x.n26,1)}) worst ${f(x.worst,1)}`).join('\n'))}res['trades'+k]=T}}
 fs.writeFileSync('bb.json',JSON.stringify(res))}
