"""Checks every number in chapters/ch5.md (draft 2)."""
from fractions import Fraction as F
from itertools import permutations, product
from math import prod
S={'W':(1,2),'D':(2,3),'H':(3,4)}
def run(order,dims):
    d=dict(dims); off=[]; shapes=[]
    for a in order:
        q=dict(d); k,n=S[a]; q[a]=d[a]*(n-k)//n
        off.append(prod(q.values())); shapes.append(tuple(sorted(q.values()))); d[a]=d[a]*k//n
    return off,shapes,d
def sols(target,rack,start=F(1)):
    return [c for c in product(*[[F(i,n) for i in range(1,n)] for n in rack]) if start*prod(c)==target]
block={'W':2,'D':3,'H':4}
want={'WDH':[12,4,2],'WHD':[12,3,3],'DWH':[8,8,2],'DHW':[8,4,6],'HWD':[6,9,3],'HDW':[6,6,6]}
twins=[]
for p in permutations('WDH'):
    o,sh,d=run(p,block); assert o==want[''.join(p)] and prod(d.values())==6
    if all(x==(1,2,3) for x in sh): twins.append(''.join(p))
assert twins==['HDW']
# See it: one matching sheet at each step
d=dict(block); left='WDH'; path=''
while left:
    m=[a for a in left if run(a,d)[1][0]==(1,2,3)]; assert len(m)==1
    path+=m[0]; d=run(m[0],d)[2]; left=left.replace(m[0],'')
assert path=='HDW'
assert run('WD',{'W':2,'D':3})[0]==[3,1] and run('DW',{'W':2,'D':3})[0]==[2,2]
assert F(1,2)+F(1,3)+F(1,4)==F(13,12) and 1-F(1,2)-F(1,3)==F(1,6)
assert F(1,2)*F(2,3)==F(1,3) and F(1,2)*F(2,3)*F(3,4)==F(6,24)==F(1,4)
assert (8*3,8*F(1,2),8*F(3,2))==(24,4,12) and 6/F(1,2)==12
assert F(3,4)/F(1,8)==F(3,4)*8==6 and F(4,3)>1
# game: unique (both sheets halves in L1)
assert sols(F(1,4),[2,2])==[(F(1,2),F(1,2))]
assert sols(F(1,2),[3,4])==[(F(2,3),F(3,4))]
assert sols(F(2,5),[4],F(2,3))==[] and sols(F(2,5),[5],F(2,3))==[(F(3,5),)]
assert [F(2,3)*F(k,4) for k in (1,2,3)]==[F(1,6),F(1,3),F(1,2)]
assert sols(F(1,5),[2,3,5])==[(F(1,2),F(2,3),F(3,5))]
assert sols(F(3,5),[4],F(4,5))==[(F(3,4),)] and F(3,5)/F(4,5)==F(3,4)
t={tuple(sorted(c)) for r in product(range(2,6),repeat=2) for c in sols(F(3,10),r)}
assert t=={(F(1,2),F(3,5)),(F(2,5),F(3,4))}
# beam
lo,hi=F(16,12),F(17,12)
assert [k for k in range(1,11) if lo<F(k,5)<hi]==[7]
assert round(float((hi-lo)*1000))==83 and hi-F(7,5)==F(1,60) and round(1000/60)==17
assert F(7,5)**2<2<F(17,12)**2
# task and Break it
assert F(1,2)*F(3,4)==F(3,8) and 1-F(1,2)-F(1,4)==F(2,8) and F(2,3)*F(1,4)==F(1,6)
assert 12*F(3,4)==9 and 12/F(3,4)==16
assert F(3,4)/F(2,3)==F(9,8)==F(3,4)*F(3,2) and F(3,4)-F(2,3)==F(1,12) and F(1,12)/F(2,3)==F(1,8)
# draft 3
assert F(3,4)/F(3,8)==F(3,4)*F(8,3)==2 and F(3,8)==3*F(1,8) and F(6,3)==2 and F(3,8)*F(8,3)==1
assert F(2,3)/F(4,9)==F(2,3)*F(9,4)==F(3,2) and 12*F(4,3)==16
assert F(1,2)*F(1,2)==F(1,4) and 3/F(1,2)==6 and F(1,2)/F(1,4)==2 and 2*F(1,2)==1
assert 6*(1-F(1,2)-F(1,3))==1   # 'both bits off the whole layer' leaves 1 of 6
print('ch5: all checks pass')
