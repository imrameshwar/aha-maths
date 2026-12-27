# Checks for Ch9 draft 2. Run: python3 checks/ch9.py
from fractions import Fraction as F
from math import gcd, isqrt, sqrt, pi
from itertools import combinations_with_replacement as cwr
ok=lambda c,m:(print(('ok   ' if c else 'FAIL ')+m), c)[1]
allok=[]
def t(c,m): allok.append(ok(bool(c),m))
S=[d*d%10 for d in range(10)]
W=lambda k:[k*d*d%10 for d in range(10)]
t(S==[0,1,4,9,6,5,6,9,4,1],'p*p row'); t(W(2)==[0,2,8,8,2,0,2,8,8,2],'2q*q row')
t(set(S)=={0,1,4,5,6,9} and set(W(2))=={0,2,8} and set(S)&set(W(2))=={0},'only shared mark is 0')
t(all((n*n)%10==(n%10)**2%10 and (2*n*n)%10==2*(n%10)**2%10 for n in range(5000)),'last digit depends only on last digit')
t([d for d in range(10) if S[d]==0]==[0] and [d for d in range(10) if W(2)[d]==0]==[0,5],'top ends 0, bottom 0 or 5')
def closes(k): # every last-digit match forces 5 | p and 5 | q
    m=[(a,b) for a in range(10) for b in range(10) if S[a]==W(k)[b]]
    return all(a%5==0 and b%5==0 for a,b in m)
c={k:closes(k) for k in range(2,11)}; print('     closes:',c)
t(c[2] and c[3] and not c[4] and not c[5],'closes 2,3; open 4,5')
t(100+30+30+9==13*13,'13x13 pieces')
# even/odd tiles and false tiles
t(4*4%2==0 and 3%2==1,'p=4,q=3: p^2 even, q odd (false tile broken)')
t(all((r*5)**2==25*r*r for r in range(50)) and all(n%5==0 for n in range(500) if n*n%5==0),'5 | p*p forces 5 | p')
t(5*1*1%10==5 and 5*3*3%10==5,'5*q*q ends in 5 with q=1 or 3: q need not end in 5')
for p,q in((3,2),(7,5),(17,12),(99,70),(577,408)): t(abs(p*p-2*q*q)==1,f'{p}/{q} misses by one tile: {p*p-2*q*q:+d}')
t(1.4**2<2<1.5**2 and F(14,10)==F(7,5) and F(15,20)==F(3,4) and F(3,7)<F(1,2)<F(4,7),'1.96<2<2.25; glue backs; flag 1/2')
print('     577/408 lands %.2f mm past; 1.4142 m rope'%((577/408-sqrt(2))*1e6))
t(4*F(1,2)==2 and 4-4*F(1,2)==2,'four half-yards = 2')
t(F(7,10)**2==F(49,100),'0.49 -> 0.7')
t(1+F(1,3)+F(1,12)-F(1,408)==F(577,408),'Sulba value = 577/408')
t(9-4*F(1*2,2)==5==1+4 and 2+1==3,'1x2 frame 9-4=5; cube 3')
t(F(297,210)==F(99,70),'A4 = 99/70')
print('     22/7 past pi: %.1f cm on the Line; 10 cm square diagonal %.2f cm'%((22/7-pi)*1e5,10*sqrt(2)))
# game: sliders 0-4, order ignored
def th(n,M=4): return [a for a in cwr(range(M+1),3) if sum(x*x for x in a)==n]
sq=lambda n,lo,hi:(lo/10)**2<n<(hi/10)**2
t(th(5)==[(0,1,2)] and sq(5,22,23),'L1 5'); t(th(10)==[(0,1,3)] and sq(10,31,32),'L2 10')
t(th(6)==[(1,1,2)] and sq(6,24,25),'L3 6')
t([a for a in th(9) if 0 not in a]==[(1,2,2)],'L4 9, all sliders used')
one=[(i,v) for i in range(3) for v in range(5) if sum((v if j==i else x)**2 for j,x in enumerate((1,2,2)))==17]
t(one==[(0,3)] and sq(17,41,42),'L5 one move from 1,2,2 to 17: only 1->3')
t([(n,th(n)) for n in range(49) if 2.8**2<n<2.9**2 and th(n)]==[(8,[(0,2,2)])],'L6 between 2.8 and 2.9')
t(th(18)==[(0,3,3),(1,1,4)] and sq(18,42,43),'L7 18 exactly two threads')
t(th(25)==[(0,3,4)],'L8 exactly Lamp 5')
t([n for n in range(1,11) if not th(n)]==[7],'L9 1-10: only 7 refuses')
t([n for n in range(11,17) if not th(n)]==[15],'L10 11-16: only 15 refuses')
for n in list(range(1,7))+[8,9,10,11,12,13,14,16]: print('     ',n,th(n))
t([n for n in range(1,17) if not th(n,10)]==[7,15],'still refuse with longer sliders')
t(isqrt(24)**2!=24 and all(p*p!=2*q*q for q in range(1,2000) for p in (isqrt(2*q*q),isqrt(2*q*q)+1)),'no small counterexample')
# draft 3
t([n for n in range(1,29) if not th(n)]==[7,15,23,28],'sliders 0-4, lamps 1-28: refuse 7,15,23,28')
t([n for n in range(1,40) if not th(n,10)][:5]==[7,15,23,28,31],'any length: 7,15,23,28,31')
def two(top): return {a*a+b*b for a in range(top+1) for b in range(top+1)}
t(6 not in two(2) and 7 not in two(4) and 14 not in two(3) and 3 not in two(5) and 12 not in two(4),'reasons for 15,23,28')
for n in range(11,29): print('     ',n,th(n))
t(4*4==16 and 8*8==64 and 2*2==4,'quick ones')
r,L=1,[1]
for _ in range(6): r=r*10%7; L.append(r)
t(L==[1,3,2,6,4,5,1],'leftovers of 1/7')
t(sorted([-3,.25,1/3,.1010010001,3,sqrt(2)])==[-3,.1010010001,.25,1/3,sqrt(2),3],'sort order')
m=[(a,b) for a in range(10) for b in range(10) if S[a]==W(2)[b]]
t({a for a,b in m}=={0} and all(b%5==0 for a,b in m),'jump ahead: top ends 0; 5 divides both')
t(all((a%2==0)==(a*a%2==0) for a in range(100)),'p even iff p^2 even, so 2 and 10 too')
t(W(3)==[0,3,2,7,8,5,8,7,2,3] and set(W(3))&set(S)=={0,5},'3x row shares 0 and 5')
t(th(14)!=[] and 6+1==7 and 14+1==15,'root 6 to 7, root 14 to 15')
print('ALL OK' if all(allok) else 'SOMETHING FAILED')
