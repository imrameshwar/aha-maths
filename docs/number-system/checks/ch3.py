from fractions import Fraction as F
from itertools import product
light=2**.5
# rotis
print('equal cuts (cuts:each,left)',{c:divmod(3*c,4) for c in range(2,9)})
assert [c for c in range(2,9) if 3*c%4==0]==[4,8] and F(1,2)+F(1,4)==F(3,4)==F(6,8)
# fewest pieces: pieces are edges roti-plate; min = search over which plates each roti feeds (max-flow by brute force on quarters is not
# enough for a bound, so use Hall-type feasibility over all bipartite edge sets)
def feasible(E):
    for k in range(16):
        P=[j for j in range(4) if k>>j&1]; R={i for i,j in E if j in P}
        if len(P)*F(3,4)>len(R): return False
    return True
cells=[(i,j) for i in range(3) for j in range(4)]
best=min(bin(m).count('1') for m in range(1<<12) if feasible([cells[b] for b in range(12) if m>>b&1]))
assert best==6; print('fewest pieces',best)
# slab
assert F(16,4)==4*1*1==2*2*1==4*4*F(1,4) and 16*10==160
# finder, strip
assert F(5,4)<light<F(6,4)==F(3,2) and (F(6,4)-F(5,4))*1000==250 and F(4,4)==1
# pairs
assert F(1,3)>F(1,4) and F(3,5)>F(1,2) and F(5,2)==2.5
# stride: (boot, count) reaching target without touching wet planks
def sol(target,boots,wet=()):
    return [(b,int(target*b)) for b in boots if (target*b).denominator==1 and not any(F(k,b) in wet for k in range(1,int(target*b)+1))]
L1=sol(F(3,4),[2,3,4]); L2=sol(F(1),range(2,7),(F(1,2),F(2,3))); L3=sol(F(5,3),range(2,6))
L4=[(c,k) for c in range(2,6) for k in range(1,13) if F(3,4)/c*k==1]
print(L1,L2,L3,L4); assert L1==[(4,3)] and L2==[(5,5)] and L3==[(3,5)] and L4==[(3,4)]
assert F(3,4)/4*5==F(15,16)
# task, fresh, break it, know, family
assert 1-F(3,4)==F(5,4)-1==F(1,4); assert 1-F(5,6)==F(1,6)>F(9,8)-1==F(1,8)
assert all(f<F(1,2) and f.numerator>1 and f.denominator>2 for f in (F(2,5),F(3,7),F(3,8),F(4,9)))
assert F(5,3)/5*3==1 and F(2)/3==F(2,3) and F(12,3)==4 and -4>-7
print('ch3 all ok')
# draft 3
assert F(6,4)==F(3,2) and not F(6,4)>F(3,2)              # stamp offer: send back
marks=[F(k,4) for k in range(5)]; assert marks[3]==F(3,4) and marks[2]==F(2,4)  # tap, and the 'count 0 as one' slip
assert 8*10==80 and F(80,2)==40 and F(160,2)==80         # small slab
print('draft 3 ok')
