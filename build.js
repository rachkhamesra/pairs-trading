#!/usr/bin/env node
// Builds site/ from the market data inside the Daily Tape page. node build.js [page.html or URL]
const fs=require('fs'),path=require('path'),{run,stock,bands,sma}=require('./lib/bands.js'),J=f=>JSON.parse(fs.readFileSync(path.join(__dirname,f),'utf8')),r=J('config/rules.json'),L=J('config/pairs.json');
const part=(h,id)=>{const k=h.indexOf(`<script id="${id}"`);if(k<0)throw Error(`no "${id}" block: is the source page locked or changed?`);const a=h.indexOf('>',k)+1;return JSON.parse(h.slice(a,h.indexOf('</script>',a)))};
async function main(){const src=process.argv[2]||r.source;let h;if(/^https?:/.test(src)){const q=await fetch(src);if(!q.ok)throw Error(`source page: HTTP ${q.status}`);h=await q.text()}else h=fs.readFileSync(src,'utf8');
 const D=part(h,'data'),N=D.dates.length,from=D.dates.findIndex(d=>d>=r.from);if(from<60)throw Error('source history starts too late for the 2025 test');
 const S={},miss=[];for(const s of new Set(L.flatMap(x=>[x.a,x.b]))){const q=D.stocks[s];if(!q){miss.push(s);continue}S[s]=stock(typeof q.a==='string'?JSON.parse(q.a):q.a)}
 const R4=v=>v===v&&v!=null?+(+v).toFixed(4):null,pairs=[];for(const x of L){if(!S[x.a]||!S[x.b])continue;const o=run(S[x.a],S[x.b],r,from),k=c=>({t:c.t,i:c.i,x:c.x,s:c.s,z:R4(c.z),w:R4(c.w),h:c.how,d:c.due?1:0,p:R4(c.p),m:R4(c.worst),n:c.days,g:c.tag?1:0});
  pairs.push({a:x.a,b:x.b,g:x.sector,c:x.corr2024,t:o.trades.map(k),sig:o.signal?{s:o.signal.s,z:R4(o.signal.z),w:R4(o.signal.w),g:o.signal.tag?1:0}:null})}
 if(pairs.length<35)throw Error(`only ${pairs.length} of ${L.length} pairs have data; missing ${miss}`);
 const px={};for(const s in S)px[s]=Array.from(S[s].c,v=>v===v?+v.toFixed(2):null);
 const data={dates:D.dates,from,r,pairs,px,miss,tests:J('research/results.json')},w=f=>fs.readFileSync(path.join(__dirname,'web',f),'utf8'),js=v=>JSON.stringify(v).replace(/</g,'\\u003c');
 const out=w('page.html').replace('%%CSS%%',()=>w('page.css')).replace('%%DATA%%',()=>js(data)).replace('%%LIB%%',()=>sma.toString()+'\n'+bands.toString()).replace('%%JS%%',()=>w('page.js'));
 fs.mkdirSync(path.join(__dirname,'site/workbooks'),{recursive:true});fs.writeFileSync(path.join(__dirname,'site/index.html'),out);
 for(const f of fs.readdirSync(path.join(__dirname,'research/workbooks')))fs.copyFileSync(path.join(__dirname,'research/workbooks',f),path.join(__dirname,'site/workbooks',f));
 fs.copyFileSync(path.join(__dirname,'research/pairs_2026.html'),path.join(__dirname,'site/reverted-2026.html'));
 const T=pairs.flatMap(p=>p.t);console.log(`${D.dates[N-1]}: ${pairs.length} pairs, ${T.length} trades, average ${(T.reduce((s,c)=>s+c.p,0)/T.length).toFixed(3)}%, ${pairs.filter(p=>p.sig).length} new signals, ${(out.length/1e6).toFixed(2)} MB${miss.length?', missing '+miss:''}`)}
main().catch(e=>{console.error(e.message);process.exit(1)});
