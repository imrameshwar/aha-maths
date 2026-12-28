"""Build practice.md (for reading and review) from the JSON files, which are the source of truth."""
import json,os
P=os.path.dirname(os.path.abspath(__file__))
K={'sum':'Sums / सवाल','mixed':'Mixed / मिले-जुले','word':'Word problems / इबारती सवाल','error':'Find the error / ग़लती ढूँढिए','challenge':'Challenge / चुनौती'}
def block(e): 
    o=[]
    for l in('en','hi'): o+=['']+['> '+x+'  ' if x else '>' for x in e[l].split('\n')]
    return o+['']
o=['# Practice Room / अभ्यास कक्ष','','Built from the JSON files by `build.py`. Edit the JSON, not this page.','']
for f in['ch%d'%i for i in range(1,10)]+['extra']:
    d=json.load(open(f'{P}/{f}.json')); n='Extra' if f=='extra' else f[2:]
    o+=[f"## {n}. {d['title']['en']} / {d['title']['hi']}"]+block(d['example'])
    ex={}; last=None
    for e in d.get('examples',[]): ex.setdefault(e['before'],[]).append(e)
    for q in d['questions']:
        if q['kind']!=last: last=q['kind']; o+=['### '+K[last],'']
        for e in ex.get(q['id'],[]): o+=block(e)
        e,h=(q['q'][l].replace('\n','  \n') for l in('en','hi'))
        o+=[f"**{q['id']}** {e}"+('' if e==h else '  \n'+h),'']
        a=q['answer']+(' '+q['unit'] if q['unit'] else ''); acc=[x for x in q['accept'] if x!=q['answer']]
        o+=[f"- Answer / उत्तर: **{a}**"+(' (also '+' · '.join(acc)+')' if acc else ''),'- '+' '.join(q['solution']['en']),'- '+' '.join(q['solution']['hi'])]
        m=q.get('mistake')
        if m: o+=[f"- If the answer is {m['answer']}: {m['en']}",f"- उत्तर {m['answer']} आया हो, तो: {m['hi']}"]
        o+=['']
open(f'{P}/practice.md','w').write('\n'.join(o)+'\n'); print('practice.md',len(o),'lines')
