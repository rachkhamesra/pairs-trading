import json
src=open('book4.py').read(); a=src.index("def sheet("); z=src.index("g={'2024-25'")
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter
r=lambda v:None if v is None or v!=v else round(v,2); F='Arial'; b=Workbook(); exec(src[a:z]); J=json.load(open('base.json')); d=J['dates']
sheet('Pairs',['Pair','Sector','Trades','Won','Total %','2025 total %','2026 total %','Worst trade %','Stopped','30 DMA tag: trades','30 DMA tag: won','30 DMA tag: total %','SDs from average, 30 Dec 2026','Open since','Long','Short','Open trade so far %'],[[x['p'],x['g'],x['n'],x['w'],r(x['tot']),r(x['a']),r(x['b']),r(x['worst']),x['st'],x['ln'],x['lw'],r(x['lt']),r(x['z'])]+([x['open'][q] for q in 'dls']+[r(x['open']['p'])] if x['open'] else [None]*4) for x in J['rows']],[28,36]+[11]*15,{i:'0.0' for i in (5,6,7,8,12,17)}|{13:'0.00'})
how={'target':'Back at average','stopped':'Stopped','open':'Still open','left':'Left F&O'}
sheet('Trades',['Pair','Signal date','SDs at signal','Long','Short','Entry','Exit','Outcome','Sessions held','Result after costs %','Worst point %','Expensive stock below its 30 DMA'],[[t['a']+' / '+t['b'],d[t['t']],r(t['z']),t['a'] if t['s']<0 else t['b'],t['b'] if t['s']<0 else t['a'],d[t['i']],d[t['x']] if t['how']!='open' else None,how[t['how']],t['days'],r(t['p']),r(t['worst']),'No' if t['du'] else 'Yes'] for t in sorted(J['all'],key=lambda t:(t['t'],t['a']))],[28,12,11,14,14,12,12,15,10,11,11,14],{3:'0.00',10:'0.0',11:'0.0'})
n=b['Sheet']; n.title='Read me'; n.column_dimensions['A'].width=112
for l in ['Bollinger Band base version (research)','','Prices: every order is spread over the session and priced at the stock’s volume-weighted average for that day (VWAP), from NSE’s daily file, unless a row says same-day close.','Entry: the session after the price ratio first closes 1.95 or more standard deviations from its 20-session average, skipped at 2.5 or more. Exit: the session after it is back at the average, or past 2.5 on the same side.','No band-spread filter, no trend filter. The 30 DMA tag marks trades where the expensive stock was below its own 30 DMA on the signal day; it is shown separately.','Results are % of one leg, 2025-26, after an assumed 0.3% per trade. Dividends, futures basis and financing are not counted. Open trades are at 30 Dec 2026 prices.']: n.append([l])
for row in n.iter_rows():
    for c in row: c.font=Font(name=F,size=14 if c.row==1 else 10,bold=c.row==1); c.alignment=Alignment(wrap_text=True,vertical='top')
b.save('workbooks/pairs_bollinger_base.xlsx')
