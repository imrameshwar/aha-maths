"""Checks every number in chapters/ch8.md (draft 3). Run: python3 checks/ch8.py"""
from fractions import Fraction as F
from functools import lru_cache
from math import gcd, sqrt
import random
R2 = sqrt(2)

# ---- 1. halve the gap: same bottom, then halve each piece ----
def halve(a, b):
    n = a.denominator * b.denominator // gcd(a.denominator, b.denominator)
    s, t = int(a * n), int(b * n)
    assert s != t and F(s, n) == a and F(t, n) == b
    return F(s + t, 2 * n)
random.seed(1)
for _ in range(20000):
    a, b = (F(random.randint(-300, 300), random.randint(1, 60)) for _ in 'ab')
    if a != b: assert min(a, b) < halve(a, b) < max(a, b)
assert halve(F(1,2), F(3,5)) == F(11,20) and F(1,2) == F(10,20) and F(3,5) == F(12,20)
assert halve(F(1,2), F(51,100)) == F(101,200) == F('0.505')
assert halve(F(-3,4), F(-1,2)) == F(-5,8)
assert F(1,2) < F(1+3, 2+5) == F(4,7) < F(3,5)                       # Pakka's plank rule
assert halve(F(1), F(2)) == F(3,2) and halve(F(1), F(3,2)) == F(5,4) # See it
# ---- 2. return questions, I know this, proof task ----
assert F(200)*F(11,10) == 220 and F(220)*F(9,10) == 198 and -6 > -9
assert F(-3,5) < F(-7,12) < F(-4,7) and halve(F(-3,5), F(-4,7)) == F(-41,70)
ins = lambda n: [k for k in range(-n, 0) if F(-1,2) < F(k,n) < F(-1,3)]
assert (ins(6), ins(12), ins(18), ins(24)) == ([], [-5], [-8,-7], [-11,-10,-9])
assert F(-3,5) < F(-1,2) < F(-2,5) and F(1,5) == F('0.2') and F(2,5) == F('0.4')
# ---- 3. biscuits, and where each try lands ----
for p, q in [(3,2),(7,5),(17,12),(41,29),(99,70),(577,408),(707,500)]:
    print(f'{p}/{q}: {p*p} v {2*q*q}, miss {p*p-2*q*q:+d}, lands {(p/q-R2)*1000:+.4f} m from the exact place (calculated)')
p, q, m = 3, 2, 1
for _ in range(12):                                                   # Break it rule
    p2, q2 = p + 2*q, p + q
    assert p2*p2 - 2*q2*q2 == -(p*p - 2*q*q) and gcd(p2, q2) == 1; p, q = p2, q2
p, q, L = 3, 2, []
for _ in range(7): L.append((p,q)); p, q = p+2*q, p+q
assert L == [(3,2),(7,5),(17,12),(41,29),(99,70),(239,169),(577,408)]
assert (1+2)**2 == 9 and 1 + 4 == 5                                   # false tile fails at p=q=1
# ---- 4. the Gap Game, solved completely ----
def inside(a, b, n): return [F(k,n) for k in range(int(a*n)-1, int(b*n)+2) if a < F(k,n) < b]
@lru_cache(None)
def moves(g, r): return [(n, x, ((a,x),(x,b)), tuple(t for t in r if t != n)) for a,b in g for n in r for x in inside(a,b,n)]
@lru_cache(None)
def win(g, r): return any(not win(m[2], m[3]) for m in moves(g, r))   # mover can force a win; stuck = lose
@lru_cache(None)
def turns(g, r):
    l = [turns(m[2], m[3]) for m in moves(g, r)]
    return (1+min(i for i,_ in l), 1+max(j for _,j in l)) if l else (0,0)
def pakka(g, r, me):                                                  # Pakka plants the biggest number that fits, with the smallest tile
    ms = moves(g, r)
    if not ms: return not me
    if me: return any(pakka(m[2], m[3], False) for m in ms)
    m = max(ms, key=lambda m: (m[1], -m[0])); return pakka(m[2], m[3], True)
H = F(3,2)
for name, a, b, r in [('1',F(1),F(2),(2,3,4)),('2',F(1),F(2),(2,3,4,5)),('3 small',F(1),H,(3,4,5,6)),('4 big',F(1),F(2),(2,3,4,5,6)),('Break it',F(1),H,(3,4,5,6,7)),('pass',F(1),F(2),(2,3,4,5,6,7,8))]:
    g = ((a,b),); good = [f'{x} with {n}ths' for n,x,gg,rr in moves(g,r) if not win(gg,rr)]
    print(f'Level {name}: {a}-{b} rack {r}:', 'starter' if win(g,r) else 'second player', 'can force it;', len(good), 'of', len(moves(g,r)), 'openings', good, 'turns', turns(g,r))
g = ((F(1),F(2)),)
print('L1 v Pakka, openings that can win:', [f'{x} with {n}' for n,x,gg,rr in moves(g,(2,3,4)) if pakka(gg,rr,False)])
print('L4 replies to 3/2 by halves:', [(n,str(x)) for n,x,gg,rr in moves(g,(2,3,4,5,6)) if (n,x)==(2,H) for n,x,g2,r2 in moves(gg,rr) if not win(g2,r2)])
print('L3 after 5/4 with quarters:', [(n,str(x),[(k,str(y)) for k,y,_,_ in moves(gg2,r2)]) for n,x,gg,rr in moves(((F(1),H),),(3,4,5,6)) if x==F(5,4) for n,x,gg2,r2 in moves(gg,rr)])
# expected results, as printed in the chapter
W = lambda a,b,r: sorted((n,str(x)) for n,x,gg,rr in moves(((a,b),),r) if not win(gg,rr))
assert W(F(1),F(2),(2,3,4,5)) == [(3,'4/3'),(3,'5/3'),(4,'3/2')] and W(F(1),H,(3,4,5,6)) == [(4,'5/4')]
assert W(F(1),F(2),(2,3,4,5,6)) == [] == W(F(1),H,(3,4,5,6,7)) and W(F(1),F(2),(2,3,4,5,6,7,8)) == [(8,'3/2')]
assert (3,F(4,3)) in [(n,x) for n,x,gg,rr in moves(g,(2,3,4)) if pakka(gg,rr,False)]
# Level 1: if Pakka started (7/4) the learner could not force it, so the learner always starts
s = max(moves(g,(2,3,4)), key=lambda m: (m[1], -m[0])); assert s[1] == F(7,4) and not win(s[2],s[3])
# Level 4: 3/2 by halves, then 5/4 by quarters, is exactly Level 3 after 5/4
a = [m for m in moves(g,(2,3,4,5,6)) if m[:2]==(2,H)][0]; b = [m for m in moves(a[2],a[3]) if m[:2]==(4,F(5,4))][0]
c = [m for m in moves(((F(1),H),),(3,4,5,6)) if m[:2]==(4,F(5,4))][0]; assert b[2:] == c[2:]
# Level 2: learner plants at random; Noor's first flag blind, then perfect
def rate(blind, N=20000):
    w = 0
    for _ in range(N):
        G, r, me, first = g, (2,3,4,5), True, True
        while True:
            ms = moves(G, r)
            if not ms: w += not me; break
            if not me and not (blind and first): ms = [m for m in ms if not win(m[2],m[3])] or ms
            if not me: first = False
            m = random.choice(ms); G, r, me = m[2], m[3], not me
    return 100*w/N
x, y = rate(True), rate(False); print(f'L2 random learner wins {x:.1f}% (Noor blind once), {y:.1f}% (Noor perfect)')
assert abs(x-47) < 1.5 and abs(y-22.5) < 1.5
# the list by top + bottom, repeats counted
order = [(k, s-k) for s in range(2, 30) for k in range(1, s)]
assert order[:6] == [(1,1),(1,2),(2,1),(1,3),(2,2),(3,1)] and order[6:10] == [(1,4),(2,3),(3,2),(4,1)] and order.index((3,5)) + 1 == 24
assert F(100)/2/2 == 25 and F(1,5) < F(1,4) < F(3,10) < F(31,100) < F(2,5)
# ---- 5. Loop Room ----
home = lambda k,n: next(j for j in range(1,99) if j*k % n == 0)
assert home(3,8) == 8 and home(6,8) == 4 and home(2,5) == 5
assert [k for k in range(1,8) if home(k,8) == 8 and 3*k % 8 == 1] == [3]
best, rec = 9, []
for j in range(1, 100):
    d = abs(j*R2 - round(j*R2))
    if d < best: best = d; rec.append(j)
print('closest-so-far jumps for her address:', rec)
assert F(27,99) == F(3,11)
print('all assertions passed')
