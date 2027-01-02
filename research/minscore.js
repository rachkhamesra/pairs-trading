// Never take a trade when the pair's score on the day of the signal is under 4. Skipped trades are still followed on paper, so the score keeps moving and a pair can come back.
// The score is the page's own: finished trades on the 1.95 band, closed before the signal day, at least 6 of them. 2023 has only 2023 trades to go on; 2024 on uses trades from 2024. carry: one unbroken history from 2023 instead.
const {cur,oth,t23,w23,T,W,d,sim,Q}=Object.assign({},require('./year2023.js'),{oth:require('./score.js').oth}),{all}=require('./band2.js'),{stat}=require('./regime.js'),{score}=require('../lib/tests.js'),{D}=require('./stops.js');
const dated=(t,dt)=>t.map(c=>({...c,td:dt[c.t],xd:dt[c.x]})),A23=dated(t23,d),AT=dated(T,D.dates),W23=dated(w23,d),WT=dated(W,D.dates);
const by=q=>{const m={};for(const c of q)if(c.how!=='open')(m[c.k]??=[]).push(c);return m};
// v: the score known at the signal, null when there are too few trades
const mark=(q,base)=>{const m=by(base);return q.map(c=>{const s=score((m[c.k]||[]).filter(x=>x.xd<c.td),x=>x.y);return{...c,v:s&&s.v}})};
const take=(q,min=4)=>q.filter(c=>c.v==null||c.v>=min),skip=(q,min=4)=>q.filter(c=>c.v!=null&&c.v<min);
const L=[...mark(A23,A23),...mark(AT,AT)],B2=[...mark(W23,A23),...mark(WT,AT)],carry=mark([...A23,...AT],[...A23,...AT]),O0=dated(all(oth,Q),D.dates),O=mark(O0,O0);
module.exports={L,B2,carry,O,take,skip,stat,cur};
if(require.main===module){const f=(v,n=2)=>v==null||v!==v?'-':v.toFixed(n),sh=(n,q)=>{const s=stat(q);console.log('  '+n.padEnd(30),q.length,q.length>1?`${f(s.win,0)}% ${f(s.avg)} ±${f(s.se)} tot ${f(s.tot,0)} worst ${f(Math.min(...q.map(c=>c.p)),1)} >10 ${q.filter(c=>c.p<-10).length} |`:'',...['2023','2024','2025','2026'].map(y=>{const z=stat(q.filter(c=>c.y===y));return f(z.avg)+'('+z.n+')'}))};
 const fall=q=>{const o=q.filter(c=>c.how!=='open').sort((a,b)=>a.xd<b.xd?-1:1);let r=0,p=0,m=0;for(const c of o){r+=c.p;p=Math.max(p,r);m=Math.min(m,r-p)}return m};
 for(const [n,q] of [['LIST 1.95',L],['LIST 1.95, history carried over from 2023',carry],['LIST 2.95',B2],['OTHER SAME-SECTOR 1.95',O]]){console.log(n);sh('every trade',q);for(const m of [3,4,5,7]){sh('take '+m+' up or unscored',take(q,m))}sh('skipped, under 4',skip(q));sh('no score yet',q.filter(c=>c.v==null));sh('scored 4 or more',q.filter(c=>c.v>=4));console.log('  deepest fall every',f(fall(q),0),'rule',f(fall(take(q)),0))}
 const S=skip(L);console.log('pairs ever skipped',new Set(S.map(c=>c.k)).size,'open now: taken',take(L).filter(c=>c.how==='open').length,'skipped',S.filter(c=>c.how==='open').length);
 const V={};for(const c of S)(V[c.k]??=[]).push(c.p);const s=Object.entries(V).map(([k,v])=>[k,v.length,v.reduce((a,b)=>a+b,0)]).sort((a,b)=>a[2]-b[2]);console.log('saved most',s.slice(0,6).map(x=>`${x[0]} ${f(x[2],1)} (${x[1]})`).join(', '),'| cost most',s.slice(-6).map(x=>`${x[0]} ${f(x[2],1)} (${x[1]})`).join(', '))}
