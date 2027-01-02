// Every figure on the Story tab: the live rule (config/rules.json) on the live list (config/pairs.json), priced at the next session's VWAP. 2024 to 30 Dec 2026, and 2023 where a panel says so.
const fs=require('fs'),J=f=>JSON.parse(fs.readFileSync(__dirname+'/../config/'+f)),me=require('./meanexit.js'),y3=require('./year2023.js'),so=require('./score.js'),sj=require('./strongjumps.js'),br=require('./breaks.js'),bk=require('./banks.js'),{D}=require('./stops.js'),{score}=require('../lib/tests.js');
const L=J('pairs.json').filter(x=>!x.watch),Q=J('rules.json'),M=me.M,Y3=['2024','2025','2026'],Y4=['2023',...Y3],r2=v=>+v.toFixed(2),key=x=>x.a+'/'+x.b;
for(const k of ['window','entry','stop','fixed','max','target','cost','results','far'])if(M[k]!==Q[k])throw Error(`story.js: ${k} is ${M[k]}, the live rule has ${Q[k]}`);
const avg=q=>q.length?q.reduce((a,c)=>a+c.p,0)/q.length:NaN,sA=q=>r2(avg(q)),stat=me.stat,se=q=>r2(stat(q).se),late=q=>q.filter(c=>c.y!=='2023'),go=(o={},l=L)=>late(me.go({...M,...o},l)),big=q=>q.filter(c=>c.p<-10).length,tr=q=>q.length.toLocaleString('en-IN')+' trades';
// trendhold's engine on the live rule, for the scripts built on it; checked against the page's engine below
const RULE={hold:()=>false,stop:()=>M.stop},all=me.go(M,L),T=late(all),t23=all.filter(c=>c.y==='2023'),H=so.go(L,RULE);
if(H.length!==T.length||Math.abs(avg(H)-avg(T))>1e-9)throw Error(`story.js: engines differ, ${H.length} ${T.length}`);
const on=new Set(L.flatMap(x=>[key(x),x.b+'/'+x.a])),oth=so.oth.filter(x=>!on.has(key(x))),sec=Object.fromEntries(L.map(x=>[key(x),x.sector]));
const RE=['DLF','GODREJPROP','LODHA','OBEROIRLTY','PHOENIXLTD','PRESTIGE'],re=RE.flatMap((a,i)=>RE.slice(i+1).map(b=>({a,b}))),secs=[...new Set(L.map(x=>x.sector))].map(s=>[s,T.filter(c=>sec[c.k]===s)]);
secs.push(['Real estate (off the list)',go({},re)],['Mid-cap banks (off the list)',go({},bk.all('mid'))]);
// the best n pairs on what was known at a cut; the end of 2023 has only 2023 trades to go on
const s23=(()=>{const m={};for(const c of t23)if(c.xd<'2024-01-01')(m[c.k]??=[]).push(c);return Object.entries(m).map(([k,t])=>({k,s:score(t,c=>c.y)})).filter(x=>x.s).map(x=>({k:x.k,raw:x.s.q.reduce((a,b)=>a+b,0)})).sort((a,b)=>b.raw-a.raw||(a.k<b.k?-1:1))})(),
 at=(n,cut)=>(cut==='2024-01-01'?s23:so.scores(L,H,cut)).slice(0,n).map(x=>x.k),made=(K,y)=>{const k=new Set(K);return all.filter(c=>k.has(c.k)&&c.y===y).reduce((a,c)=>a+c.p,0)/K.length},yav=f=>r2(Y3.reduce((a,y)=>a+f(y),0)/3),K=L.map(key);
const jL=sj.all(L,20,null,RULE),jO=sj.all(oth,20,null,RULE),jS=sj.all(L,20,1.5,RULE),g=c=>c.g==='g'&&!c.rs,w=c=>(c.g==='r'||c.g==='am')&&!c.rs;
const R=br.rows(L,RULE),RO=br.rows(oth,RULE),n=(r,t)=>r.filter(x=>br.ty(x)===t).length,pc=(r,a,b)=>Math.round(100*n(r,a)/(n(r,a)+n(r,b))),sp=t=>Math.round(br.mean(R.filter(x=>br.ty(x)===t).map(x=>x.sb))),rf=R.filter(x=>x.sec==='FMCG'&&x.p==='2024');
const e=c=>c.e50===true,win=T.filter(c=>c.p>0),W=go({entry:2.95,max:4,stop:4}),x23=Object.values(Object.groupBy(t23,c=>sec[c.k])).filter(q=>q.length>=10).sort((a,b)=>avg(a)-avg(b))[0];
const stops=[['Moving, 2.5',{stop:2.5,fixed:false}],['Fixed, 2.5',{stop:2.5}],['Fixed, 3',{stop:3}],['Fixed, 3.5',{}]].map(([m,o])=>[m,go(o)]);
const BB=stops[0][1].filter(c=>c.k.includes('BANKBARODA')&&c.k.includes('INDIANB')).sort((a,b)=>a.p-b.p)[0];
const story={pairs:L.length,n:T.length,win:100*win.length/T.length,avg:sA(T),se:se(T),aw:sA(win),al:sA(T.filter(c=>c.p<=0)),
 stops:stops.map(([m,q])=>[m,sA(q),big(q)]),bob:r2(BB.p),
 hold:[['Sell at the average',{}],['Hold to the far band',{far:'e50',farStop:M.stop,trail:null}],['Hold, trailing stop of 1',{far:'e50',farStop:M.stop,trail:1}]].map(([m,o])=>{const q=go(o).filter(e);return[m,sA(q),tr(q)]}),
 band:[['1.95',T],['2.95',W]].map(([m,q])=>[m,sA(q),q.length,se(q)]),
 sectors:secs.map(([s,q])=>[s,sA(q),tr(q)]).sort((a,b)=>b[1]-a[1]),sec23:[sec[x23[0].k],sA(x23),x23.length],
 resm:[['No results behind it',jL.filter(c=>!c.rs)],['Came with results',jL.filter(c=>c.rs)]].map(([m,q])=>[m,sA(q),q.length]),gap:[['Trade through results',sA(go({results:0}))],['Stay out, 5 sessions each side',sA(T)]],
 shock:[['Strong pair, no results',jL.filter(g)],['Weaker pair, no results',jL.filter(w)],['Strong pair, off our list',jO.filter(g)]].map(([m,q])=>[m,sA(q),q.length,se(q)]),shockStop:sA(jS.filter(g)),
 top23:Y4.map(y=>[y,r2(made(at(10,'2024-01-01'),y))]),top:Y3.map(y=>[y,r2(made(at(10,'2025-01-01'),y))]),again:[['Best 10',yav(y=>made(at(10,y+'-01-01'),y))],['Best 20',yav(y=>made(at(20,y+'-01-01'),y))],[`All ${K.length} pairs`,yav(y=>made(K,y))]],
 rep:[pc(RO,'kept','broke'),pc(RO,'started','bad')],stp:[sp('broke'),sp('kept')],fmcg:[n(rf,'broke'),n(rf,'broke')+n(rf,'kept')],
 years:Y4.map(y=>{const q=all.filter(c=>c.y===y);return[y,sA(q),r2(avg(q)+M.cost),q.length]}),all:[sA(all),se(all),all.length,r2(avg(all)+M.cost)],worst:r2(Math.min(...t23.map(c=>c.p)))};
module.exports={story,T,t23,W,stops};
if(require.main===module){for(const k in story)console.log(k,JSON.stringify(story[k]));const f=v=>v.toFixed(2);
 console.log('BoB',D.dates[BB.t],D.dates[BB.x],BB.how,f(BB.p),'| 2023 se',se(t23),'gross',f(avg(t23)+.3));
 console.log('shock stop se',se(jS.filter(g)),'stop 4 holds',[['far',{far:'e50',farStop:4,trail:null}],['trail',{far:'e50',farStop:4,trail:1}]].map(([m,o])=>m+' '+f(avg(go(o).filter(e)))).join());
 console.log('pairs by year, all:',Y3.map(y=>[10,20].map(n=>f(made(at(n,y+'-01-01'),y))).join('/')+'/'+f(made(K,y))).join(' | '));
 for(const t of ['kept','broke'])console.log(t,n(R,t),br.F.map(([k])=>k+' '+f(br.mean(R.filter(x=>br.ty(x)===t).map(x=>x.fa[k])))).join(' '));
 console.log('rep se',Math.round(50/Math.sqrt(n(RO,'kept')+n(RO,'broke'))),[n(RO,'kept'),n(RO,'broke'),n(RO,'started'),n(RO,'bad')]);
 console.log('FMCG 2025>26',['kept','broke'].map(t=>n(R.filter(x=>x.sec==='FMCG'&&x.p==='2025'),t)),'2023 sectors',Object.entries(Object.groupBy(t23,c=>sec[c.k])).map(([s,q])=>s+' '+f(avg(q))+' '+q.length).join(', '));
 const by=Object.entries(Object.groupBy(T,c=>c.k)).map(([k,q])=>[k,avg(q)]),nn=s=>{const z=by.filter(x=>x[0].split('/').includes(s));return s+' losing '+z.filter(x=>x[1]<0).length+' of '+z.length};console.log(nn('EICHERMOT'),nn('INDUSINDBK'));
 const z=x=>so.inn?0:0;const tv=T.filter(c=>c.k==='TVSMOTOR/HEROMOTOCO');console.log('TVS/Hero',tv.length,f(avg(tv)),tv.filter(c=>c.p>0).length)}
