"""Ch1 checks: every number, and every Night Loader level by brute force.
Rule: the lid must shut after each job, so the tray is always fully packed (0-9 in each bay)."""
from itertools import permutations
def bays(n): return [int(c) for c in str(n)]
def opens(n,k):
    assert n>=k; o=b=0
    while n or k:
        d=n%10-b-k%10; b=0
        if d<0: b=1; o+=1
        n//=10; k//=10
    return o
def packs(n,k):
    o=c=0
    while n or k:
        s=n%10+k%10+c; c=s//10; o+=c; n//=10; k//=10
    return o
def run(s,jobs):
    o=p=0
    for j in jobs:
        if j<0:
            if s+j<0: return None
            o+=opens(s,-j)
        else: p+=packs(s,j)
        s+=j
    return o,p,s
def level(name,s,jobs):
    r={q:run(s,q) for q in set(permutations(jobs))}; r={q:v for q,v in r.items() if v}
    lo=min(v[0] for v in r.values()); hi=max(v[0] for v in r.values())
    best=[q for q,v in r.items() if v[0]==lo]; worst=[q for q,v in r.items() if v[0]==hi]
    print(name,s,jobs,'orders',len(r),'| fewest',lo,best,'| most',hi,worst if len(worst)<3 else len(worst),'| end',s+sum(jobs))
    return lo,best,hi,worst
if __name__=='__main__':
    assert run(304,[-6])==(2,0,298); assert bays(298)==[2,9,8]
    assert 2*100+10*10+4==304 and 34-1==33 and 304-34==270 and 3004-304==2700
    assert 3*25+0*5+4==79
    assert run(502,[-7])==(2,0,495)
    assert all(3+9*k!=10 for k in range(99))
    L=[]
    level('See it',12,(-5,4)); level('L1',304,(-6,2)); level('L2 old',1000,(-1,1)); level('L3',1002,(-8,-4,7,5))
    assert level('L4',103,(9,8,-5,-12))[1]==[(9,-12,8,-5)]
    assert level('L3',1002,(-8,-4,7,5))[1]==[(7,-8,5,-4)]
    # Break it: every pile of 120 as slabs+rods+cubes has 3+9k pieces, and 10 never occurs
    P=sorted({s+r+c for s in range(2) for r in range(13) for c in [120-100*s-10*r] if c>=0})
    assert all(p%9==3 for p in P) and 10 not in P; print('pieces for 120:',P)
    # Level 2: most opens wins, one order only
    r=level('L2',1000,(-1,-2,1)); assert r[2]==6 and r[3]==[(-1,1,-2)]
    assert run(1000,(-1,1,-2))==(6,3,998)
    assert 4003-1267==2736
    assert 508-58==450 and int('058')==58
    assert 100//10==10 and 58==5*10+8
    print('all checks passed')
