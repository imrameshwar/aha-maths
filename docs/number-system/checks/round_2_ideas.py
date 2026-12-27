"""Checks the numbers behind the round 2 reviewers' suggestions."""
import random, itertools
from fractions import Fraction as F
from functools import lru_cache
random.seed(7)
def inside(a,b,n): return [F(k,n) for k in range(int(a*n)-1,int(b*n)+2) if a<F(k,n)<b]
@lru_cache(None)
def moves(g,r): return [(n,x,((a,x),(x,b)),tuple(t for t in r if t!=n)) for a,b in g for n in r for x in inside(a,b,n)]
@lru_cache(None)
def win(g,r): return any(not win(m[2],m[3]) for m in moves(g,r))
def noor(ms):
    w=[m for m in ms if not win(m[2],m[3])]; return random.choice(w or ms)
def play(g,r,me,blind,learner='random'):
    first=True
    while True:
        ms=moves(g,r)
        if not ms: return not me
        if me: m=random.choice(ms)
        elif blind and first: m=random.choice(ms); first=False
        else: m=noor(ms)
        g,r=m[2],m[3]; me=not me
one=F(1);H=F(3,2)
N=20000
def rate(a,b,r,me,blind): return round(100*sum(play(((a,b),),r,me,blind) for _ in range(N))/N,1)
print('L2 random learner starts, perfect Noor',rate(one,F(2),(2,3,4,5),True,False),' blind first flag',rate(one,F(2),(2,3,4,5),True,True))
print('big rack 2-6, Noor starts, perfect',rate(one,F(2),(2,3,4,5,6),False,False),' learner starts',rate(one,F(2),(2,3,4,5,6),True,False))
print('small gap rack 3-6, learner starts, perfect',rate(one,H,(3,4,5,6),True,False),' blind',rate(one,H,(3,4,5,6),True,True))
g=((one,F(2)),)
g2=[m for m in moves(g,(2,3,4,5)) if m[1]==F(4,3)][0]; n=[m for m in moves(g2[2],g2[3]) if m[:2]==(2,H)][0]
print('after 4/3, 3/2 by halves:',[(m[0],str(m[1]),'WINS' if not win(m[2],m[3]) else 'loses') for m in moves(n[2],n[3])])
s=[m for m in moves(g,(2,3,4)) if m[1]==F(7,4)][0]; print('L1 after Pakka starts 7/4 can learner force?',win(s[2],s[3]))
# leftovers
def left(p,q):
    r,out=p%q,[p%q]
    while True:
        r=r*10%q; out.append(r)
        if r==0 or r in out[:-1]: return out
print('1/7',left(1,7),' 1/3',left(1,3),' 3/8',left(3,8))
assert all(len(left(p,q))-1<=q for q in range(2,200) for p in range(1,q))
# Last Drop extra level
def park(tanks,lamps):
    s=[]
    for pct in range(1,100):
        c=[t for t in tanks for l in lamps if t*pct==l*100]
        if all(any(t*pct==l*100 for t in tanks) for l in lamps): s.append((pct,sorted(c)))
    return s
print('tanks 40 60 150 lamps 12 30',park((40,60,150),(12,30)))
# hunt: posts found with FOUND answers
print('posts covered by 9 questions', sum(2**i for i in range(9)),'+',2**9)
# refusing lamps with sliders 0-4
three={a*a+b*b+c*c for a,b,c in itertools.product(range(5),repeat=3)}
print('refuse up to 31:',[n for n in range(1,32) if n not in three])
print('sacks',[(a,b) for a in range(1,20) for b in range(a+1,20) if 2-a-b==-5 and 2-b==-2],'then',2-3)
print(F(3,4)/F(3,8),F(2,3)/F(4,9),4003-1267,F(5,4)-F(4,3))
# tops and bottoms always between; 1/a+1/b=1/2
assert all(min(x,y)<F(x.numerator+y.numerator,x.denominator+y.denominator)<max(x,y) for x in [F(a,b) for a in range(1,9) for b in range(1,9)] for y in [F(a,b) for a in range(1,9) for b in range(1,9)] if x!=y)
print([(a,b) for a in range(2,60) for b in range(a+1,60) if F(1,a)+F(1,b)==F(1,2)])
print('A4 297/210',297/210,'A3 420/297',420/297)
