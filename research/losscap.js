// The same trades with a cap on the loss in %, or sized by how far away the stop is.
const {go,SETS}=require('./runaway.js'),y3=require('./year2023.js'),ms=require('./minscore.js'),{oth}=require('./band2.js'),{unit,pay,E}=require('../lib/bands.js'),{stat}=y3,f=(v,n=2)=>v.toFixed(n),by={};for(const c of ms.L)by[c.k+c.td]=c.v;
const nw=q=>q.map(({w,...c})=>c),base=nw(go(y3.cur)),live=base.filter(c=>{const v=by[c.k+c.td];return v==null||v>=4}),O=nw(go(oth,{},undefined,[SETS[1]]));
const px=c=>{const q=SETS[c.y==='2023'?0:1],[a,b]=c.k.split('/');return[q.st[a],q.st[b]]};
// out at the next close once the close shows a loss of X% or more
const cap=(q,X)=>q.map(c=>{const [A,B]=px(c);for(let t=c.i+1;t<c.x;t++)if(unit(A,B,c.s,c.i,t)<=-X)return{...c,p:pay(A,B,{s:c.s,i:c.i,x:t+1,end:t,how:'cut'})-.3,cut:1};return c});
// stop distance at entry, in % of the ratio; scaled so the average size is 1
const dist=c=>{const [A,B]=px(c),r=A.c[c.i]/B.c[c.i];return Math.abs(c.lv/r-1)*100},size=q=>{const w=q.map(c=>1/Math.max(dist(c),2)),m=w.reduce((a,b)=>a+b,0)/w.length;return q.map((c,i)=>({...c,p:c.p*w[i]/m,w:w[i]/m}))};
// full size, cut down only when the stop is more than X% away
const shrink=(q,X)=>q.map(c=>({...c,p:c.p*Math.min(1,X/dist(c)),w:Math.min(1,X/dist(c))}));
const fall=q=>{let r=0,p=0,m=0;for(const c of q.filter(c=>c.how!=='open').sort((a,b)=>a.xd<b.xd?-1:1)){r+=c.p;p=Math.max(p,r);m=Math.min(m,r-p)}return m};
const sh=(n,q)=>{const s=stat(q),w=q.reduce((a,c)=>a+(c.w??1),0)/q.length;console.log('  '+n.padEnd(26),q.length,f(s.avg)+' ±'+f(s.se),'total',f(q.reduce((a,c)=>a+c.p,0),0),'worst',f(Math.min(...q.map(c=>c.p)),1),'over 10:',q.filter(c=>c.p<-10).length,'deepest fall',f(fall(q),0),'avg size',f(w),'per unit',f(s.avg/w),'cut',q.filter(c=>c.cut).length,'|',...['2023','2024','2025','2026'].map(y=>{const z=q.filter(c=>c.y===y);return z.length?f(stat(z).avg):'-'}))};
for(const [n,q] of [['LIST, score rule on',live],['LIST, every trade',base],['OTHER',O]]){console.log(n);sh('as it is',q);for(const X of [4,5,6,8,10])sh('loss cap '+X+'%',cap(q,X));sh('same risk on every trade',size(q));for(const X of [4,5,6])sh('smaller if stop over '+X+'%',shrink(q,X))}
for(const c of live.filter(c=>c.k==='VOLTAS/BLUESTARCO'&&c.td>'2026-08')){console.log(c.td,f(c.p),'score',by[c.k+c.td],'stop distance %',f(dist(c)),'cap5',f(cap([c],5)[0].p),'shrink5',f(shrink([c],5)[0].p))}
