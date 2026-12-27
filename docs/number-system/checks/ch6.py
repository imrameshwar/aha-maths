"""Ch6 draft 2: every number, level and question count. Run: python3 checks/ch6.py"""
from fractions import Fraction as F
from functools import lru_cache
import math, re, os
def ok(name, cond): print(('ok   ' if cond else 'FAIL ')+name); assert cond, name
S2 = lambda x: x*x < 2                      # x is before the light (root 2)

# ramp, block, sums
ok('ramp', F('.35')<F('.4')<F('.5') and F('.6')<F('.7')<F('.75'))
ok('melt', 3*F(1,10)+5*F(1,100)==F('.35') and 5*F(1,100)==F(1,2)*F(1,10))
ok('3/4 = 75 rods = 7 slabs 5 rods', 3*25==75 and F(75,100)==F(3,4)==7*F(1,10)+5*F(1,100))
ok('sums', F('.4')+F('.3')==F('.7') and F('.4')+F('.35')==F('.75') and F('.39')<F('.4'))
ok('dial', F(7,5)==F('1.4') and (F('1.5')-F('1.05'))*1000==450)
ok('cricket 4 overs 3 balls', 4+F(3,6)==F('4.5'))
ok('return questions', F(3,4)*8==6 and 7030!=730)

def share(p,q,n):
    out=[]; r=p%q
    for _ in range(n): r*=10; out.append((r//q,r%q)); r%=q
    return out
print('1/3',share(1,3,4)); print('3/8',share(3,8,3)); print('5/12',share(5,12,5))
ok('1/3 loops', share(1,3,50)==[(3,1)]*50)
ok('5/12 loops at leftover 8', all(r==8 for _,r in share(5,12,30)[1:]))
ok('I know this order', F('.35')<F('.405')<F(5,12)<F('.5'))

# twin lights: dive at which they part
def part(a,b):
    if F(a)==F(b): return None
    for d in range(1,9):
        if math.floor(F(a)*10**d)!=math.floor(F(b)*10**d): return d
ok('twin lights', [part(*p) for p in (('.8','.64'),('.3','.47'),('.48','.482'),('.5','.50'))]==[1,1,3,None])

# hunts. In one dive there are n gaps, and you may ask at the posts between them.
@lru_cache(None)
def worst(n): return 0 if n==1 else 1+min(max(worst(k),worst(n-k)) for k in range(1,n))
for _n in range(1,1001): worst(_n)          # fill the table from below
ok('10 gaps need at most 4 questions', worst(10)==4)
ok('12 always enough for three dives', 3*worst(10)==12)
ok('7 gaps need at most 3', worst(7)==3)

def halving(t):                             # ask the middle post; exact hit = found
    base,step,q=F(0),F(1,10),0
    for d in range(3):
        lo,hi=0,9
        while lo<hi:
            m=(lo+hi+1)//2; q+=1; x=base+m*step
            if x==t: return q
            if x<t: lo=m
            else: hi=m-1
        base+=lo*step; step/=10
    return q
def inorder(t):                             # Pakka: post 1, 2, 3 ... until BEHIND or found
    base,step,q=F(0),F(1,10),0
    for d in range(3):
        g=9
        for m in range(1,10):
            q+=1; x=base+m*step
            if x==t: return q
            if x>t: g=m-1; break
        base+=g*step; step/=10
    return q
g=F('.375'); print('glove: halving',halving(g),'Pakka',inorder(g))
ok('glove counts', halving(g)==8 and inorder(g)==17)
ok('halving never above 12', max(halving(F(k,1000)) for k in range(1,1000))<=12)

# the light: flags 7/5 (ahead) and 17/12 (behind) already stand
old=F(17,12)
ok('flags in same gap at dive 1', math.floor(F(7,5)*10)==14==math.floor(old*10))
ok('dive 2: only gaps 0 and 1 left', math.floor(old*100)==141)
ok('dive 3: gaps 0 to 6 left', math.floor(old*1000)==1416)
ok('light', S2(F('1.41')) and S2(F('1.414')) and not S2(F('1.415')))
print('light: at most',0+worst(2)+worst(7),'questions'); ok('4 enough',0+worst(2)+worst(7)==4)
def light():                                # all best-play routes, count used
    res=set()
    def go(lo,hi,q,left):
        if lo==hi: res.add((lo,q)); return
        for m in range(lo+1,hi+1):
            if S2(F(1410+m,1000)): 
                if worst(hi-m+1)<left: go(m,hi,q+1,left-1)
            elif worst(m-lo)<left: go(lo,m-1,q+1,left-1)
    go(0,6,1,3); return res
print('light routes (digit, questions):',light()); ok('digit 4',{d for d,_ in light()}=={4})
print('dark m:',[round(float(x)*1000,1) for x in (old-F(7,5),old-F('1.41'),F('.001'))])

# free hunt and task
ok('ten enough, nine not, for 1000 gaps', worst(1000)==10 and 2**9<1000)
ok('nine posts', [k for k in range(401,410)]==list(range(401,410)) and len(range(401,410))==9)
ok('fresh', F('1.2')<F('1.205')<F('1.21'))

# draft 3 ---------------------------------------------------------------
ok('1/7 leftovers and digits', [1]+[r for _,r in share(1,7,6)]==[1,3,2,6,4,5,1] and [d for d,_ in share(1,7,6)]==[1,4,2,8,5,7])
def ends_or_loops(p,q):                     # leftovers 0..q-1: a 0 or a repeat within q steps
    seen=[p%q]
    for _,r in share(p,q,q):
        if r==0 or r in seen: return True
        seen.append(r)
    return False
ok('every p/q ends or loops within q steps (q<200)', all(ends_or_loops(a,b) for b in range(2,200) for a in range(1,b)))
ok('stamps', F('.50')==F('.5')!=F('.05') and (F('.5')-F('.05'))*1000==450)
ok('two quick ones', F('.7')>F('.65') and F('.46')>F('.3'))
ok('side rail', F('.4')+F('.35')==F('.75') and F('.39')<F('.4'))
ok('Pakka reason: third place 2 beats 0', '0.482'[4]=='2' and F('.482')-F('.480')==F(2,1000))
# hard hunt B: the light sits ON one of the posts, FOUND ends the hunt
def posts_needed(n):                        # n posts could hold it; last one left is known unasked
    @lru_cache(None)
    def g(k): return 0 if k<=1 else 1+max(g((k-1)//2),g(k-1-(k-1)//2))
    return g(n)
@lru_cache(None)
def best(k): return 0 if k<=1 else 1+min(max(best(m-1),best(k-m)) for m in range(1,k+1))
for _n in range(1,1101): best(_n)
ok('on a post: 999 posts, 9 enough, 8 not', best(999)==9==posts_needed(999))
ok('limits: 8 questions 511 posts, 9 questions 1023', max(k for k in range(1,1101) if best(k)<=8)==511 and best(1023)==9 and best(1024)==10)
ok('9 questions: 511 FOUND + 512 left over = 1023', 2**9-1==511 and 511+512==1023)
# glove hides afresh: any three-digit post where the middle way beats Pakka by 3 or more
P=[F(k,1000) for k in range(1,1000) if k%10]
fair=[t for t in P if inorder(t)-halving(t)>=3]
print('fresh glove posts:',len(fair),'of',len(P),' first',[float(x) for x in fair[:3]])
allbig=[t for t in P if min(int(c) for c in '%03d'%(t*1000))>=3]
print('all digits 3 or more:',len(allbig),'min gain',min(inorder(t)-halving(t) for t in allbig),'halving',min(map(halving,allbig)),max(map(halving,allbig)))

# length: English words only
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','chapters','ch6.md')
t=open(p).read()
w=lambda s: len([x for x in s.split() if re.search(r'[A-Za-z0-9½]',x) and not re.search(r'[\u0900-\u097F]',x)])
if '# Part 2' in t:
    a,b=t.split('# Part 2')[0],t.split('# Part 2')[1].split('# Part 3')[0]
    print('Part 1 English words',w(a),' Part 2',w(b))
