// The live rule with every order spread over the session after the signal (VWAP), as every test here does it, next to the same trades at that session's close. 2023-26, 0.3% cost.
// With an order through the day the trade is on before the entry day's close, so a ratio past the stop at that close is stopped the next day. Dealing at the close, it would be skipped.
const fs=require('fs'),me=require('./meanexit.js'),{atClose}=require('./prices.js');
const close=(q,L)=>atClose(()=>me.go(q,L));
module.exports={close};
if(require.main===module){const L=JSON.parse(fs.readFileSync(__dirname+'/../config/pairs.json')).filter(x=>!x.watch),f=(v,n=3)=>v.toFixed(n),av=q=>q.reduce((a,c)=>a+c.p,0)/q.length;for(const[n,o]of[['stop 3.5 (live)',{}],['stop 4',{stop:4}],['stop 5',{stop:5}],['2.95 band, stop 4',{entry:2.95,max:4,stop:4}]]){const a=close({...me.M,...o},L),b=me.go({...me.M,...o},L);console.log(n.padEnd(20),'close',a.length,f(av(a)),'vwap',b.length,f(av(b)),'| from 2024',f(av(b.filter(c=>c.y!=='2023'))),b.filter(c=>c.y!=='2023').length)}}
