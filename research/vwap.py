# Builds vwap.json from NSE's daily cash files (sec_bhavdata_full): the day's volume-weighted average price of every F&O stock against its close, in hundredths of a percent, so splits need no adjusting. Run again to add later days; build.js fetches the days after the file ends by itself.
import requests,csv,json,os,sys,datetime as dt,time
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));B='https://nsearchives.nseindia.com/products/content/sec_bhavdata_full_'
h=open(H+'/data_2026-12-30.html',encoding='utf-8').read();a=h.index('>',h.index('<script id="data"'))+1;D=json.loads(h[a:h.index('</script>',a)])
days=[d for d in json.load(open(H+'/data_2023.json'))['dates'] if '2022-12-01'<=d<D['dates'][0]]+D['dates']
OLD={'LTF':'L&TFH','ICICILIFE':'ICICIPRULI','SHRIRAMFIN':'SRTRANSFIN','ETERNAL':'ZOMATO','TMPV':'TATAMOTORS','LTM':'LTIM','UNITDSPR':'MCDOWELL-N','ADANIENSOL':'ADANITRANS','GMRAIRPORT':'GMRINFRA','SAMMAANCAP':'IBULHSGFIN'}   # symbols before a change of name
W=set(D['stocks'])|set(OLD.values());s=requests.Session()
def get(d):
    for k in range(5):
        try:
            r=s.get(f'{B}{dt.date.fromisoformat(d):%d%m%Y}.csv',headers={'User-Agent':'Mozilla/5.0'},timeout=25)
            if r.status_code==200: return d,{x[0].strip():(float(x[8]),float(x[9])) for x in csv.reader(r.text.splitlines()) if len(x)>9 and x[1].strip() in('EQ','BE') and x[0].strip() in W}
        except Exception: pass
        time.sleep(1+k)
    raise SystemExit('no file for '+d)
with ThreadPoolExecutor(8) as e: R=dict(e.map(get,days))
K={s:[(lambda x:round((x[1]/x[0]-1)*1e4) if x and x[0] and x[1] else None)(R[d].get(s) or R[d].get(OLD.get(s,''))) for d in days] for s in D['stocks']}
json.dump({'dates':days,'k':K},open(sys.argv[1] if len(sys.argv)>1 else H+'/vwap.json','w'),separators=(',',':'));print(len(days),'days',len(K),'stocks')
