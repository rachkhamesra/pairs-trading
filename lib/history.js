// Puts the saved days from NSE (data/nse) after the starting history (data/seed.json): one calendar, closes on one share basis, F&O membership and results dates.
const fs=require('fs'),path=require('path'),{factor}=require('./nse.js');
// one results meeting per company and quarter: dates closer together than 45 days are one event, and the newest notice wins. [[date, when the notice came out, 1 if from the website feed]]. The daily archive goes on repeating a date after it was changed, so the feed wins where it has the meeting
function latest(L){const q=[...L].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0),o=[];let g=[];const out=()=>{if(g.length)o.push(g.reduce((a,b)=>((b[2]||0)-(a[2]||0)||(b[1]>=a[1]?1:-1))>0?b:a)[0]);g=[]};for(const x of q){if(g.length&&Date.parse(x[0])-Date.parse(g.at(-1)[0])>45*864e5)out();g.push(x)}out();return o}
// notes: what NSE's website feeds said, {bm, ca}, next to the notices in the daily files
function join(seed,days,ren=[],notes={bm:[],ca:[]}){const warn=[],W=days.filter(x=>x.d>seed.asof).sort((a,b)=>a.d<b.d?-1:1),/* special weekend sessions are left out, as in the starting history; their notices still count */D=W.filter(x=>new Date(x.d).getUTCDay()%6),dates=[...seed.dates,...D.map(x=>x.d)],n0=seed.dates.length,N=dates.length;
 // a stock that changes its symbol keeps the one it has here, so its history stays in one piece
 const old={};for(const [a,b,d] of ren.filter(x=>x[2]>seed.asof&&x[0]!==x[1]).sort((x,y)=>x[2]<y[2]?-1:1)){const k=old[a]||a;if(seed.c[k]&&!seed.c[b])old[b]=k}const sy=s=>old[s]||s;
 const fo={},c={},vw={},want=new Set(Object.keys(seed.fo));for(const x of D)for(const s of x.fo||[])want.add(sy(s));
 for(const s of want){c[s]=[...(seed.c[s]||[])];while(c[s].length<n0)c[s].unshift(null);c[s].length=N;c[s].fill(null,n0);vw[s]=Array(N).fill(null);fo[s]=Array(N).fill(false);for(const [a,b] of seed.fo[s]||[])fo[s].fill(true,a,b+1)}
 for(const d in seed.vw||{})for(const s in seed.vw[d])vw[s][dates.indexOf(d)]=seed.vw[d][s];
 const op={};D.forEach((x,i)=>{const t=n0+i;for(const s in x.p){const k=sy(s);if(!want.has(k))continue;c[k][t]=x.p[s][0];vw[k][t]=x.p[s][1];if(x.p[s][2])op[k+x.d]=x.p[s][2]}if(x.fo)for(const s of x.fo)fo[sy(s)][t]=true;else for(const s of want)fo[s][t]=fo[s][t-1];if(x.gone)warn.push(`${x.d}: NSE had no ${x.gone.join(', ')}`)});
 // splits, bonuses and demergers: closes before the ex-date are put on the new share basis
 const ev={};for(const [s,ex,p] of [...W.flatMap(x=>x.ca),...notes.ca])if(want.has(sy(s))&&ex>seed.asof)((ev[sy(s)]??={})[ex]??=new Set()).add(p);const acts=[];
 for(const s in ev)for(const ex of Object.keys(ev[s]).sort()){const t=dates.findIndex(d=>d>=ex);if(t<n0)continue;let b=t-1;while(b>=0&&c[s][b]==null)b--;if(b<0||c[s][t]==null)continue;const F=Object.assign({},...[...ev[s][ex]].map(factor)),raw=c[s][t]/c[s][b];let f=(F.bonus||1)*(F.split||1);if(F.demerger&&op[s+dates[t]])f=op[s+dates[t]]/c[s][b];if(f===1)continue;
  // the notice and the price must agree; if not, the date was probably moved and a later notice has the new one
  if(Math.abs(raw/f-1)>.25&&Math.abs(raw-1)<Math.abs(raw/f-1)){warn.push(`${s} ${ex}: ${[...ev[s][ex]].join(' + ')} did not show in the price (${raw.toFixed(3)}), not adjusted`);continue}
  for(let i=0;i<t;i++)if(c[s][i]!=null)c[s][i]*=f;acts.push([s,dates[t],+f.toFixed(5),[...ev[s][ex]].join(' + ')])}
 // a fall to almost exactly a half, a third, a fifth... without a notice is a split NSE's files left out; any other large move is real until someone has looked
 for(const s of want)for(let t=n0;t<N;t++){const a=c[s][t-1],b=c[s][t];if(!(a&&b&&fo[s][t])||Math.abs(b/a-1)<=.25)continue;const f=[1/2,1/3,1/4,1/5,1/10,1/20].find(x=>Math.abs(b/a/x-1)<.06);if(f){for(let i=0;i<t;i++)if(c[s][i]!=null)c[s][i]*=f;acts.push([s,dates[t],f,'no notice, read from the price']);warn.push(`${s} ${dates[t]}: price fell to 1/${Math.round(1/f)} with no notice, treated as a split, check it`)}else warn.push(`${s} ${dates[t]}: moved ${((b/a-1)*100).toFixed(0)}% in a day with no split or bonus notice, check it`)}
 const m={},last=dates[N-1],res={},next={};for(const s in seed.res)if(want.has(s))m[s]=seed.res[s].map(d=>[d,d>seed.asof?seed.asof:d]);for(const x of W)for(const [s,d] of x.bm)if(want.has(sy(s)))(m[sy(s)]??=[]).push([d,x.d]);for(const [s,d,at] of notes.bm)if(want.has(sy(s))&&d>=dates[0]&&d>seed.asof)(m[sy(s)]??=[]).push([d,at,1]);
 for(const s in m){const L=latest(m[s]);res[s]=L.filter(d=>d>=dates[0]&&d<=last);const n=L.find(d=>d>last);if(n)next[s]=n}
 return{dates,c,vw,fo,res,next,acts,warn,groups:seed.groups}}
const load=root=>{const d=path.join(root,'data'),J=f=>JSON.parse(fs.readFileSync(path.join(d,f))),q=path.join(d,'nse');return join(J('seed.json'),fs.existsSync(q)?fs.readdirSync(q).filter(f=>/^\d{4}-\d\d-\d\d\.json$/.test(f)).map(f=>J('nse/'+f)):[],fs.existsSync(path.join(d,'renames.json'))?J('renames.json'):[],fs.existsSync(path.join(d,'notices.json'))?J('notices.json'):undefined)};
module.exports={join,load,latest};
