#!/usr/bin/env node
// Builds site/ from the prices saved in data/ (update.js adds the new days from NSE's files). node build.js [--old to build on prices that are out of date]
const fs=require('fs'),path=require('path'),{run,calm,stock,path:walk,E}=require('./lib/bands.js'),{load}=require('./lib/history.js'),J=f=>JSON.parse(fs.readFileSync(path.join(__dirname,f),'utf8')),r=J('config/rules.json'),L=J('config/pairs.json');
async function main(){const D=load(__dirname),N=D.dates.length,from=D.dates.findIndex(d=>d>=r.from),S={},miss=[];if(from<0||N-from<500)throw Error('the history is too short');
 // more than three weekdays without a new session is longer than any holiday: stop, so the page is not rebuilt on old prices as if nothing were wrong
 let old=0;for(let t=Date.parse(D.dates[N-1])+864e5,e=Date.now()+5.5*36e5-864e5;t<=e;t+=864e5)if(new Date(t).getUTCDay()%6)old++;if(old>3&&!process.argv.includes('--old'))throw Error(`no new prices from NSE since ${D.dates[N-1]}`);
 // every stock that has been in F&O, so the page can chart and test any two of them
 for(const s in D.c)S[s]=stock({c:D.c[s],oi:D.fo[s].map(v=>v?1:null)});for(const s of new Set(L.filter(x=>!x.watch).flatMap(x=>[x.a,x.b])))if(!S[s])miss.push(s);
 // a pair marked watch starts by itself once both stocks have F&O data
 const radar=L.filter(x=>x.watch&&!(S[x.a]&&S[x.b])).map(x=>({a:x.a,b:x.b,why:x.watch}));
 // results as session numbers: past ones, then the next announced one, counted on in weekdays (26 January is a holiday)
 const res={},next={},last=D.dates[N-1],ahead=d=>{let i=N-1;const q=new Date(last+'T00:00Z'),e=new Date(d+'T00:00Z');while(q<e){q.setUTCDate(q.getUTCDate()+1);if(q.getUTCDay()%6&&q.toISOString().slice(5,10)!=='01-26')i++}return e.getUTCDay()%6?i:i+1};
 for(const s in S){const e=[...new Set((D.res[s]||[]).map(x=>D.dates.findIndex(d=>d>=x)))],n=D.next[s];if(n){e.push(ahead(n));next[s]=n}if(e.length)res[s]=e}
 // the day's volume-weighted average price, as a part of the close: trades are done at it. Up to the end of research/vwap.json from there, then from the saved days; a day without one is dealt at the close
 const V=J('research/vwap.json'),vx=Object.fromEntries(V.dates.map((d,i)=>[d,i])),dx=Object.fromEntries(D.dates.map((d,i)=>[d,i])),novw=D.dates.filter((d,t)=>vx[d]==null&&d>V.dates.at(-1)&&!Object.values(D.vw).some(q=>q[t]!=null));
 const vk=(s,d)=>vx[d]!=null?V.k[s]?.[vx[d]]:D.vw[s]?.[dx[d]],deals=(s,c,dates)=>Float64Array.from(c,(v,t)=>{const k=vk(s,dates[t]);return k==null?NaN:v*(1+k/1e4)});
 for(const s in S)S[s].e=deals(s,S[s].c,D.dates);
 const R4=v=>v===v&&v!=null?+(+v).toFixed(4):null,pairs=[];for(const x of L){if(!S[x.a]||!S[x.b])continue;const o=run(S[x.a],S[x.b],calm(r,res[x.a],res[x.b]),from),k=c=>({t:c.t,i:c.i,x:c.x,s:c.s,z:R4(c.z),w:R4(c.w),h:c.how,d:c.due?1:0,p:R4(c.p),m:R4(c.worst),n:c.days,g:G(c.e50),e:G(c.cross),v:R4(c.lv*1e3)/1e3}),G=v=>v==null?null:v?1:0;
  pairs.push({a:x.a,b:x.b,g:x.sector,c:x.corr2024,f:x.picked||0,t:o.trades.map(k),sig:o.signal?{s:o.signal.s,z:R4(o.signal.z),w:R4(o.signal.w),g:G(o.signal.e50),e:G(o.signal.cross),v:R4(o.signal.lv*1e3)/1e3}:null,skip:o.skip&&{z:R4(o.skip.z)}})}
 if(pairs.length<35)throw Error(`only ${pairs.length} of ${L.length} pairs have data; missing ${miss}`);
 const px={},fo={},gr={};for(const s of Object.keys(S).sort()){const q=S[s],f=[];px[s]=Array.from(q.c,v=>v===v?+v.toPrecision(8):null);for(let t=0;t<N;t++)if(E.inFo(q,t)){if(f.length&&f.at(-1)[1]===t-1)f.at(-1)[1]=t;else f.push([t,t])}fo[s]=f;if(D.groups[s])gr[s]=D.groups[s];}
 // groups tested pair by pair without being on the list; the page runs the live rule on them
 const tested=J('config/tested.json').map(x=>{const q=x.stocks.filter(s=>S[s]);return{t:x.t,L:q.flatMap((a,i)=>q.slice(i+1).map(b=>[a,b]))}});
 // trades entered in 2023, from NSE's own files. For the Trades tab only: sessions count back from -1, the last one before the page's data starts
 const Y=J('research/data_2023.json'),y0=Y.dates.findIndex(d=>d>=D.dates[0]),yf=Y.dates.findIndex(d=>d>='2023-01-01'),yS={},yR={};for(const s in Y.stocks){const q=Y.stocks[s];yS[s]=stock({c:q.c,oi:q.fo.map(v=>v?1:null)});yS[s].e=deals(s,yS[s].c,Y.dates);yR[s]=q.res.map(d=>Y.dates.findIndex(x=>x>=d)).filter(t=>t>=0)}
 // the page's calendar leaves out the special Saturday session of 20 January 2024: a trade closed then is dated the session before
 const at=t=>t<y0?t-y0:D.dates.findLastIndex(d=>d<=Y.dates[t]);
 // the result in % of one leg at each close, before costs, for the account on the Trades tab
 const days23=(A,B,c)=>{const u=[];walk(A,B,c).forEach((v,j)=>u[at(c.i+j)-at(c.i)]=+v.toFixed(3));return u};
 const y3={dates:Y.dates.slice(yf,y0),t:[r,{...r,...r.alt}].map(q=>{const o={};for(const p of pairs)if(yS[p.a]&&yS[p.b]){const t=run(yS[p.a],yS[p.b],calm(q,yR[p.a],yR[p.b]),yf).trades.filter(c=>c.t<y0&&c.how!=='open').map(c=>({t:at(c.t),i:at(c.i),x:at(c.x),s:c.s,z:R4(c.z),w:R4(c.w),h:c.how,d:0,p:R4(c.p),m:R4(c.worst),n:c.days,g:c.e50==null?null:+c.e50,e:c.cross==null?null:+c.cross,u:days23(yS[p.a],yS[p.b],c)}));if(t.length)o[p.a+'~'+p.b]=t}return o})};
 const holding=J('config/holding.json').filter(x=>x.own>=50&&S[x.a]&&S[x.b]);
 const vw={};for(const s in S)vw[s]=D.dates.map(d=>vk(s,d)??null);
 const data={dates:D.dates,vw,novw,holding,from,r,pairs,y3,px,fo,gr,res,next,miss,radar,tested,tests:J('research/results.json')},w=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),js=v=>JSON.stringify(v).replace(/</g,'\\u003c');
 // the page runs the same rule files as this build
 const lib=`const LIB={};${[['sector_engine'],['bands'],['tests'],['nav']].map(([f])=>`(()=>{const module={exports:{}},require=f=>LIB[f.slice(2,-3)];${w(`lib/${f}.js`)}\nLIB.${f}=module.exports})();`).join('\n')}`.replace(/<\/script/g,'<\\/script');
 const out=w('web/page.html').replace('%%CSS%%',()=>w('web/page.css')).replace('%%DATA%%',()=>js(data)).replace('%%LIB%%',()=>lib).replace('%%JS%%',()=>w('web/page.js'));
 fs.mkdirSync(path.join(__dirname,'site/workbooks'),{recursive:true});fs.writeFileSync(path.join(__dirname,'site/index.html'),out);
 for(const f of fs.readdirSync(path.join(__dirname,'research/workbooks')))fs.copyFileSync(path.join(__dirname,'research/workbooks',f),path.join(__dirname,'site/workbooks',f));
 fs.copyFileSync(path.join(__dirname,'research/pairs_2026.html'),path.join(__dirname,'site/reverted-2026.html'));
 for(const w of D.warn)console.log('::warning::'+w);
 const T=pairs.flatMap(p=>p.t);console.log(`${D.dates[N-1]}: ${Object.keys(S).length} F&O stocks, ${pairs.length} pairs, ${T.length} trades, average ${(T.reduce((s,c)=>s+c.p,0)/T.length).toFixed(3)}%, ${pairs.filter(p=>p.sig).length} new signals, ${(out.length/1e6).toFixed(2)} MB${(novw.length?', no average price for '+novw:'')+(miss.length?', missing '+miss:'')+(radar.length?', on the radar '+radar.map(x=>x.a+'/'+x.b):'')}`)}
main().catch(e=>{console.error(e.message);process.exit(1)});
