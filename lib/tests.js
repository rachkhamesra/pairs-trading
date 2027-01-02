// Every pair-level rule that was tested, for any two stocks. Same logic as the research scripts; research/check_page_rules.js compares them trade by trade.
const {calm,run,unit,E}=require('./bands.js');
// Z-score of the log ratio over the 60 sessions before. The exit average and SD are fixed on the signal day.
// r: en entry; zs stop on the moving Z; sp stop on the signal-day Z; add: double up there; be: once back to this, stop at the entry Z; cut: leave if losing after this many sessions; turn: enter when Z falls back under en
function zrun(A,B,r){const N=A.c.length,T=N-1,z=E.zline(A,B,N),L=z.lr,Z=z.z,both=t=>E.inFo(A,t)&&E.inFo(B,t),out=[];let c=null;
 for(let t=1;t<=T;t++){if(!E.ok(L[t]))continue;
  if(c){const g=c.s*(L[t]-c.mu),f=g/c.sd;let how=null;if(r.be&&f<=r.be)c.sp=Math.min(c.sp,Math.abs(c.z));
   if(!both(t))how='left';else if(g<=0)how='target';else if(r.zs&&c.s*Z[t]>=r.zs||f>=c.sp)how='stopped';else if(r.cut&&t-c.i===r.cut&&unit(A,B,c.s,c.i,t)<0)how='cut';else if(t-c.t>=60)how='time';
   if(how){c.how=how;c.end=how==='left'?t-1:t;c.x=how==='left'?t-1:Math.min(t+1,T);if(how!=='left'&&!both(c.x))c.x=t;out.push(c);c=null}
   else if(r.add&&c.j==null&&f>=r.add&&t<T)c.j=t+1}
  else{const v=Math.abs(Z[t]),u=Math.abs(Z[t-1]),s=Math.sign(Z[t]),go=r.turn?u>=r.en&&v<r.en&&v>0&&s===Math.sign(Z[t-1]):v>=r.en&&u<r.en&&v<(r.zs||r.sp||1e9);
   if(go){c={t,i:t+1,s,mu:z.mu[t],sd:(L[t]-z.mu[t])/Z[t],z:Z[t],sp:r.sp||Infinity};if(r.add&&v>=r.add)c.j=t+1}}}
 if(c){c.how='open';c.end=c.x=T;out.push(c)}
 return out.filter(c=>c.t<T&&both(c.t)&&both(c.t+1)).map(c=>{const two=c.j!=null&&c.j<=c.x&&both(c.j);c.p=(c.i<=c.x?unit(A,B,c.s,c.i,c.x):0)-r.cost+(two?unit(A,B,c.s,c.j,c.x)-r.cost:0);c.worst=0;for(let k=c.i;k<=c.x;k++)c.worst=Math.min(c.worst,unit(A,B,c.s,c.i,k)+(two&&k>=c.j?unit(A,B,c.s,c.j,k):0));c.days=c.end-c.t;return c})}
const LIST=[['Bands',[['Base: out at the average, stop 3.5; 50 EMA trades held on, stop 4, trailing 1',{}],['Every trade out at the average, stop 3.5',{far:null}],['Stop 2.5 on the moving bands (first rule)',{fixed:0,stop:2.5,far:null}],['Base, trading through results',{results:0}],['Base on 30-session bands',{window:30}],['No stop',{stop:null,max:null,farStop:null}],['Stop 2.25',{stop:2.25}],['Stop 2.5',{stop:2.5}],['Stop 3 (old rule)',{stop:3}],['In at 1.99, no stop',{entry:1.99,stop:null,max:null,farStop:null}],['In at 2.95, stop 4 for every trade (the 2.95 band)',{entry:2.95,max:4,stop:4,farStop:4}],['Hold to 1.5 on the other side',{target:-1.5,far:null}],['50 EMA trades to the far band, no trailing stop',{trail:null}],['50 and 100 EMA agree: held on, stop 4, trailing 1',{far:'cross'}],['Only if bands are 8% apart',{minw:8}],['No entry 10 sessions either side of results',{results:10}]]],
 ['Z-score, 60 sessions',[['In at 2, no stop',{en:2}],['In at 2.5, no stop',{en:2.5}],['In at 2.5, stop 3, moving Z',{en:2.5,zs:3}],['In at 2.5, stop 3',{en:2.5,sp:3}],['In at 2.5, stop 3.5',{en:2.5,sp:3.5}],['Double up at 3, stop 3.5',{en:2.5,sp:3.5,add:3}],['Protect the gains, stop 3.5',{en:2.5,sp:3.5,be:1}],['Cut losers after 10, stop 3.5',{en:2.5,sp:3.5,cut:10}],['Wait for the turn, stop 3.5',{en:2.5,sp:3.5,turn:1}]]]];
// base: config/rules.json. res: results sessions of each stock, or null when unknown. Returns groups of {n, t: trades or null}
function runAll(A,B,base,resA,resB){return LIST.map(([g,L],k)=>[g,L.map(([n,o])=>{if(k)return{n,t:zrun(A,B,{cost:base.cost,...o})};if(o.results&&!(resA&&resB))return{n,t:null};return{n,t:run(A,B,calm({...base,...o},resA,resB)).trades}})])}
// recent form from finished trades, oldest first. hot: 3 or more of the last 4 won. up, down: the last 4 against all before (4 or more): hit rate 25 points apart and the average trade moved the same way. good: 10 or more trades, 60% won, in profit
const avg=t=>t.reduce((s,c)=>s+c.p,0)/t.length,won=t=>t.filter(c=>c.p>0).length;
function form(t){const l=t.slice(-4),e=t.slice(0,-4),two=e.length>=4,d=two?won(l)/4-won(e)/e.length:0,a=two?avg(l)-avg(e):0;return{l,n:t.length,w:won(l),tot:l.reduce((s,c)=>s+c.p,0),was:two?won(e)/e.length:null,hot:l.length===4&&won(l)>=3,up:d>=.25-1e-9&&a>0,down:d<=-.25+1e-9&&a<0,good:t.length>=10&&won(t)/t.length>=.6-1e-9&&avg(t)>0}}
// 1 to 10 from finished trades; year(c) gives the year of entry. Few trades pull the average towards 0 and the hit rate towards 50%, as if 10 flat ones had been added. Under 6 trades: no score.
// average trade 0 to 4 points (-0.75% to +0.75%), hit rate 0 to 3 (35% to 65%), share of years in profit 0 to 2 (years with 2 or more trades), worst trade 0 to 1 (-10% to -5%)
function score(t,year){const n=t.length,cl=(v,m)=>Math.max(0,Math.min(m,v));if(n<6)return null;const Y={};for(const c of t)(Y[year(c)]??=[]).push(c);const g=Object.values(Y).filter(l=>l.length>1),y=g.length?g:[t],a=t.reduce((s,c)=>s+c.p,0)/(n+10),h=(won(t)+5)/(n+10),q=[cl((a+.75)/1.5*4,4),cl((h-.35)/.3*3,3),y.filter(l=>avg(l)>0).length/y.length*2,cl((Math.min(...t.map(c=>c.p))+10)/5,1)];return{v:Math.max(1,Math.round(q.reduce((s,v)=>s+v,0))),q}}
const light=v=>v>=7?'g':v>=4?'am':'r';
module.exports={form,zrun,runAll,LIST,score,light};
