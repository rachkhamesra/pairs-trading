// The live rule with every order done at the day's volume-weighted average price, the day after the signal, instead of at that day's close. 2023-26, 0.3% cost.
// With a through-the-day order the trade is on before the entry day's close, so a ratio past the stop at that close is stopped the next day, not skipped.
const fs=require('fs'),me=require('./meanexit.js'),nv=require('./nav.js'),y=require('./year2023.js'),{st,D}=require('./stops.js'),{path}=require('../lib/bands.js');
const V=JSON.parse(fs.readFileSync(__dirname+'/vwap.json')),ix=Object.fromEntries(V.dates.map((d,i)=>[d,i])),price=(s,c,dates)=>Float64Array.from(c,(v,t)=>{const k=V.k[s]?.[ix[dates[t]]];return k==null?NaN:v*(1+k/1e4)}),all=[[y.st,y.d],[st,D.dates]];
// run f with dealing prices on, then take them off again: every other script deals at the close
const on=f=>{for(const[S,d]of all)for(const s in S)S[s].e=price(s,S[s].c,d);try{return f()}finally{for(const[S]of all)for(const s in S)delete S[s].e}};
const mark=c=>{const S=c.y==='2023'?y.st:st,[a,b]=c.k.split('/'),m=nv.mark(c),p=path(S[a],S[b],c),off=m.u.length,o=m.u.slice();for(let j=0;j<off;j++)o[j]=p[Math.min(j,p.length-1)];o[off-1]=p.at(-1);return{...m,u:o}};
const go=(q,L)=>on(()=>me.go(q,L).map(c=>({...c,mk:mark(c)})));
module.exports={go,on};
if(require.main===module){const L=JSON.parse(fs.readFileSync(__dirname+'/../config/pairs.json')).filter(x=>!x.watch),f=(v,n=3)=>v.toFixed(n),av=q=>q.reduce((a,c)=>a+c.p,0)/q.length;for(const[n,o]of[['stop 3.5 (live)',{}],['stop 4',{stop:4}],['stop 5',{stop:5}],['2.95 band, stop 4',{entry:2.95,max:4,stop:4}]]){const a=me.go({...me.M,...o},L),b=go({...me.M,...o},L);console.log(n.padEnd(20),'close',a.length,f(av(a)),'vwap',b.length,f(av(b)),'| from 2024',f(av(b.filter(c=>c.y!=='2023'))),b.filter(c=>c.y!=='2023').length)}}
