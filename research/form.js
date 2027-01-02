// Recent form of a pair, from its finished trades: does it say anything about the next trade? Live rule, 70 pairs; only trades finished by the signal close count.
const {go,cur,oth}=require('./trendhold.js'),{stat,diff}=require('./regime.js'),{form}=require('../lib/tests.js');
// The definitions are in ../lib/tests.js, shared with the page.
const K=[['3 or more of the last 4 won','hot',4],['Improving','up',8],['Deteriorating','down',8],['60% hit rate over its history','good',10]];
const rows=L=>{const m={},o=[];for(const c of go(L,{hold:c=>c.e50===true,stop:c=>c.e50===true?4:3,trail:1}))(m[c.k]??=[]).push(c);for(const k in m)for(const c of m[k])o.push({...c,f:form(m[k].filter(z=>z.end<=c.t&&z.how!=='open').sort((a,b)=>a.t-b.t))});return o};
module.exports={form,K,rows};
if(require.main===module){const f=(v,d=2)=>v==null||v!==v?'-':v.toFixed(d);for(const [n,L] of [['70',cur],['other',oth]]){const r=rows(L);for(const [m,k,min] of K){const q=r.filter(c=>c.f.n>=min),a=q.filter(c=>c.f[k]),b=q.filter(c=>!c.f[k]),x=stat(a),y=stat(b),d=diff(a,b);console.log(n.padEnd(6),m.padEnd(32),'next trade',x.n,f(x.win,0)+'%',f(x.avg),'±'+f(x.se),'| other pairs',y.n,f(y.win,0)+'%',f(y.avg),'| diff',f(d.d),'±'+f(d.se),'|',['2024','2025','2026'].map(z=>f(stat(a.filter(c=>c.y===z)).avg)).join(' '))}}}
