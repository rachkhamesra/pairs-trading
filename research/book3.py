import json
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter
J=json.load(open('walk.json')); d=J['dates']; Lk=json.load(open('dbl_linked.json')); Al=json.load(open('dbl_all.json')); r=lambda v:None if v is None or v!=v else round(v,2); F='Arial'
b=Workbook(); how={'target':'Target','stopped':'Stopped','time':'60-day limit','open':'Still open','left':'Left F&O'}
def sheet(n,head,rows,wd,fmt):
    w=b.create_sheet(n); w.append(head); [w.append(x) for x in rows]
    for c in w[1]: c.font=Font(name=F,bold=True,color='FFFFFF'); c.fill=PatternFill('solid',fgColor='1F3A5F'); c.alignment=Alignment(wrap_text=True,vertical='center')
    w.row_dimensions[1].height=58; w.freeze_panes='B2'; w.auto_filter.ref=w.dimensions
    for i,x in enumerate(wd,1): w.column_dimensions[get_column_letter(i)].width=x
    ft=Font(name=F,size=10)
    for row in w.iter_rows(min_row=2):
        for c in row: c.font=ft; c.number_format=fmt.get(c.column,'General')
g={'2024-25':'Linked pairs, 2024-25','2026':'Linked pairs, 2026','linked 25-26':'Linked pairs, 2025-26','picked 25-26':'Quarterly picks, 2025-26'}
rows=[]
for src,lab in ((Lk,g),(Al,{'2024-25':'Every pair, 2024-25','2026':'Every pair, 2026'})):
    for x in src:
        s,a,h=x['s'],x['add'] or {},x['hold'] or {}
        rows.append([x['n'],'Moving' if x['roll'] else 'Signal day',lab[x['g']],s['n'],*[r(s[k]) for k in ('avg','se','per','win','aw','al','target','stop','time','open','days','big','big20')],a.get('n'),r(a.get('avg')),r(a.get('se')),r(a.get('win')),h.get('n'),r(h.get('avg')),r(h.get('se')),r(h.get('reach')),r(h.get('better'))])
sheet('Results',['Rule','Z-score measured with','Group','Trades','Average result %','Margin of error (1 SE)','Average per position put on %','Winners %','Average win %','Average loss %','Hit target %','Stopped %','60-day limit %','Still open %','Average sessions held','Losing over 10%, %','Losing over 20%, %','Second half: times added','Second half: average %','Second half: margin (1 SE)','Second half: winners %','Trades back at the average','Extra from holding on %','Extra: margin (1 SE)','Went on to 1.5 other side %','Holding on did better %'],rows,[36,12,26]+[11]*23,{i:'0.00' for i in (5,6,7,19,20,23,24)}|{i:'0.0' for i in (8,9,10,11,12,13,14,15,16,17,21,25,26)})
f=next(i for i,x in enumerate(d) if x>='2025')
for i,n in ((1,'Trades, exit at average'),(3,'Trades, hold to other side')):
    T=[t for t in json.load(open(f'dbl_t{i}.json')) if t['t']>=f]; T.sort(key=lambda t:(t['t'],t['a'],t['b']))
    sheet(n,['Pair','In that quarter\'s picks','Signal date','Z at signal','Long','Short','First entry','Second entry','Exit date','Outcome','Sessions held','First half result %','Second half result %','Total %','Worst point %'],[[t['a']+' / '+t['b'],'Yes' if t['q'] else 'No',d[t['t']],r(t['z']),t['a'] if t['s']<0 else t['b'],t['b'] if t['s']<0 else t['a'],d[t['i']],d[t['j']] if t['u']==2 else None,d[t['x']] if t['how']!='open' else None,how[t['how']],t['days'],r(t['p1']),r(t['p2']) if t['u']==2 else None,r(t['p']),r(t['worst'])] for t in T],[28,11,12,9,14,14,12,12,12,13,10,11,11,10,10],{4:'0.00',12:'0.0',13:'0.0',14:'0.0',15:'0.0'}); print(n,len(T))
n=b['Sheet']; n.title='Read me'; n.column_dimensions['A'].width=112
for l in ['Doubling up at Z 3, and holding to the other extreme (research)','','Prices: every order is spread over the session and priced at the stock’s volume-weighted average for that day (VWAP), from NSE’s daily file, unless a row says same-day close.','Entry: the session after Z first reaches 2.5 (skipped at 3.5 or more). Equal money long and short.','Double up: a second equal position over the session after Z reaches 3. If the signal day is already at 3 or more, both go on together.','Stop: everything out over the session after Z reaches 3.5. Limit: 60 sessions.','Target: the signal-day average, or Z of 1.5 on the other side.','"Signal day" measures Z with the average and standard deviation of the signal day. "Moving" uses the 60-session average as it moves.','Results are % of one leg of the first position, after an assumed 0.3% for each position. A doubled trade has twice the money in it, so compare "Average per position put on".','The first half of a doubled trade is the plain trade: same entry, same exit. The second half shows what doubling up added.','Quarterly picks: pairs chosen each quarter on earlier results, from the previous test. The same picks are used for all four rules.','Dividends, futures basis and financing are not counted. Prices are cash-market prices. Open trades are at 30 Dec 2026 prices.']: n.append([l])
for row in n.iter_rows():
    for c in row: c.font=Font(name=F,size=14 if c.row==1 else 10,bold=c.row==1); c.alignment=Alignment(wrap_text=True,vertical='top')
b.save('workbooks/pairs_double_up.xlsx')
