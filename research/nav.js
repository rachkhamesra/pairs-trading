// One account with a fixed number of slots, marked to market at every close. A slot is an equal share of the account on the day of entry, half long and half short, so the account never borrows.
// A signal is passed over when every slot is taken. Exits free their slot at the same close. If several signals come together, the one furthest from its average goes first. Idle money earns nothing. Half the cost is paid going in, half coming out.
// The same sums run on the page (acct in lib/nav.js). Here: how much hangs on the number of slots and on which signals happen to get one.
const {acct}=require('../lib/nav.js'),y=require('./year2023.js'),{st,D}=require('./stops.js'),me=require('./meanexit.js'),y0=y.d.findIndex(d=>d>=D.dates[0]),dates=[...y.d.slice(0,y0),...D.dates];
// one calendar: 2023 sessions, then the main file's. 20 January 2024, a special Saturday, is only in the 2023 file and counts as the session before
const at=(c,t)=>c.y!=='2023'?t+y0:t<y0?t:y0+D.dates.findLastIndex(d=>d<=y.d[t]);
const mark=c=>{const S=c.y==='2023'?y.st:st,[a,b]=c.k.split('/'),A=S[a].c,B=S[b].c,u=[];for(let t=c.i;t<=c.x;t++){const v=-c.s*((A[t]/A[c.i]-1)-(B[t]/B[c.i]-1))*100;u[at(c,t)-at(c,c.i)]=v===v?v:u[u.length-1]??0}return{k:c.k,z:c.z,i:at(c,c.i),x:at(c,c.x),open:c.how==='open'||!!c.due,u}};
const first=y.d.findIndex(d=>d>='2023-01-01'),last=dates.length-1;
module.exports={mark,dates,first,last,acct};
if(require.main===module){const f=(v,n=1)=>v.toFixed(n),sh=(n,r)=>{const yr={};let p=100;for(let i=first;i<=last;i++){yr[dates[i].slice(0,4)]=r.nav[i-first]}let o=100;console.log(n.padEnd(26),'end',f(r.end),'a year',f(r.cagr,2)+'%','fall',f(r.dd),'vol',f(r.vol),'used',f(r.used,0)+'%','took',r.took,'passed',r.passed,'|',...Object.entries(yr).map(([k,v])=>{const q=k+' '+f((v/o-1)*100);o=v;return q}))};
 for(const [n,q] of [['average',me.AVG],['far band',me.FAR],['2.95',me.W]]){const L=q.map(mark);for(const k of [5,10,20,40])sh(n+', '+k+' slots',acct(L,first,last,k,.3));sh(n+', 10 slots, no cost',acct(L,first,last,10,0));
  const R=[];let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;for(let j=0;j<300;j++)R.push(acct(L.map(c=>({...c,z:rnd()})),first,last,10,.3));const e=R.map(r=>r.cagr).sort((a,b)=>a-b),d=R.map(r=>r.dd).sort((a,b)=>a-b);console.log('  300 random orders, a year: 5%',f(e[15],2),'mid',f(e[150],2),'95%',f(e[285],2),'| fall mid',f(d[150]),'worst',f(d[0]))}}
