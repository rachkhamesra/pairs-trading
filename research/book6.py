import json,numpy as np
src=open('book4.py').read(); a=src.index("def sheet("); z=src.index("g={'2024-25'")
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter
r=lambda v:None if v is None or v!=v else round(v,2); F='Arial'; b=Workbook(); exec(src[a:z])
R=json.load(open('bb.json')); Q=json.load(open('bb2.json')); T=json.load(open('bb_trades.json')); d=json.load(open('walk.json'))['dates']; y26=next(i for i,x in enumerate(d) if x>='2026')
u={'list':'The 40-pair list','sector':'All same-sector pairs','rest':'Other same-sector pairs','random':'Sample of unrelated pairs'}; k=('n','avg','se','win','need','aw','al','days','big','worst'); S=lambda s:[s['n']]+[r(s.get(x)) for x in k[1:]]; H=['Trades','Average result %','Margin of error (1 SE)','Winners %','Winners needed %','Average win %','Average loss %','Sessions held','Losing over 10%, %','Worst trade %']; fm=lambda i:{i+1:'0.00',i+2:'0.00'}|{j:'0.0' for j in range(i+3,i+10)}
P={}
for t in T: P.setdefault((t['a'],t['b']),[]).append(t)
def tot(L): return r(sum(t['p'] for t in L)) if L else None
rows=[]
for x in R['list']:
    L=P.get((x['a'],x['b']),[]); lo=[t for t in L if not t['du']]; o=[t for t in L if t['how']=='open']; o=o[0] if o else None
    rows.append([x['a']+' / '+x['b'],x['g'],r(x['c']),len(L),sum(t['p']>0 for t in L),tot(L),tot([t for t in L if t['t']<y26]),tot([t for t in L if t['t']>=y26]),r(min(t['worst'] for t in L)),len(lo),sum(t['p']>0 for t in lo),tot(lo),d[o['t']] if o else None,(x['a'] if o['s']<0 else x['b']) if o else None,(x['b'] if o['s']<0 else x['a']) if o else None,('No' if o['du'] else 'Yes') if o else None])
sheet('Pair list',['Pair','Sector','Link in 2024','Trades 2025-26','Winners','Total result %','2025 total %','2026 total %','Worst point on any trade %','Trades with the filter','Winners with the filter','Total with the filter %','Open trade since','Long','Short','Open trade passes the filter'],rows,[28,36]+[11]*10+[13,13,13,13],{3:'0.00'}|{i:'0.0' for i in (6,7,8,9,12)})
sheet('Basic bands',['Average, sessions','Band SD','Fill','Pairs','Period']+H,[[x['n'],x['k'],'Next close' if x['lag'] else 'Same close',u[x['u']],x['g']]+S(x['s']) for x in R['basic']],[11,9,12,26,10]+[11]*10,{2:'0.00'}|fm(6))
nm={'m1':'As worded: price and ratio above 30 DMA','m2':'30 DMA of the ratio rising or falling','m3':'Each stock against its own 30 DMA'}
sheet('Trend sizing, 3 readings',['Average, sessions','Band SD','Pairs','Reading of the trend','With trend: trades','With trend: average %','Against trend: trades','Against trend: average %','Neither: trades','Neither: average %','2x with trend: average per unit %','2x against trend: average per unit %'],[[x['n'],x['k'],u[x['u']],nm[x['m']]]+sum([[x['b'][w]['n'],r(x['b'][w].get('avg'))] for w in ('with','against','neither')],[])+[r(x['x2with'][0]),r(x['x2against'][0])] for x in R['mom']],[11,9,26,42]+[12]*8,{2:'0.00',6:'0.00',8:'0.00',10:'0.00',11:'0.00',12:'0.00'})
sheet('Expensive stock filter',['Average, sessions','Pairs','Expensive stock']+H+['2025 average %','2026 average %'],[[x['n'],u[x['u']],l]+S(x[c])+[r(x[p+'25']['avg']),r(x[p+'26']['avg'])] for x in Q['size'] for l,c,p in (('Below its 30 DMA','below','b'),('Above its 30 DMA','above','a'))],[11,26,20]+[11]*12,fm(4)|{14:'0.00',15:'0.00'})
sheet('By how linked',['2024 link from','2024 link to']+H+['2025 average %','2026 average %'],[[max(x['a'],-1),x['b']]+S(x['s'])+[r(x['y25']['avg']),r(x['y26']['avg'])] for x in Q['link']],[11,11]+[11]*12,fm(3)|{13:'0.00',14:'0.00'})
T.sort(key=lambda t:(t['t'],t['a'])); how={'target':'Back at average','open':'Still open','left':'Left F&O'}
sheet('Trades, 1.99',['Pair','Signal date','SDs from average','Long','Short','Entry','Exit','Outcome','Sessions held','Result after costs %','Worst point %','Expensive stock above its 30 DMA','Passes the filter'],[[t['a']+' / '+t['b'],d[t['t']],r(t['z']),t['a'] if t['s']<0 else t['b'],t['b'] if t['s']<0 else t['a'],d[t['i']],d[t['x']] if t['how']!='open' else None,how[t['how']],t['days'],r(t['p']),r(t['worst']),'Yes' if t['du'] else 'No','No' if t['du'] else 'Yes'] for t in T],[28,12,11,14,14,12,12,15,10,11,11,14,11],{3:'0.00',10:'0.0',11:'0.0'})
n=b['Sheet']; n.title='Read me'; n.column_dimensions['A'].width=112
for l in ['Bollinger Bands on same-sector pairs (research)','','Signal: the price ratio closes outside the band, first day only. Bands are the 20-session average plus or minus 1.99 (or 1.95) standard deviations, including the signal day. Buy the cheap stock, short the expensive one, equal money.','Entry at the next close. Exit at the next close after the ratio is back at its moving average. No stop and no time limit.','Pair list: top two pairs per sector by 2024 link, at least 0.35, both in F&O by June 2025 and at 30 Dec 2026. Three were dropped because the businesses differ: ADANIGREEN/ADANIENSOL, INDUSTOWER/IDEA, ADANIPORTS/CONCOR.','Link: correlation of daily returns in 2024 after taking out the Nifty 50. Trades tested: 2025-26.','Filter: trade only when the expensive stock is below its own 30 DMA on the signal day. This reading was found in these results, so it still needs fresh data.','2x sizing results are per unit of money, so they compare directly with equal size.','Costs: an assumed 0.3% per trade. Results are % of one leg. Dividends, futures basis and financing are not counted. Open trades are at 30 Dec 2026 prices.']: n.append([l])
for row in n.iter_rows():
    for c in row: c.font=Font(name=F,size=14 if c.row==1 else 10,bold=c.row==1); c.alignment=Alignment(wrap_text=True,vertical='top')
b.save('workbooks/pairs_bollinger.xlsx'); print({s.title:s.max_row-1 for s in b})
lo=[t for t in T if not t['du']]; q={}
for t in lo: x=d[t['t']]; q.setdefault(x[:4]+'Q'+str((int(x[5:7])-1)//3+1),[]).append(t['p'])
print({k:(len(v),round(np.mean(v),2)) for k,v in q.items()}); p=[t['p'] for t in lo]; print('worst',min(p),'aw',np.mean([x for x in p if x>0]),'al',np.mean([x for x in p if x<=0]),'top5 share',sum(sorted(p)[-5:])/sum(p),'open',sum(t['how']=='open' for t in lo))
print('filter pairs',sorted([(x[11],x[0],x[10],x[9]) for x in rows if x[9]],reverse=True)[:14]); print('open',[(x[0],x[12],x[13],x[14],x[15]) for x in rows if x[12]])
