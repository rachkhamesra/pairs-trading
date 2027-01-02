import json
src=open('book4.py').read(); a=src.index("def sheet("); z=src.index("g={'2024-25'")
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter
r=lambda v:None if v is None or v!=v else round(v,2); F='Arial'; b=Workbook(); exec(src[a:z]); J=json.load(open('wid.json')); d=json.load(open('walk.json'))['dates']; u={'list':'40-pair list','rest':'Other same-sector pairs','ntpc':'NTPC / POWERGRID'}
k=('avg','se','win','need','aw','al','days','big','worst'); H=['Trades','Average result %','Margin of error (1 SE)','Winners %','Winners needed %','Average win %','Average loss %','Sessions held','Losing over 10%, %','Worst trade %','Total %','2025 average %','2026 average %','Stopped %','Hit target %']; fm={i:'0.00' for i in (5,6,15,16)}|{i:'0.0' for i in list(range(7,15))+[17,18]}
S=lambda x:[x['s']['n']]+[r(x['s'].get(q)) for q in k]+[r(x['tot']),r(x['a25'].get('avg')),r(x['a26'].get('avg')),r(x['stop']),r(x['target'])]
A=[x for x in J['out'] if ': spread' not in x['n']]; B=[x for x in J['out'] if ': spread' in x['n']]
for n,L in (('Rules compared',A),('By band spread, stop 2.5',B)): sheet(n,['Pairs','Rule','Trades taken']+H,[[u[x['u']],x['n'],'Filtered' if x['fl'] else 'All']+S(x) for x in L],[26,46,11]+[11]*15,fm)
how={'target':'Target','stopped':'Stopped','open':'Still open','left':'Left F&O'}
for n,c in (('Trades, 8%+, to average','a'),('Trades, 8%+, hold to 1.5','h')):
    T=sorted(J[c],key=lambda t:(t['t'],t['a'])); sheet(n,['Pair','Signal date','SDs at signal','Band spread %','Long','Short','Entry','Exit','Outcome','Sessions held','Result after costs %','Worst point %','Passes the trend filter'],[[t['a']+' / '+t['b'],d[t['t']],r(t['z']),r(3.9*t['sd']/t['m']*100),t['a'] if t['s']<0 else t['b'],t['b'] if t['s']<0 else t['a'],d[t['i']],d[t['x']] if t['how']!='open' else None,how[t['how']],t['days'],r(t['p']),r(t['worst']),'No' if t['du'] else 'Yes'] for t in T],[28,12,11,11,14,14,12,12,12,10,11,11,11],{3:'0.00',4:'0.0',11:'0.0',12:'0.0'})
sheet('How often 8%+ by pair',['Pair','Share of days at 8% or more %'],[[x[0].replace('/',' / '),r(x[1])] for x in J['days']],[30,16],{2:'0'})
n=b['Sheet']; n.title='Read me'; n.column_dimensions['A'].width=112
for l in ['Holding to the other side, and a minimum band spread (research)','','Prices: every order is spread over the session and priced at the stock’s volume-weighted average for that day (VWAP), from NSE’s daily file, unless a row says same-day close.','Entry: the session after the ratio first closes 1.95 or more standard deviations from its 20-session average, skipped if already past the stop. Stop: out over the session after 2.5 (or 2.75) on the moving bands.','Target: back at the average, or 1.5 standard deviations on the other side, on the moving bands. No time limit.','Band spread: upper band minus lower band at 1.95, as a % of the 20-session average ratio, on the signal day.','Filtered: only trades where the expensive stock is below its own 30 DMA on the signal day. The filter was found in this same data.','Results are % of one leg, 2025-26, after an assumed 0.3% per trade. Dividends, futures basis and financing are not counted. Open trades are at 30 Dec 2026 prices.','How often by pair: share of sessions with a spread of 8% or more, from about the start of 2025.']: n.append([l])
for row in n.iter_rows():
    for c in row: c.font=Font(name=F,size=14 if c.row==1 else 10,bold=c.row==1); c.alignment=Alignment(wrap_text=True,vertical='top')
b.save('workbooks/pairs_band_spread.xlsx'); print({s.title:s.max_row-1 for s in b}); p=sorted([t['p'] for t in J['a'] if not t['du']]); print(sum(p),sum(p[-5:]),[(t['a'],t['b'],d[t['i']],round(t['p'],1)) for t in sorted(J['a'],key=lambda t:-t['p']) if not t['du']][:5])
