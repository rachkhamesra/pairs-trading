# separate recount from prices: trading against unusual one-day moves of the ratio, by the score known on the day (live trades come from the verify25.py recount)
import os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'verify25.py')).read(); exec(src[:src.index("show('1.95 band'")])
T=count(yes,e,four,1); T=T[T.done]; cl=lambda v,m:max(0,min(m,v)); O=[]
def score(t):
    p=t.p.values; n=len(p)
    if n<6: return None
    g=[v.sum()>0 for _,v in t.groupby('y').p if len(v)>1] or [p.sum()>0]
    return max(1,int(cl((p.sum()/(n+10)+.75)/1.5*4,4)+cl(((p>0).sum()+5)/(n+10)/.3*3-3.5,3)+np.mean(g)*2+cl((p.min()+10)/5,1)+.5))
for k,(A,B,ok,r,m,sd,z,*_ ,res) in P.items():
    l=pd.Series(np.log(r)).diff(); w=l.shift(1).rolling(60,min_periods=54); x=((l-w.mean())/w.std(ddof=0)).values; q=T[T.k==k]
    for i in range(61,N-1):
        if not abs(x[i])>=3: continue
        s=np.sign(x[i])
        if not s*z[i]>0 or not(ok[i] and ok[i+1]): continue
        j=i+2
        while j<N and ok[j] and not s*z[j]<=0 and j-i-1<20: j+=1
        if j>=N: j=N-1
        elif not ok[j]: j-=1
        elif j+1<N and ok[j+1]: j+=1
        v=score(q[q.xd<d[i]]); O.append((v,any(0<=i-y<=1 for y in res),-s*((A[j]/A[i+1]-1)-(B[j]/B[i+1]-1))*100-.3))
O=pd.DataFrame(O,columns=['v','rs','p']); show('every unusual move',O); show('came with results',O[O.rs]); show('green then, no results',O[(O.v>=7)&~O.rs]); show('amber or red then, no results',O[(O.v<7)&~O.rs]); show('no score',O[O.v.isna()])
