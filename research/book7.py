import json
src=open('book4.py').read(); a=src.index("def sheet("); z=src.index("g={'2024-25'")
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter
r=lambda v:None if v is None or v!=v else round(v,2); F='Arial'; b=Workbook(); exec(src[a:z]); J=json.load(open('bbs.json')); d=json.load(open('walk.json'))['dates']
k=('avg','se','win','need','aw','al','days','big','worst')
sheet('Stops compared',['Rule (entry 1.95)','Pairs','Trades taken','Trades','Average result %','Margin of error (1 SE)','Winners %','Winners needed %','Average win %','Average loss %','Sessions held','Losing over 10%, %','Worst trade %','2025 average %','2026 average %','Stopped %','Back at average %','Stopped trades matched to no-stop','Average with the stop %','Same trades held on %','Held on: would have won %'],[[x['n'].replace(' (asked)',''),'40-pair list' if x['u']=='list' else 'Other same-sector pairs','Filtered' if x['fl'] else 'All',x['s']['n'],*[r(x['s'][q]) for q in k],r(x['y'][0]),r(x['y'][1]),r(x['stop']),r(x['target']),x['k'] or None,r(x['got']),r(x['held']),r(x['back'])] for x in J['res']],[36,24,11]+[11]*18,{i:'0.00' for i in (5,6,14,15,19,20)}|{i:'0.0' for i in (7,8,9,10,11,12,13,16,17,21)})
how={'target':'Back at average','stopped':'Stopped','open':'Still open','left':'Left F&O'}
for n,c in (('Trades, moving stop 2.25','a'),('Trades, signal-day stop 2.25','f')):
    T=sorted(J['trd'][c],key=lambda t:(t['t'],t['a'])); sheet(n,['Pair','Signal date','SDs at signal','Long','Short','Entry','Exit','Outcome','Sessions held','Result after costs %','Worst point %','Passes the filter'],[[t['a']+' / '+t['b'],d[t['t']],r(t['z']),t['a'] if t['s']<0 else t['b'],t['b'] if t['s']<0 else t['a'],d[t['i']],d[t['x']] if t['how']!='open' else None,how[t['how']],t['days'],r(t['p']),r(t['worst']),'No' if t['du'] else 'Yes'] for t in T],[28,12,11,14,14,12,12,15,10,11,11,11],{3:'0.00',10:'0.0',11:'0.0'})
n=b['Sheet']; n.title='Read me'; n.column_dimensions['A'].width=112
for l in ['Stop losses on the Bollinger Band pairs (research)','','Entry: next close after the price ratio closes 1.95 standard deviations or more from its 20-session average. Exit: next close after it is back at the moving average, or after the stop.','A signal already at or past the stop is skipped, so tighter stops take fewer trades. "No stop, skip signals past 2.25" takes the same kind of signal as the 2.25 stop, without the stop.','Moving bands: distance from the 20-session average as it moves. Signal-day bands: the average and standard deviation stay as they were on the signal day.','Filtered: only trades where the expensive stock is below its own 30 DMA on the signal day. The filter was found in this same data.','Results are % of one leg, 2025-26, after an assumed 0.3% per trade. Dividends, futures basis and financing are not counted. Daily closes only.']: n.append([l])
for row in n.iter_rows():
    for c in row: c.font=Font(name=F,size=14 if c.row==1 else 10,bold=c.row==1); c.alignment=Alignment(wrap_text=True,vertical='top')
b.save('workbooks/pairs_bollinger_stops.xlsx'); print({s.title:s.max_row-1 for s in b})
