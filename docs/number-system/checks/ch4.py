"""Ch4 draft 3: every number, and every game level searched for ALL solutions."""
from fractions import Fraction as F
from itertools import combinations
from math import gcd, lcm
bad=[]
def ok(n,c):
    print(('ok   ' if c else 'BAD  ')+n)
    if not c: bad.append(n)
def subs(rack,t,k=None):
    return [c for r in range(1,len(rack)+1) if k in (None,r) for c in combinations(rack,r) if sum(c)==t]
def dials(*xs): return [d for d in range(2,25) if all((x*d).denominator==1 for x in xs)]
u=lambda *n:[F(1,k) for k in n]
S=lambda r:[' + '.join(map(str,c)) for c in r]
# story
ok('1/2+1/3=5/6; 2/5 is 1/10 under the half, 13/30 short',F(1,2)+F(1,3)==F(5,6) and F(1,2)-F(2,5)==F(1,10) and F(5,6)-F(2,5)==F(13,30))
ok('dials for 1/2 and 1/3: 6,12,18,24',dials(F(1,2),F(1,3))==[6,12,18,24])
ok('dials for 1/4 and 1/6: 12,24',dials(F(1,4),F(1,6))==[12,24])
ok('finder 34/24=17/12',F(24+6+4,24)==F(17,12)==1+F(1,4)+F(1,6))
ok('16/12 < root2 < 17/12',F(16,12)**2<2<F(17,12)**2)
ok('250 m -> 83 m',1000*(F(6,4)-F(5,4))==250 and round(1000/12)==83)
ok('return: 5 halves = 2 1/2; 2 rods 3 = 1 rod 13',5*F(1,2)==2+F(1,2) and 23==10+13)
# simulation
ok('balance',all(F(k,2*k)==F(1,2) for k in(1,2,3,4)) and [F(6,k) for k in(2,3,4)]==[3,2,F(3,2)])
# levels
print('L1',dials(F(1,4),F(1,2))[0]); ok('L1',2*F(1,4)==F(1,2))
r=subs(u(2,3,4),F(3,4)); print('L2',S(r)); ok('L2 unique, CUT 4',len(r)==1 and dials(*r[0])[0]==4)
r=subs([F(1,3),F(2,3),F(1,4),F(3,4)],F(11,12)); print('L3',S(r)); ok('L3 unique, CUT 12/24',r==[(F(2,3),F(1,4))] and dials(F(1,3),F(1,4))==[12,24])
ok('L3 13/12 is 1/6 too long',F(13,12)-F(11,12)==F(1,6)); ok('L3 wrong sums 13/12, 7/12',F(1,3)+F(3,4)==F(13,12) and F(1,3)+F(1,4)==F(7,12))
ok('L4 saw 5/6 down to 7/12: 12 (3 pieces) or 24 (6)',dials(F(5,6),F(7,12))==[12,24] and (F(5,6)-F(7,12))*12==3)
R=u(2,3,4,5,6)
r=subs(R,F(3,4)); print('L5',S(r)); ok('L5 exactly two; CUT 4 and 12',len(r)==2 and [dials(*c)[0] for c in r]==[4,12])
def glue(a,b): return {g:(a//g,b//g) for g in range(2,b+1) if a%g==0==b%g}
print('L6',glue(6,8)); ok('L6',glue(6,8)=={2:(3,4)} and gcd(6,8)==2)
print('L7',glue(12,18)); ok('L7 only sixes reach 2/3 in one glue',[g for g,v in glue(12,18).items() if gcd(*v)==1]==[6])
r1=[(a,b) for a in subs(u(2,3,4,6),F(2,3)) for b in subs(u(2,3,4,6),F(7,12)) if not set(a)&set(b)]
print('L8',[(S([a]),S([b])) for a,b in r1]); ok('L8 unique',len(r1)==1 and len(subs(u(2,3,4,6),F(2,3)))==1)
r=subs(R,F(1),3); print('L9',S(r),'any number of planks:',S(subs(R,F(1)))); ok('L9 unique',len(subs(R,F(1)))==1)
for c in combinations(R,3): print('   ',S([c])[0],sum(c),sum(c)-1)
r=subs(u(2,4,5,6,8,12),F(1)); print('L10',S(r)); ok('L10 unique, CUT 12',len(r)==1 and dials(*r[0])[0]==12)
print('   L10 near misses',sorted([(abs(sum(c)-1),str(sum(c)),S([c])[0]) for k in range(1,7) for c in combinations(u(2,4,5,6,8,12),k) if 0<abs(sum(c)-1)<F(1,20)])[:5])
# task, cards, pair
ok('task 5/12; 2/12 would leave 3/12',F(3,4)-F(1,3)==F(5,12) and F(1,3)+F(2,12)==F(1,2))
ok('fresh 5/6-1/4=7/12; later 4/5-1/2=3/10',F(5,6)-F(1,4)==F(7,12) and F(4,5)-F(1,2)==F(3,10))
ok('two quick ones 3/5, 7/10',F(1,5)+F(2,5)==F(3,5) and F(1,2)+F(1,5)==F(5,10)+F(2,10)==F(7,10))
ok('2/7 is shorter than the 1/2 plank; 1/2 is five tenths; CUT 10 first fits both',F(2,7)<F(1,2)==F(5,10) and dials(F(1,2),F(1,5))[0]==10)
# I know this
ok('I know: 1-3/10-1/6=16/30=8/15',1-F(3,10)-F(1,6)==F(8,15)==F(16,30) and lcm(10,6)==30)
# break it
r=[(a,b) for a in range(2,400) for b in range(a+1,400) if F(1,a)+F(1,b)==F(1,2)]; print('1/2 =',r); ok('only 3,6',r==[(3,6)])

# see it
ok('see it: gap 3/4 with a half in it needs one quarter',F(3,4)-F(1,2)==F(1,4))
ok('see it return 5/4 > 1; 2b: six pieces make 1 m, five = 5/6',5*F(1,4)>1 and 6*F(1,6)==1 and F(1,2)+F(1,3)==5*F(1,6))
# draft 3: the stamps
ok('stamp 1: 24 fits; stamp 2 false: 12 fits too',{12,24}<=set(dials(F(1,4),F(1,6))))
ok("Pakka's reason (Break it)",F(1,3)==F(2,6) and F(2,6)+F(1,6)==F(3,6)==F(1,2))
ok('scores',(1+1,2+3)==(2,5) and (1+2,2+3)==(3,5))
# draft 3: proof tiles for 1/a + 1/b = 1/2, a < b
t1=all(F(1,a)<F(1,2) for a,b in r); t2=all(F(1,a)>F(1,4) for a,b in r)
ok('tiles 1, 2 hold for every solution',t1 and t2)
ok('tile 2 in general: longer part of 1/2 is over 1/4',all(x>F(1,4) for x in (F(k,1000) for k in range(1,500)) if x>F(1,2)-x))
ok('tile 3: only 1/3 lies between',[a for a in range(1,1000) if F(1,4)<F(1,a)<F(1,2)]==[3])
ok('tile 4',F(1,2)-F(1,3)==F(1,6)); ok('false tile gives equal planks',F(1,2)-F(1,4)==F(1,4))
print('ALL OK' if not bad else ('FAILED',bad))
