import json,sys
PATCH_DATE='2026-12-25'  # update after each extraction
from cross import *
O=sys.argv[1]; labels=json.load(open('stig.json'))['labels']
exp=by['Pyromancer',1]['levels']; cum={}; t=0
for l in sorted(exp): cum[l]=t; t+=exp[l]['up_exp']
TIER={1:1,2:1,3:1,4:2,5:2,6:2,7:3,8:4}; KIND={3:'pvp',6:'pvp'}
SKIP={'level','up_exp','unlock_lv','cd','using_mp'}
items=[]
for o in D:
    lv={l:{k:v for k,v in x.items() if v and k not in SKIP} for l,x in sorted(o['levels'].items())}
    items.append(dict(id=o['id'],career=o['career'],slot=o['slot'],tier=TIER[o['slot']],kind=KIND.get(o['slot'],'pve'),name=o['name'],maxLevel=max(lv),levels=lv))
# Extra ultimate levels granted by the total level of the awakening skills of a tier.
from db import table
from cw import full
AWAKENING_TABLE={1:'wake2_skill_add',2:'wake3_skill_add',4:'wake5_skill_add'}
slots={i:s for s,i in full(table('wake2_energy_skills'))['6'].items()}
bonuses=[]
for tier,name in AWAKENING_TABLE.items():
    steps={}
    for row in full(table(name))['6'].values():
        for op in (row.get('skill_ops') or {}).values():
            slot,extra=slots[op['args'][1]],op['args'][2]; cur=steps.setdefault(slot,[])
            if not cur or cur[-1]['extraLevels']!=extra: cur.append(dict(totalLevel=row['sum'],extraLevels=extra))
    bonuses+=[dict(tier=tier,slot=slot,steps=x) for slot,x in sorted(steps.items())]
json.dump(dict(patchDate=PATCH_DATE,awakeningBonuses=bonuses,trainedLevelCap=45,source='Tales of Wind: Radiant Rebirth client files',labels=labels,expToReachLevel=cum,stigmas=items),open(O+'/stigmas-by-level.json','w'),ensure_ascii=False,indent=1)
def rng(r):
    if None in r: return 'never' if set(r)=={None} else '/'.join('never' if x is None else str(x) for x in r)
    a,b=min(r),max(r); return str(a) if a==b else f'{a}-{b}'
seen={}
for c in dict.fromkeys(o['career'] for o in D):
    rows=[]
    for a,b in((1,2),(2,4),(4,5),(5,7),(7,8),(3,6)):
        p,n=by[c,a],by[c,b]; pm=max(p['levels']); fn=dmgx if c!='Priest' and dmgx(p,pm) and dmgx(n,1) else heal if heal(p,pm) and heal(n,1) else None
        metric={dmgx:'Damage',heal:'Healing'}.get(fn,'-')
        d100=cross(p,n,fn,pm)[3] if fn else '-'; r=rng(cross(p,n,fn,pm)) if fn else '-'; pe=cross(p,n,fn,pm,True)[3] if fn else '-'
        mp=p['levels'][pm].get('mon_jiashen',0); any_m=mp or max(x.get('mon_jiashen',0) for x in n['levels'].values())
        m=first(n,lambda l:n['levels'][l].get('mon_jiashen',0)>mp+1e-6) if any_m else '-'
        f=lambda x:'never' if x is None else str(x)
        rows.append(f"| {p['name']} | {n['name']} | {metric} | {f(d100)} | {r} | {f(m)} | {f(pe)} |")
    seen.setdefault('\n'.join(rows),[]).append(c)
md="""# Stigma Ultimates: levels and crossover points

Extracted from the game files with the patch of 25 December 2026.

## Do all levels exist?

Yes. All 88 ultimates have data for every level, without gaps: 1-50, or 1-45 for tier 3.
Experience only goes up to level 45. Levels 46-50 come from the total level of the awakening skills of that tier:

| Tier | Base ultimate | Expert ultimate | PvP ultimate |
|---|---|---|---|
| 1 and 2 | +1 at 3, +3 at 10, +5 at 20 | +2 at 30, +5 at 40 | +2 at 50, +5 at 60 |
| 3 | no bonus, maximum 45 | | |
| 4 | +2 at 65, +5 at 70 | | |

Experience to reach a level is the same for all: """+', '.join(f'Lv.{l}: {cum[l]:,}' for l in(5,11,17,23,29,35,45))+""".

## When does each one surpass its predecessor?

First level of the new ultimate whose value is higher than the predecessor at its **maximum** level.

- *At 100k ATK*: damage or healing per cast with 100,000 Attack.
- *Range*: the same for 5,000 to 500,000 Attack (values in ATK order when some never surpass it).
- *Monster bonus*: level where "damage to monsters" is higher.
- *Per energy*: damage or healing divided by energy cost, at 100,000 Attack.

Not modelled: hits that miss, number of targets, buff uptime, crit, defense, and extra bonuses from awakening skills at Lv.7+.
Priest tier 1 healing is per orb, while tier 2 and later is the total, so that row is not a like-for-like comparison.
"""
for k,v in seen.items(): md+=f"\n### {', '.join(v)}\n\n| Predecessor | New | Metric | At 100k ATK | Range | Monster bonus | Per energy |\n|---|---|---|---|---|---|---|\n{k}\n"
open(O+'/crossover-levels.md','w').write(md); print(md)
