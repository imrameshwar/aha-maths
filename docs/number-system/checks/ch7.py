"""Checks every number and level in chapters/ch7.md (draft 3). Run: python3 checks/ch7.py"""
from fractions import Fraction as F
from itertools import permutations
from math import isqrt
P = lambda n: F(n, 100)
def eq(name, a, b):
    assert a == b, (name, a, b); print('ok ', name, a)

# Scene 1: tape
eq('north', F(18,24), P(75)); eq('6 lamps', F(6,24), P(25)); eq('south', F(21,30), P(70)); eq('3 lamps', F(3,30), P(10))
eq('dark', (24-18, 30-21), (6, 9)); assert F(90,100) > F(1,2)
eq('return', F(1,4)+F(1,2), F(3,4))
# Scene 2: tanks
eq('20+50', (P(25)*80, P(25)*200), (20, 50)); eq('together', F(70,280), P(25)); eq('metres', 70*20, 1400)
eq('tank sizes', (4*4*5, 10*4*5, 1*4*5), (80, 200, 20)); eq('25% of 20 L', P(25)*20, 5)
# Scene 3: one percent
for whole, stop in ((70,1414),(80,1416),(200,1440)): eq(f'1% of {whole}', (70+P(1)*whole)*20, stop)
eq('14 m of 1400', F(14,1400), P(1))
cm = isqrt(2*10**10)/10**5*1000 - 1414; print('gap in m', round(cm,4)); assert 0.21 < cm < 0.22
# Scene 5 and tiles
eq('drum', (100*P(120), P(20)*120, 120*P(80)), (120, 24, 96)); eq('any amount', P(120)*P(80), P(96))
# Shop
eq('30% off 500', 500*P(70), 350); eq('20 then 10', 500*P(80)*P(90), 360); eq('cuts', P(20)*500+P(10)*400, 140)
eq('fresh', (400*P(85), 400*P(85)*P(90)), (340, 306))
# Wrong answers
eq('pair', (P(50)*40, P(20)*40, P(20)*200), (20, 8, 40))
# I know this
eq('450 back', F(450)/P(75)/P(120), 500)
# See it
eq('see tracks', (F(5,10), F(5,20)), (P(50), P(25))); eq('see tanks', (F(40,2)+F(100,2)), 70); eq('see drum', 150*F(1,2), 75); eq('see shop', F(100)/4, 25)
# Work it, backwards
eq('96 back', F(96)/P(120), 80); eq('125 to 100', F(25,125), P(20)); eq('trap: 25% off 125', 125*P(75), F(375,4))

# Game levels: one line p% (whole percents 1..100), one tank per cart, carts need given litres
def solve(tanks, needs):
    return [(p, c) for p in range(1, 101) for c in permutations(tanks, len(needs)) if all(P(p)*t == n for t, n in zip(c, needs))]
LEVELS = [((60,), (15,), 1), ((40,60,150), (12,30), 1), ((50,90,120,150), (15,45), 1), ((40,60,90,100,150,160), (24,36,60), 2)]
for tanks, needs, n in LEVELS:
    s = solve(tanks, needs); print('level', tanks, needs, s); assert len(s) == n
eq('trap 20% off 96', F(96)*P(80), F(768,10))
eq('family', 200*P(150)*P(50), 150)
assert F(5,10) > F(45,100)
for a in range(5, 400, 5):
    for b in range(5, 400, 5): assert P(25)*a + P(25)*b == P(25)*(a+b)
eq('two quarters of one tank', 2*P(25)*80, 40)
print('ALL CHECKS PASSED')
