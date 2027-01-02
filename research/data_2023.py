# Builds data_2023.json from NSE's daily cash and F&O files, board-meeting dates and corporate actions. Run once; the JSON is what the tests read.
# Usage: python3 data_2023.py <folder with cm_ok.json, fo.json, api.json>
import json,os,sys,datetime as dt
H=os.path.dirname(os.path.abspath(__file__)); W=sys.argv[1]; J=lambda f:json.load(open(os.path.join(W,f)))
cm,fo,api=J('cm_ok.json'),J('fo.json'),J('api.json')
OLD={'LTF':['L&TFH'],'ICICILIFE':['ICICIPRULI'],'SHRIRAMFIN':['SRTRANSFIN']}      # names used before a change of symbol
MORE={'NESTLEIND':['2023-02-16','2023-04-25','2023-07-27','2023-10-19'],'ABB':['2023-05-03'],'APOLLOHOSP':['2023-02-14']}   # missing from the exchange's meeting list
iso=lambda s:dt.datetime.strptime(s,'%d-%b-%Y').strftime('%Y-%m-%d')
days=[d for d in sorted(cm) if d<='2024-01-31']
P=sorted({s for x in json.load(open(H+'/../config/pairs.json')) for s in (x['a'],x['b'])}); out={}
for s in P:
    names=[s]+OLD.get(s,[]); ca=[(iso(d),f) for n,d,_,f in api['ca'] if n in names and f]; c=[]; raw=[]
    for d in days:
        v=next((cm[d][n][0] for n in names if n in cm[d]),None); raw.append(v)
        k=1
        for x,f in ca:
            if d<x<='2024-01-31': k*=f
        c.append(None if v is None else round(v*k,4))
    if not any(c): print('no 2023 prices',s); continue
    for i in range(1,len(days)):
        if c[i] and c[i-1] and abs(c[i]/c[i-1]-1)>.13: print('large move',s,days[i],f'{c[i]/c[i-1]-1:+.1%}','(raw',raw[i-1],'to',raw[i],')')
    res=sorted({iso(d) for n,d in api['bm'] if n in names}|set(MORE.get(s,[])))
    out[s]=dict(c=c,fo=[1 if d in fo and any(n in fo[d] for n in names) else 0 for d in days],res=res)
json.dump(dict(dates=days,stocks=out),open(H+'/data_2023.json','w'),separators=(',',':'))
print(len(days),'sessions',days[0],days[-1],len(out),'stocks, in F&O at some point in 2023:',sum(any(f for d,f in zip(days,x['fo']) if d[:4]=='2023') for x in out.values()))
# against the prices used for 2024 on: one constant ratio per stock over January 2024
h=open(H+'/data_2026-12-30.html',encoding='utf-8').read(); a=h.index('>',h.index('<script id="data"'))+1; D=json.loads(h[a:h.index('</script>',a)]); bad=0
for s,x in out.items():
    q=json.loads(D['stocks'][s]['a']); r=[q['c'][D['dates'].index(d)]/c for d,c in zip(days,x['c']) if d in D['dates'] and c and q['c'][D['dates'].index(d)]]
    f=[(q['oi'][D['dates'].index(d)] is not None)==bool(v) for d,v in zip(days,x['fo']) if d in D['dates']]
    if r and max(r)/min(r)-1>.002 or not all(f): bad+=1; print('differs',s,f'{min(r):.4f} {max(r):.4f}',len(f)-sum(f),'F&O days')
print('January 2024 overlap:',len(D['dates'][:sum(d in D['dates'] for d in days)]),'sessions, stocks that differ',bad)
print('fewer than 4 results dates in 2023',{s:[d for d in x['res'] if d[:4]=='2023'] for s,x in out.items() if sum(d[:4]=='2023' for d in x['res'])!=4})
