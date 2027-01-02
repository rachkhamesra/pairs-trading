# separate recount of the account with slots: every position valued from prices at every close, 2024 on, 10 slots
import os,numpy as np
H=os.path.dirname(os.path.abspath(__file__)); src=open(os.path.join(H,'verify25.py')).read(); src=src[:src.index("show('1.95 band'")]
G={'__file__':os.path.join(H,'verify25.py')}; exec(src,G); T=G['count'](G['yes'],G['no'],lambda a,b:3.5); d,P,N=G['d'],G['P'],G['N']
for cost in(.3,0):
    T['i']=T.t+1; T['z']=[P[k][6][t] for k,t in zip(T.k,T.t)]; xi={v:i for i,v in enumerate(d)}; T['x']=[xi[v] for v in T.xd]
    Q={}; 
    for r in T.itertuples(): Q.setdefault(r.i,[]).append(r)
    cash,held,nav,took,passed=100.,[],[],0,0
    def value(h,t): r,leg=h; A,B=P[r.k][0],P[r.k][1]; t=min(t,r.x); return leg*(-np.sign(r.z)*(A[t]/A[r.i]-B[t]/B[r.i]))
    for t in range(N):
        keep=[]
        for h in held:
            if not h[0].open and h[0].x<=t and not(h[0].x==N-1 and h[0].end==N-1): cash+=value(h,t)-h[1]*cost/200
            else: keep.append(h)
        held=keep; now=cash+sum(value(h,t) for h in held)
        for r in sorted(Q.get(t,[]),key=lambda r:(-abs(r.z),r.k)):
            if len(held)<10: held.append((r,now/20)); cash-=now/20*cost/200; took+=1
            else: passed+=1
        nav.append(cash+sum(value(h,t) for h in held))
    nav=np.array(nav); print('cost',cost,'end',round(nav[-1],3),'deepest fall',round((nav/np.maximum.accumulate(np.r_[100,nav])[1:]-1).min()*100,3),'took',took,'passed',passed)
