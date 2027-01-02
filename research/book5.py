import json
src=open('book4.py').read(); a=src.index("def sheet("); z=src.index("g={'2024-25'"); 
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter
r=lambda v:None if v is None or v!=v else round(v,2); F='Arial'; b=Workbook(); exec(src[a:z])
Lk=json.load(open('jump_linked.json')); Al=json.load(open('jump_all.json')); T=json.load(open('jump_t.json')); d=json.load(open('walk.json'))['dates']
g={'2024-25':'2024-25','2026':'2026','25-26':'2025-26','picks':'Quarterly picks, 2025-26'}; k=('n','avg','se','win','need','aw','al','target','big'); H=['Trades','Average result %','Margin of error (1 SE)','Winners %','Winners needed %','Average win %','Average loss %','Hit target %','Losing over 10%, %']
S=lambda s:[s['n']]+[r(s[x]) for x in k[1:]]; nm={'Protect':'Protect gains','Cut 10':'Cut losers after 10','Turn':'Wait for turn','Protect + cut 10':'Protect + cut','Protect + turn':'Protect + wait','Cut 10 + turn':'Cut + wait'}
sheet('Three ideas combined',['Rule','Stop Z','Pairs','Period']+H,[[nm.get(x['n'],x['n']),x['sp'],l,g[x['g']]]+S(x['s']) for R,l in ((Lk,'Linked'),(Al,'Every pair')) for x in R['combo']],[26,9,12,26]+[12]*9,{i:'0.0' for i in range(8,14)}|{6:'0.00',7:'0.00'})
sheet('Trades each idea changed',['Rule','Stop Z','Pairs','Trades it closed early','Average result with the rule %','Same trades without the rule %','Difference','Margin (1 SE)','Would have reached the target %'],[[nm[x['n']],x['sp'],l,x['k']]+[r(x[q]) for q in ('got','held','diff','se','tgt')] for R,l in ((Lk,'Linked'),(Al,'Every pair')) for x in R['fx']],[26,9,12]+[15]*6,{i:'0.00' for i in (5,6,7,8)}|{9:'0.0'})
key={'J':'Biggest day of the last 10','day':'Signal day itself'}; rows=[]
for R,l in ((Lk,'Linked'),(Al,'Every pair')):
    for x in R['jump']:
        if 'i' in x: rows.append([key[x['key']],l,g[x['g']],f"Fifth {x['i']+1} ("+('slowest drift' if x['i']==0 else 'biggest jump' if x['i']==4 else 'middle')+')',r(x.get('lo')),r(x.get('hi'))]+S(x['s']))
        else: rows+=[[key[x['key']],l,g[x['g']],'Below the cut-off chosen on 2024-25',None,r(x['cut'])]+S(x['keep']),[key[x['key']],l,g[x['g']],'At or above the cut-off',r(x['cut']),None]+S(x['skip'])]
sheet('Jump or drift',['Measure','Pairs','Period','Group','Share of gap from','Share of gap to']+H,rows,[28,12,26,36]+[12]*11,{5:'0.00',6:'0.00',8:'0.00',9:'0.00'}|{i:'0.0' for i in range(10,16)})
T.sort(key=lambda t:(t['t'],t['a'],t['b'])); how={'target':'Target','stopped':'Stopped','time':'60-day limit','open':'Still open','left':'Left F&O'}
sheet('Trades with jump share',['Pair','In that quarter\'s earlier picks','Signal date','Z at signal','Biggest day, share of gap','Signal day, share of gap','Long','Short','Entry','Exit','Outcome','Result after costs %'],[[t['a']+' / '+t['b'],'Yes' if t['q'] else 'No',d[t['t']],r(t['z']),r(t['J']),r(t['day']),t['a'] if t['s']<0 else t['b'],t['b'] if t['s']<0 else t['a'],d[t['i']],d[t['x']] if t['how']!='open' else None,how[t['how']],r(t['p'])] for t in T],[28,12,12,9,12,12,14,14,12,12,13,11],{4:'0.00',5:'0.00',6:'0.00',12:'0.0'})
n=b['Sheet']; n.title='Read me'; n.column_dimensions['A'].width=112
for l in ['Jump or slow drift, and three exit ideas combined (research)','','Prices: every order is spread over the session and priced at the stock’s volume-weighted average for that day (VWAP), from NSE’s daily file, unless a row says same-day close.','Base rule: enter over the session after Z first reaches 2.5, exit at the signal-day average, at the stop, or after 60 sessions. Z uses the average and standard deviation of the signal day.','Protect gains: once Z is back to 1, the stop moves to the Z at the signal. Cut losers: out if the trade is losing 10 sessions after entry. Wait for turn: enter when Z drops back below 2.5.','Biggest day of the last 10: the largest one-day move of the price ratio towards the gap in the 10 sessions up to the signal, divided by the whole gap. High means a jump, low means a slow drift.','Fifths and the cut-off were set on 2024-25 trades, then applied unchanged to later trades.','Trades each idea changed: the same signals with and without the rule, 2025-26.','Jumps are found from prices only. Results dates and news were not used.','Costs: an assumed 0.3% per trade. Results are % of one leg. Dividends, futures basis and financing are not counted.']: n.append([l])
for row in n.iter_rows():
    for c in row: c.font=Font(name=F,size=14 if c.row==1 else 10,bold=c.row==1); c.alignment=Alignment(wrap_text=True,vertical='top')
b.save('workbooks/pairs_jump_drift.xlsx'); print({s.title:s.max_row-1 for s in b})
