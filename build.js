#!/usr/bin/env node
// Builds site/ from the market data inside the Daily Tape page. node build.js [page.html or URL]
const fs=require('fs'),path=require('path'),{run,calm,stock,path:walk,E}=require('./lib/bands.js'),J=f=>JSON.parse(fs.readFileSync(path.join(__dirname,f),'utf8')),r=J('config/rules.json'),L=J('config/pairs.json');
const part=(h,id)=>{const k=h.indexOf(`<script id="${id}"`);if(k<0)throw Error(`no "${id}" block: is the source page locked or changed?`);const a=h.indexOf('>',k)+1;return JSON.parse(h.slice(a,h.indexOf('</script>',a)))};
async function main(){const src=process.argv[2]||r.source;let h;if(/^https?:/.test(src)){const q=await fetch(src);if(!q.ok)throw Error(`source page: HTTP ${q.status}`);h=await q.text()}else h=fs.readFileSync(src,'utf8');
 const D=part(h,'data'),N=D.dates.length,from=D.dates.findIndex(d=>d>=r.from);if(from<0||N-from<500)throw Error('source history is too short');
 const X=part(h,'sector-data'),S={},miss=[],raw=s=>{const q=D.stocks[s];return q&&(typeof q.a==='string'?JSON.parse(q.a):q.a)};
 // every stock that has been in F&O, so the page can chart and test any two of them
 for(const s in D.stocks){const a=raw(s);if(a.oi&&a.oi.some(v=>v!=null))S[s]=stock(a)}for(const s of new Set(L.filter(x=>!x.watch).flatMap(x=>[x.a,x.b])))if(!S[s])miss.push(s);
 // a pair marked watch starts by itself once both stocks have F&O data
 const radar=L.filter(x=>x.watch&&!(S[x.a]&&S[x.b])).map(x=>({a:x.a,b:x.b,why:x.watch}));
 // results as session numbers: past ones from the source, then the next announced one, counted on in weekdays (26 January is a holiday)
 const extra=J('config/results_extra.json'),res={},next={},last=D.dates[N-1],ahead=d=>{let i=N-1;const q=new Date(last+'T00:00Z'),e=new Date(d+'T00:00Z');while(q<e){q.setUTCDate(q.getUTCDate()+1);if(q.getUTCDay()%6&&q.toISOString().slice(5,10)!=='01-26')i++}return e.getUTCDay()%6?i:i+1};
 for(const s in S){const e=X.res?.[s]?.length?[...X.res[s]]:(extra[s]||[]).map(x=>D.dates.findIndex(d=>d>=x)).filter(t=>t>=0),n=D.stocks[s].result?.date;if(n>last){e.push(ahead(n));next[s]=n}if(e.length)res[s]=e}
 // the day's volume-weighted average price, as a part of the close: trades are done at it. Days after research/vwap.json ends come from NSE's daily file; a day that cannot be had is dealt at the close
 const V=J('research/vwap.json'),vx=Object.fromEntries(V.dates.map((d,i)=>[d,i])),late=D.dates.filter(d=>vx[d]==null&&d>V.dates.at(-1)),novw=[],got={};
 const daily=async d=>{const [y,m,q]=d.split('-');for(let k=0;k<4;k++){try{const g=await fetch(`https://nsearchives.nseindia.com/products/content/sec_bhavdata_full_${q}${m}${y}.csv`,{headers:{'User-Agent':'Mozilla/5.0'},signal:AbortSignal.timeout(25e3)});if(g.ok){const o={};for(const l of (await g.text()).split('\n')){const x=l.split(',').map(v=>v.trim());if(x.length>9&&(x[1]==='EQ'||x[1]==='BE')&&+x[8]>0&&+x[9]>0)o[x[0]]=Math.round((x[9]/x[8]-1)*1e4)}if(o.RELIANCE!=null)return got[d]=o}}catch(e){}await new Promise(z=>setTimeout(z,1500*(k+1)))}novw.push(d)};
 for(let i=0;i<late.length;i+=8)await Promise.all(late.slice(i,i+8).map(daily));
 const vk=(s,d)=>vx[d]!=null?V.k[s]?.[vx[d]]:got[d]?.[s],deals=(s,c,dates)=>Float64Array.from(c,(v,t)=>{const k=vk(s,dates[t]);return k==null?NaN:v*(1+k/1e4)});
 for(const s in S)S[s].e=deals(s,S[s].c,D.dates);
 const R4=v=>v===v&&v!=null?+(+v).toFixed(4):null,pairs=[];for(const x of L){if(!S[x.a]||!S[x.b])continue;const o=run(S[x.a],S[x.b],calm(r,res[x.a],res[x.b]),from),k=c=>({t:c.t,i:c.i,x:c.x,s:c.s,z:R4(c.z),w:R4(c.w),h:c.how,d:c.due?1:0,p:R4(c.p),m:R4(c.worst),n:c.days,g:G(c.e50),e:G(c.cross),v:R4(c.lv*1e3)/1e3}),G=v=>v==null?null:v?1:0;
  pairs.push({a:x.a,b:x.b,g:x.sector,c:x.corr2024,f:x.picked||0,t:o.trades.map(k),sig:o.signal?{s:o.signal.s,z:R4(o.signal.z),w:R4(o.signal.w),g:G(o.signal.e50),e:G(o.signal.cross),v:R4(o.signal.lv*1e3)/1e3}:null,skip:o.skip&&{z:R4(o.skip.z)}})}
 if(pairs.length<35)throw Error(`only ${pairs.length} of ${L.length} pairs have data; missing ${miss}`);
 const px={},fo={},gr={};for(const s of Object.keys(S).sort()){const q=S[s],f=[];px[s]=Array.from(q.c,v=>v===v?+v.toPrecision(8):null);for(let t=0;t<N;t++)if(E.inFo(q,t)){if(f.length&&f.at(-1)[1]===t-1)f.at(-1)[1]=t;else f.push([t,t])}fo[s]=f;if(X.groups?.[s])gr[s]=X.groups[s];}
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
 const T=pairs.flatMap(p=>p.t);console.log(`${D.dates[N-1]}: ${Object.keys(S).length} F&O stocks, ${pairs.length} pairs, ${T.length} trades, average ${(T.reduce((s,c)=>s+c.p,0)/T.length).toFixed(3)}%, ${pairs.filter(p=>p.sig).length} new signals, ${(out.length/1e6).toFixed(2)} MB${(novw.length?', no average price for '+novw:'')+(miss.length?', missing '+miss:'')+(radar.length?', on the radar '+radar.map(x=>x.a+'/'+x.b):'')}`)}
main().catch(e=>{console.error(e.message);process.exit(1)});
