import json,numpy as np
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter
J=json.load(open('rule.json')); d=J['dates']; P=J['pairs']; T=J['trades']
el=sorted([r for r in P if r['hn']>=3],key=lambda r:-r['hnet']/r['hn']); q=len(el)//4; top={(r['a'],r['b']) for r in el[:q]}; low={(r['a'],r['b']) for r in el[-q:]}
g=lambda S:[(d[t['t']][:7],t['p']) for t in T if (t['a'],t['b']) in S]
def m(x): return np.mean([p for _,p in x])
A,B=g(top),g(low); rng=np.random.default_rng(1); mo=sorted({k for k,_ in A+B}); da={k:[p for j,p in A if j==k] for k in mo}; db={k:[p for j,p in B if j==k] for k in mo}; o=[];o2=[]
for _ in range(4000):
    s=rng.choice(mo,len(mo)); a=sum((da[k] for k in s),[]); b=sum((db[k] for k in s),[]); o.append(np.mean(a)-np.mean(b)); o2.append(np.mean(a))
print('top quarter',len(top),len(A),m(A),np.percentile(o2,[5,95]),'bottom',len(B),m(B),'diff 90% range',np.percentile(o,[5,95]))
W=Workbook(); F='Arial'; kind={'factor':'Same factor, other sector','sector':'Same sector'}; how={'reverted':'Reverted','stopped':'Stopped','time':'60-day limit','open':'Still open','left':'Left F&O'}
def sheet(name,head,rows,widths,fmt={}):
    w=W.create_sheet(name); w.append(head)
    for r in rows: w.append(r)
    for c in w[1]: c.font=Font(name=F,bold=True,color='FFFFFF'); c.fill=PatternFill('solid',fgColor='1F3A5F'); c.alignment=Alignment(wrap_text=True,vertical='center')
    w.row_dimensions[1].height=44; w.freeze_panes='B2'; w.auto_filter.ref=w.dimensions
    for i,x in enumerate(widths,1): w.column_dimensions[get_column_letter(i)].width=x
    for row in w.iter_rows(min_row=2):
        for c in row:
            c.font=Font(name=F,size=10)
            if c.column in fmt: c.number_format=fmt[c.column]
    return w
r1=lambda v:None if v is None or v!=v else round(v,2)
rr=[]
for r in J['rules']:
    for lab,s in (('2024-25',r['old']),('2026',r['now'])): rr.append([r['n'],lab,s['n']]+[r1(s[k]) for k in ('avg','se','win','aw','al','rev','stop','time','open','stopAvg','big','days')])
w=sheet('Rules compared',['Rule: entry Z, stop','Period','Trades','Average result %','Margin of error (1 SE)','Winners %','Average win %','Average loss %','Reverted %','Stopped %','Hit time limit %','Still open %','Average stopped trade %','Trades losing over 10%, %','Average days held'],rr,[26,10,9,11,12,10,10,10,10,10,11,10,12,13,10],{i:'0.0' for i in (6,7,8,9,10,11,12,13,14,15)}|{4:'0.00',5:'0.00'})
for row in w.iter_rows(min_row=2):
    if row[0].value=='2.5, stop 3':
        for c in row: c.fill=PatternFill('solid',fgColor='FFF2CC')
sheet('Pairs 2026',['Pair','Link type','Shared sector or factor','Trades','Reverted','Stopped','60-day limit','Still open','Left F&O','Winners','Total result %','Worst point on any trade %','Correlation excluding Nifty','2024-25 trades','2024-25 winners','2024-25 total result %','Z-score 30 Dec 2026'],[[r['a']+' / '+r['b'],kind[r['k']],r['link']]+[r[k] for k in ('n','rev','stop','time','open','left','win')]+[r1(r[k]) for k in ('net','worst','c')]+[r['hn'],r['hwin'],r1(r['hnet']),r1(r['z'])] for r in P if r['n']],[27,24,38]+[10]*14,{11:'0.0',12:'0.0',13:'0.00',16:'0.0',17:'0.0'})
T.sort(key=lambda t:(t['a'],t['b'],t['t']))
sheet('Trades 2026',['Pair','Shared sector or factor','Signal date','Z at signal','Entry date','Long','Short','Long entry price','Short entry price','Exit signal date','Exit date','Long exit price','Short exit price','Outcome','Sessions held','Result after costs %','Worst point %'],[[t['a']+' / '+t['b'],t['link'],d[t['t']],r1(t['z']),d[min(t['t']+1,len(d)-1)],t['a'] if t['s']<0 else t['b'],t['b'] if t['s']<0 else t['a']]+[r1(t[k]) for k in (('pa','pb') if t['s']<0 else ('pb','pa'))]+[d[t['end']] if t['how']!='open' else None,d[t['x']] if t['how']!='open' else None]+[r1(t[k]) for k in (('xa','xb') if t['s']<0 else ('xb','xa'))]+[how[t['how']],t['days'],r1(t['p']),r1(t['worst'])] for t in T],[27,34,12,9,12,14,14,11,11,12,12,11,11,13,10,11,10],{i:'#,##0.00' for i in (8,9,12,13)}|{4:'0.00',16:'0.0',17:'0.0'})
n=W['Sheet']; n.title='Read me'; n.column_dimensions['A'].width=112
for l in ['Pairs with a Z-score stop loss (research)','','Prices: every order is spread over the session and priced at the stock’s volume-weighted average for that day (VWAP), from NSE’s daily file, unless a row says same-day close.','Entry: first close where the Z-score of the price ratio is at or beyond 2.5 either way. Skipped if it is already at 3 or more. Bought and sold over the next session, at its volume-weighted average price (VWAP), equal money on each side.','Stop: first close where the Z-score is at or beyond 3 on the same side. Out over the next session.','Target: the ratio is back at the 60-session average it had on the signal day. Out over the next session.','Time limit: 60 sessions. If a stock leaves F&O, out on its last day. A new trade needs a fresh crossing of 2.5.','Costs: an assumed 0.3% per trade. Results are % of one leg. Prices are adjusted for splits and bonuses, not dividends. Futures basis and financing are not counted.','','Rules compared: 1,297-odd pairs that share a sector or a factor. 2024-25 is for choosing a rule and 2026 is for checking it. The rule asked for is highlighted.','"Frozen stop" measures Z with the average and standard deviation of the signal day, so it does not drift. "Loss stop" is a loss on the trade in % of one leg.','Margin of error counts trades that start in the same month as related. Trades overlap across pairs, so they are not independent.','Pairs 2026: ranked by trades that reverted less those stopped or timed out, then by result.','Open trades are at 30 Dec 2026 prices.']: n.append([l])
for row in n.iter_rows():
    for c in row: c.font=Font(name=F,size=14 if c.row==1 else 10,bold=c.row==1); c.alignment=Alignment(wrap_text=True,vertical='top')
n['A9']=n['A9'].value.replace('1,297-odd pairs that share a sector or a factor','every pair that shares a sector or a factor')
W.save('workbooks/pairs_stop_loss.xlsx'); print({s.title:s.max_row-1 for s in W})
