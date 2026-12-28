"""Numbers and reasons added or changed in draft 4."""
from fractions import Fraction as F
def leftovers(p,q,n=40):
    out=[p%q]
    for _ in range(n):
        out.append(out[-1]*10%q)
        if out[-1]==0: break
    return out
assert leftovers(1,8)==[1,2,4,0] and F(1,8)==F(125,1000)
assert leftovers(1,7)[:7]==[1,3,2,6,4,5,1]
# (a) every fraction ends or repeats
assert all(0 in leftovers(1,q,q) or len(set(leftovers(1,q,q)))<q+1 for q in range(1,300))
# (b) every ending or repeating decimal is a fraction: rebuild it from head + loop, then read the digits back
def digits(x,n):
    x-=int(x); s=''
    for _ in range(n): x*=10; s+=str(int(x)); x-=int(x)
    return s
for head in ('','4','41','00','90'):
    for loop in ('0','3','27','142857','6','5','01'):
        h=len(head); l=len(loop)
        x=(F(int(head),10**h) if head else F(0))+F(int(loop),10**h*(10**l-1))
        assert digits(x,30)==(head+loop*30)[:30]
assert F(27,99)==F(3,11) and digits(F(27,99),6)=='272727'
assert F(141,100)==F('1.41')
# ch3: the reason "4>1 and 9>2" decides nothing
assert F(4,9)<F(1,2) and all(f>F(1,2) for f in (F(3,5),F(2,3),F(3,4),F(4,7)))
# ch4 scores and lengths
assert F(2,7)<F(1,2)
# ch7
assert F(100-80,80)==F(25,100) and 100+20-20==100 and 100*F(120,100)*F(80,100)==96
assert F(1,4)*80+F(1,4)*200==70
# ch8: p/q waits in row p+q; 3/5 is number 24
turn=0
for s in range(2,9):
    for p in range(1,s):
        turn+=1
        if (p,s-p)==(3,5): got=turn
assert got==24
# ch9: which wheels close, and that a closed wheel always means fives
sq={d*d%10 for d in range(10)}
def wheel(k): return sq & {k*d*d%10 for d in range(10)}
def closes(k):
    s=wheel(k); return all(d in(0,5) for d in range(10) if d*d%10 in s) and all(d in(0,5) for d in range(10) if k*d*d%10 in s)
assert [k for k in range(2,11) if closes(k)]==[2,3,7,8]
assert wheel(7)=={0,5} and wheel(6)=={0,4,6} and wheel(2)=={0}
# level 10 with sliders to 5
r=range(6); S={a*a+b*b+c*c for a in r for b in r for c in r}
assert [n for n in range(11,29) if n not in S]==[15,23,28]
print('draft 4 ok')
