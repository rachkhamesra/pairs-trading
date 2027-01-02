// One account with n equal slots, marked to market at every close from session a to b. L: trades {k pair, z, i entry, x exit, open, u}; u is the result in % of one leg at each close from i to x, before costs.
// A slot is 1/n of the account at the close of entry, half on each leg, so gross exposure is never over the account at entry. Exits come before entries on the same close; the widest signal goes first. cost is % of one leg for the round trip, half paid each way.
function acct(L,a,b,n,cost){const q=[...L].filter(c=>c.i>=a&&c.i<=b).sort((x,y)=>x.i-y.i||Math.abs(y.z)-Math.abs(x.z)||(x.k<y.k?-1:1)),nav=new Float64Array(b-a+1);let cash=100,live=[],j=0,passed=0,slots=0,pk=100,dd=0,ddAt=a;const took=[];
 for(let t=a;t<=b;t++){const val=c=>c.leg*c.c.u[Math.min(t,c.c.x)-c.c.i]/100;live=live.filter(c=>{if(c.c.open||t<c.c.x)return true;cash+=val(c)-c.leg*cost/200;return false});
  let v=cash+live.reduce((s,c)=>s+val(c),0);const at=v;for(;j<q.length&&q[j].i===t;j++){if(live.length>=n){passed++;continue}const leg=at/n/2;cash-=leg*cost/200;v-=leg*cost/200;live.push({c:q[j],leg});took.push(q[j])}
  nav[t-a]=v;slots+=live.length;if(v>pk)pk=v;if(v/pk-1<dd){dd=v/pk-1;ddAt=t}}
 const R=[];for(let i=1;i<nav.length;i++)R.push(nav[i]/nav[i-1]-1);const m=R.reduce((s,r)=>s+r,0)/R.length,end=nav[nav.length-1];
 return{nav,end,cagr:((end/100)**(250/(nav.length-1||1))-1)*100,dd:dd*100,ddAt,vol:Math.sqrt(R.reduce((s,r)=>s+(r-m)**2,0)/R.length*250)*100,used:slots/nav.length/n*100,took:took.length,passed,list:took}}
module.exports={acct};
