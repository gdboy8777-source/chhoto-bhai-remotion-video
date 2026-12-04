import json, sys
sys.path.insert(0,'tools')
from units import load_units, nchars
script, silf, out, total = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
units=load_units(script)
sil=[tuple(map(float,l.split()[:3])) for l in open(silf)]
sil=[s for s in sil if s[1]-s[0]>=0.28]
N=len(units); S=len(sil)
tot_sil_internal=0
cs=[nchars(u['text']) for u in units]
# rate: chars per second of speech ~ estimate
speech=total-sum(e-s for s,e,_ in sil)
r=speech/sum(cs)   # sec per char
print('units',N,'sil',S,'sec/char',round(r,4),file=sys.stderr)
INF=1e18
# boundary k = silence index. unit i spans from start_i to end_i
def start_of(j): return 0.0 if j<0 else sil[j][1]
def end_of(j): return total if j>=S else sil[j][0]
W=14
# dp[i][j]: first i units placed, i-th unit ends at silence j
import math
dp=[dict() for _ in range(N)]
bp=[dict() for _ in range(N)]
def ucost(i,a,b,jend):
    dur=end_of(b)-start_of(a)
    exp=cs[i]*r
    c=((dur-exp)**2)/(exp+0.6)
    return c
for i in range(N):
    # boundary bonus depends on next unit's first flag (paragraph change)
    for j in range(-1,S+1) if i==N-1 else range(S):
        pass
# initialise
prev={-1:0.0}
for i in range(N):
    cur={}; back={}
    last = (i==N-1)
    for jp,cp in prev.items():
        a=jp  # unit starts after silence jp
        rng=[S] if last else range(jp+1,min(S,jp+1+W))
        for j in rng:
            c=cp+ucost(i,a,j,j)
            if not last:
                L=sil[j][1]-sil[j][0]
                nxt_para = units[i+1]['first']
                bonus = (2.2 if nxt_para else 0.8)*min(L,1.6)
                c-=bonus
            if j not in cur or c<cur[j]: cur[j]=c; back[j]=jp
    dp[i]=cur; bp[i]=back; prev=cur
j=S; path=[S]
for i in range(N-1,-1,-1):
    j=bp[i][j]; path.append(j)
path=path[::-1]  # path[i]=start silence idx for unit i ; path[i+1]=end
res=[]
for i,u in enumerate(units):
    a=path[i]; b=path[i+1]
    res.append(dict(i=i,text=u['text'],para=u['para'],quote=u['quote'],start=round(start_of(a),3),end=round(end_of(b),3)))
json.dump(res,open(out,'w'),ensure_ascii=False,indent=1)
for x in res[:40]: print(x['i'],x['start'],x['end'],round(x['end']-x['start'],1),x['text'][:50])
