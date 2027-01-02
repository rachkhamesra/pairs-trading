# separate recount of the live rule with every order done at the day's VWAP: config list, 2024 on
import os,json,numpy as np
H=os.path.dirname(os.path.abspath(__file__)); src=open(H+'/verify25.py').read(); src=src[:src.index("show('1.95 band'")].replace("'pairs_99.json'","'../config/pairs.json'")
a="if ok[i] and s*z[i]>=K: t=i+1; continue"; assert a in src; src=src.replace(a,"pass")
G={'__file__':H+'/verify25.py'}; exec(src,G); d,C=G['d'],G['C']; V=json.load(open(H+'/vwap.json')); at={x:i for i,x in enumerate(V['dates'])}; xi={x:i for i,x in enumerate(d)}
def px(s,t,deal):
    k=V['k'][s][at[d[t]]] if deal else None
    return C[s][t]*(1+(k or 0)/1e4)
def count(K,en=1.95,mx=2.5):
    G['EN'],G['MX']=en,mx; T=G['count'](G['yes'],G['no'],lambda a,b:K); p=[]
    for r in T.itertuples():
        A,B=r.k.split('/'); z=G['P'][r.k][6][r.t]; i,x=r.t+1,xi[r.xd]; j=x-1
        order=r.done and x<=len(d)-1 and G['P'][r.k][2][x] and r.end==x-1   # out by an order, not by leaving F&O or still open
        q=lambda s:px(s,x,order)/px(s,i,True); p.append(-np.sign(z)*(q(A)-q(B))*100-.3)
    T['p']=p; return T
if __name__=='__main__':
    for n,T in(('stop 3.5',count(3.5)),('stop 4',count(4)),('stop 5',count(5)),('2.95 band',count(4,2.95,4))): print(n,len(T),round(T.p.mean(),3),'by year',T.groupby('y').p.mean().round(2).to_dict())
