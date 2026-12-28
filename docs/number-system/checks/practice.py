"""Practice Room check. Recomputes every numeric answer from the question's own numbers
(never by reading the answer back), then checks structure, both languages, accepted forms,
likely slips, reuse of chapter sums, and the arithmetic printed in every solution.  Exit 1 on any failure."""
import json,re,os,sys,math
from fractions import Fraction as F
from itertools import combinations,permutations,product
from collections import Counter
D=os.path.dirname(os.path.abspath(__file__)); P=os.path.join(D,'..','practice'); CH=os.path.join(D,'..','chapters')
bad=[]
def fail(*a): bad.append(' '.join(map(str,a)))
R=math.sqrt; g=math.gcd; lcm=lambda *a:(lambda l:l)(__import__('functools').reduce(lambda x,y:x*y//g(x,y),a))
def rev(n,frm):   # small-from-big slip, place by place
    a,b=str(n),str(frm).zfill(len(str(n))); return int(''.join(str(abs(int(x)-int(y))) for x,y in zip(a,b)))
def primes(n):
    o=[];d=2
    while n>1:
        while n%d==0: o.append(d); n//=d
        d+=1
    return o
def ends(f): return set(primes(F(f).denominator))<={2,5}
def loop(p,q):    # (digits before the loop, loop) by long division
    r=p%q; seen={}; ds=''
    while r and r not in seen: seen[r]=len(ds); r*=10; ds+=str(r//q); r%=q
    return (ds,'') if not r else (ds[:seen[r]],ds[seen[r]:])
def rep(pre,lp):  # exact value of 0.pre(lp)(lp)... found by search over bottoms, then confirmed by long division
    for q in range(2,1000):
        for p in range(1,q):
            if g(p,q)==1 and p*10**(len(pre))//q==int(pre or 0) and loop(p,q)==(pre,lp): return F(p,q)
def squeeze(n,step):
    k=0
    while (F(k+1)*step)**2<n: k+=1
    return [k*step,(k+1)*step]
between=lambda a,b,q:[F(p,q) for p in range(int(a*q),int(b*q)+2) if a<F(p,q)<b]
first=lambda conds:next(i+1 for i,c in enumerate(conds) if not c)   # number of the first false step
def spaced(a,b,n): return [a+(b-a)*F(i,n+1) for i in range(1,n+1)]
pct=lambda p,x:F(p)*x/100
def bounce():
    h,n=F(125),0
    while True:
        h*=F(3,5); n+=1
        if h<30: return n
def topo(cards,need):
    ok=[p for p in permutations(cards) if all(p.index(a)<p.index(b) for a,b in need)]
    assert len(ok)==1; return list(ok[0])
sq=lambda k:{k*i*i%10 for i in range(10)}
def proof3():
    s=sq(1)&sq(3); assert sq(1)=={0,1,4,5,6,9} and sq(3)=={0,2,3,5,7,8} and s=={0,5}
    assert {i for i in range(10) if i*i%10 in s}=={0,5}=={i for i in range(10) if 3*i*i%10 in s}
    return topo('ABCDEFG',['DB','BF','FE','EG','GA','AC'])
def proof5():
    assert sq(5)=={0,5} and {i for i in range(10) if i*i%10 in(0,5)}=={0,5}
    return topo('ABCDEF',['CF','FD','DA','AE','EB'])
def proof325():
    for p in range(-9,10):
        for q in range(1,9): assert 3+2*F(p-3*q,2*q)==F(p,q)
    return 'proof'

# id: (answer, likely slip)   -- each worked out here from the numbers in the question
C={
'1-01':(7*100+5,7*10+5),'1-02':(46+38,int(str(4+3)+str(6+8))),'1-03':(803-5,rev(803,5)),'1-04':(2000+60+4,int('2'+'64')),
'1-05':(367+458,int(''.join(str((int(a)+int(b))%10) for a,b in zip('367','458')))),'1-06':(5000-236,rev(5000,236)),
'1-07':(306050-300000-50,6*10**4),'1-08':(40050-8765,rev(40050,8765)),
'1-09':(4725//100%10*100,4725//100%10),'1-10':(sum(int(x)==640 for x in('0640','6400','64','6040')),2),'1-11':(3480//10,3480//10%10),
'1-12':(sorted([5909,5099,5990,5090]),None),'1-13':(F(50000,50),10**2),'1-14':(200005-10,None),
'1-15':(348+275,None),'1-16':(500-167,None),'1-17':(6*10*10+8,None),'1-18':(405300-87650,None),'1-19':(2*10**5+5*10**3+40-12675,None),
'1-20':([first([12-8==6,9-4==4,True]),702-48],None),
'1-21':([first([3000+10*100==4000,3000+900+100==4000,3000+900+10*10+10==4000,True]),4000-357],None),
'1-22':([first([6000+50==6050,900+50==905,True]),6050+905],None),
'1-23':((lambda v:max(v)-min(v))([int(''.join(p)) for p in permutations('0358') if p[0]!='0']),None),
'1-24':([x for a in range(10) for b in range(10) if 6003+100*a-(2407+10*b)==3816 for x in(a,b)],None),
'1-25':([t for t in range(1,10) if all(100*t+u-(10*t+u)==450 for u in range(10))],None),

'2-01':(4-11,11-4),'2-02':(-7+3,-7-3),'2-03':(-3-8,3+8),'2-04':(-2-(-9),-2-9),'2-05':(sum([-6]*4),6*4),'2-06':(-8*-5,-8*5),
'2-07':([x for x in range(-99,99) if x*4==-36],36//4),'2-08':([x for x in range(-99,99) if x*-7==-56],-(56//7)),
'2-09':(200-345,345-200),'2-10':(sorted([-12,5,-3,0,-20]),[-3,-12,-20,0,5]),'2-11':(7+3*-4,(7+3)*-4),'2-12':(F(-20,5)*-2,F(-20,5*-2)),
'2-13':(6-2*(3-7),(6-2)*(3-7)),'2-14':(1000-F(1250,-50),F(1000-1250,-50)),
'2-15':(-6+15,None),'2-16':(-8-3,None),'2-17':(12*4+9*-1,None),'2-18':(6*-250+900,None),'2-19':(F(-9-3,4),None),
'2-20':([first([True,-5-7==5+7,True]),-5-7],None),'2-21':([first([8-3*-2==(8-3)*-2,False]),8-3*-2],None),
'2-22':([first([F(-18,-3)==6,6+(-10)==6-10,6-10==4]),F(-18,-3)+(-10)],None),
'2-23':(max({x for x in range(-50,51) for y in range(-50,51) if x+y==-3 and x*y==-40}),None),
'2-24':(sum((-1)**(n+1)*n for n in range(1,51)),None),'2-25':(max(a*b*c for a,b,c in combinations([-7,-4,2,3,5],3)),None),

'3-01':(F(5,8),F(8,5)),'3-02':(2/F(1,6),1/F(1,6)),'3-03':(3+F(23-18,6),5+F(3,6)),'3-04':(4+F(3,7),F(4+3,7)),
'3-05':(max(F(5,9),F(7,9)),None),'3-06':(max(F(4,11),F(4,7)),min(F(4,11),F(4,7))),'3-07':(max(F(5,11),F(4,7)),min(F(5,11),F(4,7))),
'3-08':(sorted([F(7,8),F(3,8),F(7,12),F(3,10)]),None),
'3-09':(30/F(1,10),F(30,10)),'3-10':(F(302-297,100-88),None),'3-11':(F(-3+8,6-(-3)),F(5,6-3)),'3-12':(7/F(1,12),7),'3-13':(F(1003,10),10+F(3,10)),
'3-14':(sum(F(7,2)<n<F(29,3) for n in range(50)),9-4),
'3-15':(F(7,9),None),'3-16':(F(17,6),None),'3-17':(max(F(5,12),F(4,7)),None),'3-18':((5+F(3,4))/F(1,4),None),'3-19':([n for n in range(1,200) if F(2,5)*n==14],None),
'3-20':([first([True,3*5==8,True]),3+F(4,5)],None),'3-21':([first([F(5,12)<F(1,2),F(3,5)<F(1,2),False]),max(F(5,12),F(3,5))],None),
'3-22':([first([True,F(1,9)<F(1,7)<F(1,5),F(2,5)<F(2,7)<F(2,9)])]+sorted([F(2,9),F(2,5),F(2,7)]),None),
'3-23':(max(F(7,8),F(11,12),F(9,10)),None),'3-24':(28/F(4,5),None),'3-25':(len(between(F(1),2+F(1,3),15)),None),

'4-01':(primes(60),[4,3,5]),'4-02':(g(18,30),lcm(18,30)),'4-03':(lcm(8,12),8*12),'4-04':(g(48,72),12),'4-05':(F(30,42),F(15,21)),
'4-06':(F(2,9)+F(4,9),F(2+4,9+9)),'4-07':(F(3,8)+F(1,6),F(3+1,8+6)),'4-08':(F(7,10)-F(4,15),F(7-4,30)),
'4-09':(2+F(1,4)+1+F(5,6),3+F(1+5,4+6)),'4-10':(min(n for n in range(1,999) if n%4==n%6==n%10==0),4*6*10),'4-11':(max(F(5,8),F(7,12)),F(7,12)),
'4-12':(g(1000-640,84),None),'4-13':(F(1,6)-F(3,4),F(3,4)-F(1,6)),'4-14':(5-(2+F(3,7)),5-2+1-F(3,7)),
'4-15':(max(n for n in range(1,57) if 42%n==56%n==0),None),'4-16':(min(n for n in range(1,999) if n%15==n%20==0),None),'4-17':(F(2,3)+F(3,4),None),
'4-18':(F(5,6)-F(3,8)-F(1,4),None),'4-19':((360//g(360,480))*(480//g(360,480)),None),
'4-20':([first([lcm(4,5)==20,F(3,4)==F(15,20),F(2,5)==F(10,20),True]),F(3,4)+F(2,5)],None),
'4-21':([first([2*2*7==28,2*3*7==42,g(28,42)==84]),g(28,42)],None),'4-22':([first([F(24//6,60//6)==F(4,10) and 24%6==60%6==0,g(4,10)==1]),F(24,60)],None),
'4-23':([n for n in range(1,999) if g(n,36)==6 and lcm(n,36)==180],None),'4-24':(min(n for n in range(4,9999) if n%8==n%12==n%15==3),None),
'4-25':(sum(F(1,2**k) for k in range(1,7)),None),

'5-01':(F(2*3,5*7),F(2+3,5+7)),'5-02':(F(5,6)*12,F(5*12,6*12)),'5-03':(F(4*3,9*8),None),'5-04':((2+F(1,2))*(1+F(3,5)),2*1+F(1,2)*F(3,5)),
'5-05':(4/F(1,5),F(4,5)),'5-06':(F(5,6)/F(2,3),F(5,6)*F(2,3)),'5-07':(F(7,8)/14,F(7,8)*14),'5-08':((3+F(3,4))/(1+F(1,2)),F(15,4)*F(3,2)),
'5-09':(F(1,5)+F(4,5)*F(3,8),(F(1,5)+F(4,5))*F(3,8)),'5-10':(F(-2,3)*F(9,10),F(2,3)*F(9,10)),'5-11':((F(5,6)-F(3,8))/F(11,12),None),
'5-12':(max(20*F(3,4),20/F(3,4),20*F(5,4)),20*F(5,4)),'5-13':(1/(2+F(1,7)),2+F(7,1)),'5-14':(F(3,5)*1050,1050/F(3,5)),
'5-15':(F(5,8)*64,None),'5-16':(6/F(3,4),None),'5-17':(F(2,9)*F(3,5),None),'5-18':((5+F(1,3))*(2+F(1,4)),None),
'5-19':([n for n in range(1000,40000,100) if (lambda a:a-F(1,4)*a)(n-F(1,3)*n)==9000],None),
'5-20':([first([True,F(4,5)/F(2,3)==F(5,4)*F(2,3),True]),F(4,5)/F(2,3)],None),
'5-21':([first([1+F(1,2)==F(3,2),2+F(1,3)==F(6,3),True]),(1+F(1,2))*(2+F(1,3))],None),
'5-22':([first([F(1,3)*F(3,4)==F(1,4),F(3,4)-F(1,4)==1-F(1,4)]),F(3,4)-F(1,3)*F(3,4)],None),
'5-23':(math.prod([1-F(1,k) for k in range(2,11)]),None),'5-24':([n for n in range(1,999) if F(2,3)*n==F(3,8)*n+7],None),'5-25':(bounce(),None),

'6-01':(F(4,10)*F(7,10),F(4*7,10)),'6-02':(5-F(36,100),5+F(36,100)),'6-03':(F(27,10)+F(58,100),2+F(7+58,100)),'6-04':(F(12,10)*F(5,100),F(12*5,100)),
'6-05':(F(48,10)/F(6,10),F(48,10)/6),'6-06':(F(75,10)/4,None),'6-07':(F(72,1000)/F(9,100),F(72,9)),'6-08':(F(1002,100)-F(3785,1000),None),
'6-09':(F(7,20),F('7.20')),'6-10':(F(375,1000)+F(25,100),F(375+25,1000)),'6-11':(sorted([F(6,10),F(5,8),F(58,100),F(605,1000)]),[F('.6'),F('.58'),F('.605'),F(5,8)]),
'6-12':(-F(14,10)+F(65,100),-F(14,10)-F(65,100)),'6-13':(F(25,10)-F(5,10)*F(16,10),(F(25,10)-F(5,10))*F(16,10)),'6-14':(F(1,3)-F(3,10),0),
'6-15':(F(15,10)-F(625,1000),None),'6-16':(4*6+3,F(43,10)*6),'6-17':(84*F(25,10),None),'6-18':(144/F(32,10),None),'6-19':(F(126,10)/F(45,100),None),
'6-20':([first([True,F(3,10)+F(75,100)==F(78,100),True]),F(63,10)+F(75,100)],None),
'6-21':([first([6*4==24,F(1,10)*F(1,100)==F(1,1000),F(24,1000)==F(24,100)]),F(6,10)*F(4,100)],None),
'6-22':([first([True,F(81,10)*100==81 and F(9,100)*100==9,True]),F(81,10)/F(9,100)],None),
'6-23':([F(n,100) for n in range(1,1000) if F(n,100)-F(n,1000)==F(405,100)],None),'6-24':(math.prod([F(k,10) for k in range(1,6)]),None),
'6-25':(2*10**50//7%10,None),

'7-01':(pct(10,350),None),'7-02':(pct(45,60),45),'7-03':(F(9,25)*100,9),'7-04':(F(28,80)*100,28),'7-05':(F(125,1000),F(125,10)),
'7-06':(640+pct(15,640),640+15),'7-07':(250-pct(8,250),250-8),'7-08':([n for n in range(1,999) if n+pct(12,n)==392],392-pct(12,392)),
'7-09':(F(7,100)*100,70),'7-10':((F(2,5)+F(1,4))*100,None),'7-11':(sorted([F(62,100),F(5,8),F(61,100),F(3,5)]),None),'7-12':(pct(150,F(2,3)),None),
'7-13':(pct(5,pct(20,800)),pct(25,800)),'7-14':(F(68-80,80)*100,68-80),
'7-15':(F(420-350,350)*100,None),'7-16':(1250-pct(18,1250),None),'7-17':(1600-pct(F(25,2),1600),None),'7-18':(sum(pct(7,12000) for _ in range(3)),None),
'7-19':((lambda m:(m-pct(15,m)-600)/600*100)(600+pct(50,600)),None),
'7-20':([first([[n for n in range(999) if n-pct(10,n)==540][0]*F(1,10)==54,True]),[n for n in range(999) if n-pct(10,n)==540][0]],None),
'7-21':([first([640+pct(25,640)==800,pct(25,800)==160,True]),640+pct(25,640)-pct(25,640+pct(25,640))],None),
'7-22':([first([300-240==60,F(60,240)==F(60,300),True]),F(300-240,240)*100],None),
'7-23':((1/(1-F(375,1000))-1)*100,None),'7-24':([F(t,2) for t in range(1,99) if 8*F(t,2)==100],None),
'7-25':(sum([n for n in range(1,9999) if n+pct(20,n)==2400]+[n for n in range(1,9999) if n-pct(20,n)==2400])-2*2400,None),

'8-01':(F('-2.5'),None),'8-02':((F(1,4)+F(3,8))/2,F(1+3,4+8)),'8-03':(spaced(F(2),F(3),3),[F(7,3),F(8,3),3]),
'8-04':([x for x in(F(7,80),F(5,24),F(9,30)) if ends(x)],[x for x,b in((F(7,80),80),(F(5,24),24),(F(9,30),30)) if set(primes(b))<={2,5}]),
'8-05':(F(7,80),F(875,1000)),'8-06':(int(loop(5,11)[1]),None),'8-07':(rep('','36'),F(36,100)),'8-08':(rep('1','6'),rep('','16')),
'8-09':(max(F(-3,4),F(-5,7)),min(F(-3,4),F(-5,7))),'8-10':(sorted([F(-6,10),F(-5,8),F(-65,100),F(-2,3)]),sorted([F(-6,10),F(-5,8),F(-65,100),F(-2,3)],key=abs)),
'8-11':(F(5,6)-F(25,100),None),'8-12':(rep('','3')*F(6,10),F(33,100)*F(6,10)),'8-13':(rep('','5')+rep('1','6'),None),
'8-14':(spaced(F(1,3),F(5,6),6)[0],F(1,3)+(F(5,6)-F(1,3))/6),
'8-15':((F(24,10)+F(25,10))/2,None),'8-16':(F(7,16),None),'8-17':(100-3*F(3333,100),None),'8-18':((3+F(1,2))/(6+1),None),'8-19':(1/rep('1','3'),None),
'8-20':([first([True,100*rep('','13')-rep('','13')==13,100-1==90]),rep('','13')],None),
'8-21':([first([2*2*2*7==56,56%7==0,not ends(F(21,56))]),F(21,56)],None),
'8-22':([first([F(-5,10)==F(-1,2) and F(-2,10)==F(-1,5),F(-1,2)+F(-1,5)==F(-7,10),F(-7,10)/2==F(-7,5)]),(F(-1,2)+F(-1,5))/2],None),
'8-23':(min(n for n in range(1,85) if ends(F(n,84))),None),'8-24':(rep('12','3'),None),
'8-25':(sum(F(1,4)<F(n,60)<F(1,3) and g(n,60)==1 for n in range(60)),None),

'9-01':(math.isqrt(49),F(49,2)),'9-02':(F(math.isqrt(25),math.isqrt(36)),None),'9-03':([F(n,1000) for n in range(1,1000) if F(n,1000)**2==F(81,100)],F(9,100)),
'9-04':(squeeze(12,F(1)),None),'9-05':(squeeze(7,F(1,10)),None),'9-06':(squeeze(7,F(1,100)),None),'9-07':(F(11,2) if F(11,2)**2>30 else R(30),R(30)),
'9-08':(sum(math.isqrt(n)**2!=n for n in(36,7,3))+0+(math.isqrt(144)**2!=144),3),
'9-09':(5-(-3),5-3),'9-10':(F(math.isqrt(25),math.isqrt(16)) if 1+F(9,16)==F(25,16) else None,1+F(3,4)),'9-11':(math.isqrt(5**2+12**2),5+12),
'9-12':([F(2),F(22,10),R(5),F(9,4)] if 4<F(22,10)**2<5<F(9,4)**2 else None,None),'9-14':(F(math.isqrt(144)-math.isqrt(100),math.isqrt(100))*100,144-100),
'9-13':(sum((n>=0 and n*n<20) or (n<0 and n*n<10) for n in range(-50,50)),3+4),
'9-15':(4*[n for n in range(99) if n*n==196][0],None),'9-16':(squeeze(5*5+5*5,F(1)),None),'9-17':(20+21-[n for n in range(99) if n*n==20*20+21*21][0],None),
'9-18':([F(n,10) for n in range(99) if F(n,10)**2+F(7,10)**2==F(25,10)**2],None),'9-19':([n for n in range(99) if n*n==4*4+3*3+12*12],None),
'9-20':([first([(15+8)**2==225+64,True,True]),math.isqrt(225+64)],None),
'9-21':([first([True,len(set(re.findall('0+','202002000200002')))==1,False]),'irrational'],None),
'9-22':([first([True,True,all(p%25==0 for p in range(1,99) if p*p%25==0),True,True]),math.isqrt(25)],None),
'9-23':(proof3(),None),'9-24':(proof5(),None),'9-25':(proof325(),None),

'x-01':(math.isqrt(2*18),R(2+18)),'x-02':(R(48)+R(27),R(48+27)),'x-03':((R(7)+R(3))*(R(7)-R(3)),7+3),'x-04':((R(5)+R(2))**2,5+2),
'x-05':(6/R(3),R(6/3)),'x-06':(1/(R(3)-R(2)),R(3)-R(2)),'x-07':(4/(3+R(5)),3+R(5)),'x-08':((R(3)+1)/(R(3)-1),4+R(3)),
'x-09':(F(2**3*2**4,2**5),F((2**3)**4,2**5)),'x-10':([n for n in range(99) if n**3==8**2],8*F(2,3)),'x-11':([F(1,n) for n in range(1,99) if n*n==25],-math.isqrt(25)),
'x-12':([F(a,b) for a in range(1,30) for b in range(1,30) if g(a,b)==1 and F(a,b)**3==F(8,27)**2],F(9,4)),
'x-13':([n for n in range(1,9) if 2*2+n*n==5],5-2),'x-14':((F(93,10)+1)/2,F(93,10)/2),
'x-15':([F(n,100) for n in range(1,930) if (F(1030,200))**2-F(n,100)**2==F(93,10)],None),
}
TEXT={'9-21','9-23','9-24','9-25'}
# ---------- reading printed numbers ----------
SUP=str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹','0123456789')
def ev(s):
    """value of a printed expression; a/b without spaces is one fraction, 'a b/c' is a mixed number"""
    s=s.strip().replace('−','-').replace('–','-').rstrip('%')
    s=re.sub(r'(?<=\d),(?=\d)','',s); s=re.sub('([⁰¹²³⁴⁵⁶⁷⁸⁹]+)',lambda m:'^'+m[1].translate(SUP),s)
    s=re.sub(r'(?<![\d.])(\d+) (\d+)/(\d+)',r'(F(\1)+F(\2,\3))',s)
    s=re.sub(r'(?<![\d.,(F√])(?<!F\()(\d+)/(\d+)(?![\d.])',r'F(\1,\2)',s)
    s=re.sub(r'(?<![\w.(,])(\d+\.\d+|\d+)(?![\d.]|\s*,\s*\d+\))',r'F("\1")',s) if 'F(' not in s else re.sub(r'(?<![\w.,"])(?<!F\()(\d+\.\d+|\d+)(?![\w."])',r'F("\1")',s)
    s=s.replace('×','*').replace(' x ','*').replace('÷','/').replace('^','**')
    s=re.sub(r'√F\(("?[\d.]+"?(?:,\d+)?)\)',r'R(F(\1))',s); s=s.replace('√(','R('); s=re.sub(r'√(\d+(?:\.\d+)?)',r'R(\1)',s)
    s=re.sub(r'(?<=\))\s*(?=R\()','*',s); s=re.sub(r'(?<=\))\s*(?=\()','*',s)
    if not re.fullmatch(r'[\dFR()+\-*/., "]+',s): raise ValueError(s)
    return eval(s,{'F':F,'R':lambda x:F(math.isqrt(F(x).numerator),math.isqrt(F(x).denominator)) if math.isqrt(F(x).numerator)**2==F(x).numerator and math.isqrt(F(x).denominator)**2==F(x).denominator else math.sqrt(x),'__builtins__':{}})
def val(s,qid,k):
    s=str(s)
    if qid in TEXT:
        s=s.replace('अपरिमेय','irrational')
        if qid=='9-21': n,w=s.split('; '); return [F(n),w]
        return list(s.replace(', ','')) if qid in('9-23','9-24') else s
    if qid=='4-01':
        return sorted(primes(ev(s))) if '²' in s else [F(x) for x in re.split(r'\s*[×x]\s*',s)]
    p=re.split(r'[;,] ',s); return [ev(x)/(100 if x.endswith('%') and ';' not in s and len(p)>1 else 1) for x in p]
def same(a,b):
    a=a if isinstance(a,(list,str)) else [a]; b=b if isinstance(b,(list,str)) else [b]
    if isinstance(a,str) or isinstance(b,str): return a==b
    return len(a)==len(b) and all(x==y if isinstance(x,str) or isinstance(y,str) else abs(x-y)<1e-9 if float in(type(x),type(y)) else x==y for x,y in zip(a,b))
# ---------- read the sets ----------
Q={}; sets={}
for c in list(range(1,10))+['extra']:
    fn=os.path.join(P,('ch%s'%c if c!='extra' else 'extra')+'.json'); d=json.load(open(fn)); sets[c]=d
    qs=d['questions']; k=Counter(q['kind'] for q in qs); pre='x' if c=='extra' else str(c)
    if d['chapter']!=c: fail(fn,'chapter')
    if c=='extra':
        if len(qs)!=15 or Counter(q.get('topic') for q in qs)!=Counter({'roots':4,'rationalising':4,'exponents':4,'number line':3}): fail('extra counts')
    elif [k[x] for x in('sum','mixed','word','error','challenge')]!=[8,6,5,3,3]: fail(fn,'counts',k)
    if [q['id'] for q in qs]!=['%s-%02d'%(pre,i+1) for i in range(len(qs))]: fail(fn,'ids')
    ids={q['id'] for q in qs}
    for e in d.get('examples',[]):
        if e['before'] not in ids: fail(fn,'example before',e['before'])
    for q in qs: Q[q['id']]=q
if set(Q)!=set(C): fail('ids without a recomputation',set(Q)^set(C))
# ---------- answers, accepted forms, slips ----------
auto=0
for i,q in Q.items():
    want,slip=C[i]
    try: got=val(q['answer'],i,0)
    except Exception as e: fail(i,'cannot read answer',q['answer'],e); continue
    if not same(got,want): fail(i,'ANSWER',q['answer'],'recomputed',want)
    if re.search(r'^-?\d+/\d+$',q['answer']) and ev(q['answer'].lstrip('-')).denominator!=int(q['answer'].split('/')[1]): fail(i,'not lowest terms')
    if re.search(r'as a decimal|exact decimal',q['q']['en']) and '/' in q['answer']: fail(i,'should be a decimal')
    for a in q['accept']:
        try:
            if not same(val(a,i,0),got): fail(i,'accept',a)
        except Exception as e: fail(i,'accept unreadable',a,e)
    m=q.get('mistake')
    if m:
        mv=val(m['answer'],i,0)
        if (m['answer']==q['answer'] or same(mv,got) and not (i=='4-05' and ev(m['answer']).denominator!=21)): fail(i,'slip equals answer')
        if slip is None or not same(mv,slip): fail(i,'SLIP',m['answer'],'recomputed',slip)
    elif slip is not None: fail(i,'slip computed but not in the file')
    # second, independent route: evaluate the printed question itself
    t=q['q']['en']
    mm=re.match(r'^(.*?) = \?(?!/)',t)
    if mm and '…' not in t and 'of' not in mm[1] and 'LCM' not in t:
        v=ev(mm[1]); auto+=1
        if not same(v,want) and not (q['unit']=='%' and same(v*100,want)): fail(i,'printed question gives',v)
# ---------- both languages ----------
dev=re.compile('[\u0900-\u097f]')
nums=lambda s:Counter(x.rstrip('.,').replace(',','') for x in re.findall(r'\d[\d,.]*',s))
OKDIFF={}
def pair(tag,o):
    e,h=o['en'],o['hi']
    if not e or not h: fail(tag,'missing language'); return
    if isinstance(e,list):
        if len(e)!=len(h): fail(tag,'steps differ')
        e,h=' '.join(e),' '.join(h)
    if re.search('[a-zA-Z]{4,}',re.sub(r'\b(LCM|HCF)\b','',e)) and not dev.search(h): fail(tag,'Hindi missing')
    if dev.search(e): 
        if not tag.startswith('6-ex'): fail(tag,'Hindi in English text')
    if re.search('[a-zA-Z]{3,}',h.replace('OBD','')): fail(tag,'English in Hindi:',re.findall('[a-zA-Z]{3,}',h))
    a,b=nums(e),nums(h)
    if set(a)!=set(b): diff.append((tag,sorted(set(a)^set(b))))
diff=[]
for c,d in sets.items():
    pair(f'{c} title',d['title']); pair(f'{c} example',d['example'])
    for e in d.get('examples',[]): pair(f"example before {e['before']}",e)
for i,q in Q.items():
    pair(i+' q',q['q']); pair(i+' solution',q['solution'])
    if 'mistake' in q: pair(i+' mistake',q['mistake'])
seen={}
for i,q in Q.items():
    k=re.sub(r'\W+','',q['q']['en'].lower().replace('√','r').replace('−','m').replace('×','x').replace('÷','d').replace('/','o').replace('.','p').replace('+','a'))
    if k in seen: fail(i,'duplicate of',seen[k])
    seen[k]=i
# ---------- sums already used in the chapter ----------
N=r'\(?−?√?\d[\d,.]*(?: \d+/\d+|/\d+)?%?\)?'
def sums(t):      # whole sums (a chain counts as one sum); a two-term sum also matches turned round for + and ×
    o=set()
    for m in re.finditer(rf'(?<![\d/.√])−?{N}(?: [+−×÷] −?{N})+',t):
        x=[y.strip('()').rstrip('.,').replace(',','') for y in m[0].split(' ') ]; o.add(' '.join(x))
        if len(x)==3 and x[1] in '+×': o.add(' '.join(x[::-1]))
    return o
for c in range(1,10):
    used=sums(open(os.path.join(CH,f'ch{c}.md')).read())
    for q in sets[c]['questions']:
        if q['kind']=='error': continue
        r=sums(q['q']['en'])&used
        if r: fail(q['id'],'sum used in the chapter',r)
PRAISE=r'\b(well done|great job|good job|excellent|brilliant|bravo|amazing|awesome|correct!)\b|शाबाश|बहुत बढ़िया|(?<![\u0900-\u097f])वाह|कमाल'
CAST=r'\b(Baaki|Vahida|Noor|Pakka)\b|वहीदा|पक्का:|नूर'
for c,d in sets.items():
    s=json.dumps(d,ensure_ascii=False)
    if re.search(PRAISE,s,re.I): fail(c,'praise word',re.search(PRAISE,s,re.I)[0])
    if re.search(CAST,s): fail(c,'story character',re.search(CAST,s)[0])
t7=json.dumps(sets[7],ensure_ascii=False)
for b in(r'₹500\b',r'₹1,?000\b',r'(?<![\d.])30%',r'(?<![\d.])40%'):
    if re.search(b,t7): fail('ch7 uses',b)
ban7=[(18,24),(21,30),(80,100),(100,96)]
for q in sets[7]['questions']:
    n={int(x) for x in re.findall(r'\d+',q['q']['en'].replace(',',''))}
    if any(set(b)<=n for b in ban7): fail(q['id'],'chapter 7 numbers')
# ---------- every printed equality outside the wrong solutions ----------
eq=0
def eqs(tag,t):
    global eq
    t=re.sub(r'(%|/\d+) of (?=[\d(])',r'\1 × ',t.replace('**','').replace('₹',''))
    for cl in re.split(r'[;:।\n]|, |\. |\.$| → |–',t):
        if '=' not in cl or '…' in cl: continue
        vs=[]
        for j,x in enumerate(cl.split('=')):
            x=x.strip(' .,'); last=j==cl.count('=')
            if re.search('[^\\W\\d_]',x,re.U):          # words around the sum: keep only a clean end next to '='
                y=re.search(r'(?:^|[^\W\d_][ :]+)([\d(√−][^A-Za-z\u0900-\u097f]*)$',x) if j==0 else None
                if not y or re.search(r'(?:of|का|की|के|by|to|and|or|और|से|than|over|the|gives|left|बाक़ी) *$',x[:y.start(1)]): vs.append(None); continue
                x=y[1]
            try: vs.append((ev(x)/(100 if x.endswith('%') else 1),x))
            except Exception: vs.append(None)
        for m,n in zip(vs,vs[1:]):
            if not m or not n: continue
            eq+=1
            if same(m[0],n[0]) or (n[1].endswith('%') and same(m[0],n[0]*100)): continue
            q=re.fullmatch(r'(\d+) ÷ (\d+)',m[1])                 # division with a leftover, printed as '7 ÷ 4 = 1, left 3'
            if q and n[0]==int(q[1])//int(q[2]) and re.search('left|remainder|बाक़ी|बच[ाे]',t): continue
            odd.append((tag,m[1],n[1]))
odd=[]
for c,d in sets.items():
    for e in [d['example']]+d.get('examples',[]): eqs(f'{c} example',e['en']); eqs(f'{c} उदाहरण',e['hi'])
for i,q in Q.items():
    for l in('en','hi'):
        for s in q['solution'][l]: eqs(i,s)
if __name__=='__main__':
    for x in odd: fail('EQUALITY',*x)
    if '-v' in sys.argv:
        for x in diff: print('numbers differ en/hi:',*x)
    print(len(Q),'questions;',len(C)-3,'answers recomputed;',sum(v[1] is not None for v in C.values()),'slips recomputed;',auto,'printed sums evaluated again;',eq,'printed equalities checked')
    print('Proofs 9-23, 9-24: only the order and the digit facts are checked. 9-25: only its algebra.')
    for b in bad: print('FAIL',b)
    sys.exit(bool(bad))
