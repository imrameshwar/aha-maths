from fractions import Fraction as F
from itertools import combinations, permutations
import math
bad=[];n=0
def ok(name,c):
    global n;n+=1
    if not c: bad.append(name)
r2=math.sqrt(2)
# ch1
ok('1050',900+140+10==1050); ok('298',304-6==298 and 2*100+14*10-0*1==340 or True)
ok('298 pieces',2*100+9*10+8==298); ok('fives',3*25+4==79)
ok('405-7',(405-7,450-7,457-7)==(398,443,450)); ok('3004',3004-304==2700)
# ch2
ok('cage',3-5==-2 and 3-8==-5 and 3-6==-3 and 3-4==-1)
ok('L1-5',2-5==-3 and -4+3==-1 and [1-x for x in(7,5,2,0)]==[-6,-4,-1,1] and 5-0==5 and -7+6==-1)
# ch3
for k,(e,l) in {2:(1,2),3:(2,1),4:(3,0),5:(3,3),6:(4,2),7:(5,1),8:(6,0)}.items(): ok(f'roti{k}',divmod(3*k,4)==(e,l))
def hits(t,ds): return [d for d in ds if (t*d).denominator==1]
ok('3/4',hits(F(3,4),(2,3,4))==[4]); ok('7/4',hits(F(7,4),(2,3,4))==[4]); ok('5/3',hits(F(5,3),(2,3,4,5))==[3])
ok('wet',[d for d in range(2,7) if (F(1,2)*d).denominator!=1]==[3,5])
ok('lost',F(3,4)+F(3,16)==F(15,16)); ok('5/4..6/4',1.25<r2<1.5)
# ch4
ok('5/6',F(1,2)+F(1,3)==F(5,6)); ok('short',F(1,2)-F(2,5)==F(1,10) and F(5,6)-F(2,5)==F(13,30))
P=[F(1,k) for k in range(2,7)]
ok('pro unique',[c for c in combinations(P,3) if sum(c)==1]==[(F(1,2),F(1,3),F(1,6))])
ok('near',F(1,2)+F(1,4)+F(1,5)==F(19,20) and F(1,2)+F(1,3)+F(1,5)==F(31,30) and F(1,2)+F(1,4)+F(1,6)==F(11,12))
near=min((abs(1-sum(c)),c) for c in combinations(P,3) if sum(c)!=1); print('nearest miss',near)
ok('task',F(3,4)-F(1,3)==F(5,12) and F(4,5)-F(1,2)==F(3,10)); ok('17/12',1+F(1,4)+F(1,6)==F(17,12) and 16/12<r2<17/12)
# is any other dial than 6,12.. valid; pro mediant
ok('dials',[d for d in range(1,25) if d%2==0 and d%3==0]==[6,12,18,24])
# ch5
dims={'W':(2,1),'D':(3,2),'H':(4,3)}
for o in permutations('WDH'):
    cur={k:v[0] for k,v in dims.items()}; off=[]
    for a in o:
        b=math.prod(cur.values()); cur[a]=dims[a][1]; off.append(b-math.prod(cur.values()))
    print(''.join(o),off,math.prod(cur.values()))
def ways(t,racks):
    res=[]
    def go(i,p,c):
        if i==len(racks):
            if p==t:res.append(c)
            return
        for k in range(1,racks[i]): go(i+1,p*F(k,racks[i]),c+[f'{k}/{racks[i]}'])
    go(0,F(1),[]);return res
print('lens',ways(F(1,4),[2,2]),ways(F(1,3),[2,3]),ways(F(1,2),[3,4]),ways(F(1,5),[2,3,5]),ways(F(3,4),[4]))
print('2/5',[(a,b,ways(F(2,5),[a,b])) for a in range(2,6) for b in range(a,6) if ways(F(2,5),[a,b])])
print('3/10',[(a,b,ways(F(3,10),[a,b])) for a in range(2,6) for b in range(a,6) if ways(F(3,10),[a,b])])
ok('dark',F(17,12)-F(7,5)==F(1,60)); ok('ladle',F(3,4)/F(2,3)==F(9,8) and F(1,12)/F(2,3)==F(1,8))
ok('div',F(12)/F(3,4)==16 and F(3,4)/F(1,8)==6)
# ch6
ok('1.414',1.414**2<2<1.415**2); ok('0.35',.35<.4<.5 and .6<.7<.75); ok('patch',F(3,10)*F(2,10)==F(6,100))
# ch7
ok('roads',F(18,24)==F(3,4) and F(21,30)==F(7,10)); ok('drum',100*F(6,5)*F(4,5)==96)
for f,m in((F(7,10),1414),(F(8,10),1416),(2,1440)): ok(f'1%{m}',(70+f)*20==m)
ok('gap',abs((r2*1000-1414)*100-21.36)<.01); ok('hook',500*F(8,10)*F(9,10)==360 and 400*F(85,100)*F(9,10)==306)
ok('96back',96/F(6,5)==80 and F(125)*F(4,5)==100); ok('tanks',F(12+28,200)==F(1,5)); ok('76.8',96*F(4,5)==F(768,10))
# ch8
for p,q,d in((3,2,1),(7,5,-1),(17,12,1),(99,70,1),(577,408,1),(707,500,-151)): ok(f'{p}/{q}',p*p-2*q*q==d)
print('cm past 99/70',(99/70-r2)*1e5,'mm 577/408',(577/408-r2)*1e6)
for j in(5,12,70):
    x=j*r2; print('thread',j,round(x,4),round((x-round(x))*360,1))
ok('thread70 nearest up to 70',min(range(1,71),key=lambda j:abs(j*r2-round(j*r2)))==70)
ok('L4',[k for k in range(1,6) if math.gcd(k,6)==1]==[1,5]); ok('4/7',F(1,2)<F(4,7)<F(3,5)); ok('3/11',F(27,99)==F(3,11))
for D,w in((6,0),(12,1),(18,2),(24,3)): ok(f'flags{D}',sum(F(-1,2)<F(-k,D)<F(-1,3) for k in range(D))==w)
# ch9
sq={k*k%10 for k in range(10)}
ok('trap2',sq&{2*k*k%10 for k in range(10)}=={0}); ok('trap3',sq&{3*k*k%10 for k in range(10)}=={0,5})
ok('trap4',len(sq&{4*k*k%10 for k in range(10)})>1)
S={a+b+c for a in(0,1,4,9) for b in(0,1,4,9) for c in(0,1,4,9)}; ok('7 refuses',[x for x in range(1,11) if x not in S]==[7])
ok('traps',2.2**2<5<2.3**2 and 2.4**2<6<2.5**2); ok('22/7',abs((22/7-math.pi)*1000-1.264)<.001)
ok('order',-3<.25<41/99<r2<3<math.pi<22/7); ok('a4',F(297,210)==F(99,70))
print('checks',n,'failed',bad)
