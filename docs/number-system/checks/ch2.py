"""Ch2 checks: story ride, task, sums, and all 10 Cage levels (searched by brute force)."""
from collections import Counter
from itertools import product
def ok(name, cond):
    print(("ok   " if cond else "FAIL ")+name); assert cond, name

# story: 3 balloons throughout; stones on the rail
s=0; path=[3-s]
for d in (5,3,-2,2,-4,-4): s+=d; path.append(3-s)
ok("ride 3,-2,-5,-3,-5,-1,3", path==[3,-2,-5,-3,-5,-1,3])
ok("symbols", (3-5,-2-3,-5-(-2),-3-2,-5-(-4),-1-(-4))==(-2,-5,-3,-5,-1,3))
ok("return questions", 604-9==595 and int("076")==76 and 706!=76)
ok("task", 3-4==-1 and 3-0==3)
ok("slate C: balloon off sinks", (3-1)-4==-2)
ok("fresh pair", (-6-(-4),-6-4)==(-2,-10))
ok("wrong answers", (3-5,-3-2,3-(-2))==(-2,-5,5) and -5<-3)
ok("I know this: 4 balloons, 3 sacks at -5", [(x,4-2*x) for x in range(20) if 4-3*x==-5]==[(3,-2)])
ok("(-1)x(-1)", (-1)*(-1)==1 and (0-1)-(-1)==0)
ok("family", 1-2==-1 and -3>-5 and max(-7,-4)==-4)
ok("more than -1", all(x/100<-1 for x in range(-199,-100)) and all(x/100>-1 for x in range(101,200)))

# game: a move changes one kind of thing by one. Search all move multisets, fewest first.
def fewest(start, moves, goal, cap=9):
    """start: Counter; moves: name->delta Counter; order-free but nothing may go below 0 at the end,
    with 'hang' moves done first (always possible)."""
    names=list(moves)
    for n in range(cap+1):
        sols=[]
        for c in product(range(n+1),repeat=len(names)):
            if sum(c)!=n: continue
            st=Counter(start)
            for k,m in zip(c,names):
                for it,v in moves[m].items(): st[it]+=k*v
            if min(st.values(),default=0)>=0 and goal(st): sols.append({m:k for k,m in zip(c,names) if k})
        if sols: return n,sols
fl=lambda st: st['b']-st['s']-2*st['g2']-3*st['g3']-5*st['g5']+3*st['b3']
pullb={'b':-1}; pulls={'s':-1}
def show(l,start,r,want):
    print(f"L{l} start {fl(Counter(start))}: {r}"); ok(f"L{l} unique fewest", r==want)
ok("quick ones", (2-(-4),-2-4)==(6,-6) and (1-(-1),1-1)==(2,0))
show(1,{'b':2,'s':1},fewest({'b':2,'s':1},{'hang stone':{'s':1}},lambda t:fl(t)==-3),(4,[{'hang stone':4}]))
show(2,{'b':2,'s':6},fewest({'b':2,'s':6},{'pull b':pullb,'pull s':pulls},lambda t:fl(t)==-1),(3,[{'pull s':3}]))
show(3,{'b':2,'s':3},fewest({'b':2,'s':3,'boxb':2},{'hang b':{'b':1,'boxb':-1},'pull b':pullb,'pull s':pulls},lambda t:fl(t)==2 and t['b']+t['s']==4),(3,[{'hang b':1,'pull s':2}]))
# L6 shortest order through doors from 0; one floor per move
from itertools import permutations
tr=lambda o:sum(abs(a-b) for a,b in zip((0,)+o,o)); al=sorted((tr(o),o) for o in permutations((-4,2,-1)))
print("L6",al); ok("L6 unique order", al[0]==(8,(2,-1,-4)) and al[1][0]>8)
pair={'b':1,'s':1}
show(4,{'b':3},fewest({'b':3},{'hang pair':pair,'pull b':pullb,'pull s':pulls},lambda t:fl(t)==5),(4,[{'hang pair':2,'pull s':2}]))
show(5,{'s':3},fewest({'s':3},{'hang pair':pair,'pull b':pullb,'pull s':pulls},lambda t:fl(t)==-5),(4,[{'hang pair':2,'pull b':2}]))
bags=lambda st,mv,g:[c for c in product(*[range(n+1) for _,n,_ in mv]) if fl(Counter(st))+sum(k*w for k,(_,_,w) in zip(c,mv))==g]
r=bags({'b':1,'g2':4},[('bag2',4,2)],-1); print("L7",fl(Counter({'b':1,'g2':4})),r); r0=[k for k in range(9) if 1-2*k==-5]; ok("L7 first door: hang 3 bags", r0==[3] and 3*(-2)==-6 and 1-2*4==-7); ok("L7 only answer",r==[(3,)] and (-3)*(-2)==6 and -7+6==-1)
r=bags({'b':4,'g2':3,'g3':2},[('bag2',3,2),('bag3',2,3)],-1); print("L8",fl(Counter({'b':4,'g2':3,'g3':2})),r); ok("L8 only answer",r==[(2,1)] and (-2)*(-2)+(-1)*(-3)==7)
r=[(a,b,2-a) for a in range(20) for b in range(20) if 2-a-b==-5 and 2-b==-2]; ok("L9 small 3, big 4, big off lands -1",r==[(3,4,-1)])
r=[(a,b) for a in range(5) for b in range(4) if 3*a-5*b==-1]; print("L10",r); ok("L10 only answer",r==[(3,2)])
r=[(a,b) for a in range(5) for b in range(4) if 3*a-5*b==1]; ok("L10 bonus: door 1",r==[(2,1)])
# replay: up-only rope
st=[1-k for k in (7,5,2,0)]; ok("replay parcels", st==[-6,-4,-1,1])
print("all good")
