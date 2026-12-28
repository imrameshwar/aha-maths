from fractions import Fraction as F
from math import sqrt
import os
A=1000*F(60,100); B=1000*F(70,100)*F(90,100)
assert (A,B,B-A)==(600,630,30) and 1000*F(90,100)==900 and 900*F(70,100)==630
assert 1-F(7,10)*F(9,10)==F(37,100) and 700*F(10,100)==70 and 1000*F(1,4)==250
nines=lambda n:1-F(1,10**n)
assert nines(4)>F(9995,10000)>nines(3) and 1-nines(3)==F(1,1000)
assert nines(7)>F(999999,10**6) and all(1-nines(n)==F(1,10**n) for n in range(1,8))
assert 3*F(1,3)==1 and F(4,10)+F(1,10)==F(1,2)   # 0.4999... = 0.4 + 0.0999...
assert 297*420==2*210*297
assert F(14,10)**2==F(196,100) and F(15,10)**2==F(225,100) and F(141,100)**2==F(19881,10000)
assert round(297/210,3)==1.414 and round(420/297,3)==1.414
assert round(100/sqrt(2))==71 and round(100*sqrt(2))==141
t=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','daily.md')).read()
for pg in t.split('\n---\n')[1:4]:
    en,hi=pg.split('### हिन्दी'); n=(len(en.split()),len(hi.split()))
    print(pg.strip()[:35],n)
    if max(n)>=200: print('  TOO LONG')
print('numbers ok')
