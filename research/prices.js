// Trades are done at the day's volume-weighted average price (VWAP), the session after the signal, because orders are spread over the day. vwap.json holds it as a part of the close, so splits need no care.
// attach puts it on each stock as .e, which lib/bands.js and lib/sector_engine.js deal at. Signals, bands, averages and stops still go by closes. atClose runs something with every trade at the close instead, for comparison.
const V=JSON.parse(require('fs').readFileSync(__dirname+'/vwap.json')),ix=Object.fromEntries(V.dates.map((d,i)=>[d,i])),on=[];
const attach=(st,dates)=>{for(const s in st)st[s].e=Float64Array.from(st[s].c,(v,t)=>{const k=V.k[s]?.[ix[dates[t]]];return k==null?NaN:v*(1+k/1e4)});on.push(st);return st};
const atClose=f=>{const keep=on.map(st=>Object.entries(st).map(([s,x])=>{const e=x.e;delete x.e;return[s,e]}));try{return f()}finally{on.forEach((st,i)=>{for(const[s,e]of keep[i])st[s].e=e})}};
module.exports={attach,atClose};
