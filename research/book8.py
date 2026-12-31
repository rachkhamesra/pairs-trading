import json
src=open('book4.py').read(); a=src.index("def sheet("); z=src.index("g={'2024-25'")
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter
r=lambda v:None if v is None or v!=v else round(v,2); F='Arial'; b=Workbook(); exec(src[a:z]); J=json.load(open('cool.json')); P=json.load(open('pre.json')); d=json.load(open('walk.json'))['dates']; u={'list':'40-pair list','rest':'Other same-sector pairs','ntpc':'NTPC / POWERGRID'}
k=('avg','se','win','need','aw','al','days','big','worst'); H=['Trades','Average result %','Margin of error (1 SE)','Winners %','Winners needed %','Average win %','Average loss %','Sessions held','Losing over 10%, %','Worst trade %','Total %','2025 average %','2026 average %']; fm={i:'0.00' for i in (5,6,15,16)}|{i:'0.0' for i in range(7,15)}
S=lambda x:[x['s']['n']]+[r(x['s'].get(q)) for q in k]+[r(x['tot']),r(x['a25'].get('avg')),r(x['a26'].get('avg'))]
sheet('Stop and cooldown',['Pairs','Stop and cooldown','Trades taken']+H,[[u[x['u']],('No stop' if x['n']=='No stop' else 'Stop '+x['n'])+(', 10-session cooldown' if x['cool'] else ', no cooldown'),'Filtered' if x['fl'] else 'All']+S(x) for x in J['out'] if not x.get('split')],[26,34,11]+[11]*13,fm)
nm={'Base':'No results rule','Cooldown 10':'Cooldown 10 after results','Out before + no entry 5 before':'Out before results, no entry in the 5 sessions before','Only skip entry 10 before':'No entry in the 10 sessions before results'}
sheet('Results-day rules',['Pairs','Rule','Trades taken']+H+['Stop'],[[u[x['u']],nm.get(x['n'],x['n']),'Filtered' if x['fl'] else 'All']+S(x)+['2.75' if x['mv'] else 'None'] for x in P['out']],[26,50,11]+[11]*14,fm)
how={'target':'Back at average','stopped':'Stopped','open':'Still open','left':'Left F&O'}
for n,L in (('Trades, 2.75','x'),('Trades, 2.75 and cooldown','s')):
    T=J['trd']['s'] if L=='s' else json.load(open('t275.json')); T.sort(key=lambda t:(t['t'],t['a'])); sheet(n,['Pair','Signal date','SDs at signal','Long','Short','Entry','Exit','Outcome','Sessions held','Result after costs %','Worst point %','Passes the filter'],[[t['a']+' / '+t['b'],d[t['t']],r(t['z']),t['a'] if t['s']<0 else t['b'],t['b'] if t['s']<0 else t['a'],d[t['i']],d[t['x']] if t['how']!='open' else None,how[t['how']],t['days'],r(t['p']),r(t['worst']),'No' if t['du'] else 'Yes'] for t in T],[28,12,11,14,14,12,12,15,10,11,11,11],{3:'0.00',10:'0.0',11:'0.0'})
sheet('Results dates used',['Stock']+[f'Results session {i}' for i in range(1,14)],[[s]+[d[q] for q in v if 0<=q<len(d)] for s,v in sorted(J['RES'].items())],[14]+[12]*13,{})
n=b['Sheet']; n.title='Read me'; n.column_dimensions['A'].width=112
for l in ['Results cooldown and a 2.75 stop on the Bollinger Band pairs (research)','','Base: enter at the next close after the ratio first closes 1.95 or more standard deviations from its 20-session average, exit once it is back. Stop: out at the next close after 2.75, on the moving bands. Signals already past the stop are skipped.','Cooldown: no new entry on the results session of either stock or in the 10 sessions after it. A signal in that window is skipped.','Out before results: closed at the close of the session before either stock reports.','Results dates are board-meeting dates filed with NSE. A date on a holiday counts as the next session. MCX dates came from StockScans.','Filtered: only trades where the expensive stock is below its own 30 DMA on the signal day. The filter was found in this same data.','Results are % of one leg, 2025-26, after an assumed 0.3% per trade. Dividends, futures basis and financing are not counted.']: n.append([l])
for row in n.iter_rows():
    for c in row: c.font=Font(name=F,size=14 if c.row==1 else 10,bold=c.row==1); c.alignment=Alignment(wrap_text=True,vertical='top')
b.save('workbooks/pairs_cooldown.xlsx'); print({s.title:s.max_row-1 for s in b})
