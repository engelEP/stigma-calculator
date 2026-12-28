from db import *; from cw import full
import json,re
def g2(t,k): return t.get(k,t.get(str(k)))
CAR={'5':'Paladin','6':'Pyromancer','7':'Priest','8':'Ninja','9':'Berserker','10':'Frostweaver','11':'Ranger','12':'Asura','14':'Spirit Master','16':'Kensei','17':'Twinstar'}
g=table('skill_group'); s=table('skill_cfg'); e=full(table('wake2_energy_skills')); names={k:v().get('name') for k,v in table('energy_skill_desc').items()}
out=[]
for c in CAR:
    for slot,i in e[c].items():
        r=g2(g,i)(); lm=full(r['level_map']); 
        idx=full(r['level_desc_index_list'],3); desc=full(r['level_desc_list'],2)
        sc=g2(s,i); nm=sc()['name'] if sc else None
        out.append(dict(career=CAR[c],slot=slot,id=i,name=nm,levels={int(q):{k:v for k,v in x.items() if isinstance(v,(int,float))} for q,x in lm.items()},index=idx,desc=desc,show=list((lm[1].get('show_attrs') or {}).values())))
json.dump(dict(labels=names,items=out),open('stig.json','w'),ensure_ascii=False)
print(len(out)); print(names)
for o in out: 
    m=max(o['levels']); L=o['levels'][m]; print(o['career'],o['slot'],o['name'],m,L['cost_energy'],round(L['skill_coe']*100,2),L['skill_extra'],round(L.get('skill_coe1',0)*100,2),round(L.get('show_skill_coe',0)*100,2),'mon',L.get('mon_jiashen'),[a for a in o['show']])
