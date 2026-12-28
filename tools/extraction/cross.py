import json
D=json.load(open('stig.json'))['items']
for o in D: o['levels']={int(k):v for k,v in o['levels'].items()}
by={(o['career'],o['slot']):o for o in D}
def dmg(L):
    if L.get('show_skill_coe',0): return L['show_skill_coe'],L['show_skill_extra']
    if L['skill_coe']: return L['skill_coe'],L['skill_extra']
    return None
def dmgx(o,l):
    L=o['levels'][l]; r=dmg(L)
    return r if r else ((L['skill_coe1'],L['skill_extra1']) if L.get('skill_coe1') and 'skill_coe1' in o['show'] else None)
def heal(o,l): L=o['levels'][l]; return (L['recover_xishu'],L['recover_guding']) if L.get('recover_xishu') else None
ATK=[5000,20000,50000,100000,200000,500000]
def first(new,f): return next((l for l in sorted(new['levels']) if f(l)),None)
def cross(p,n,fn,pl,per=False):
    r=[]
    for a in ATK:
        c,e=fn(p,pl); t=c*a+e; d=1
        if per: t/=p['levels'][pl]['cost_energy']
        def ok(l):
            x=fn(n,l)
            if not x: return False
            v=x[0]*a+x[1]
            if per: v/=n['levels'][l]['cost_energy']
            return v>t*(1+1e-9)
        r.append(first(n,ok))
    return r
def show(r): return str(r[0]) if len(set(r))==1 else '/'.join(str(x) for x in r)
if __name__=='__main__':
    seen={}
    print('ATK grid',ATK)
    for c in dict.fromkeys(o['career'] for o in D):
        rows=[]
        for a,b in((1,2),(2,4),(4,5),(5,7),(7,8),(3,6)):
            p,n=by[c,a],by[c,b]; pm=max(p['levels'])
            line=f"{p['name']} -> {n['name']}"
            for lab,fn in(('DMG',dmgx),('HEAL',heal)):
                if fn(p,pm) and fn(n,1):
                    line+=f" | {lab} vs50 {show(cross(p,n,fn,pm))} vs45 {show(cross(p,n,fn,45))} samelv {show([first(n,lambda l:l in p['levels'] and fn(n,l)[0]*A+fn(n,l)[1]>fn(p,l)[0]*A+fn(p,l)[1]) for A in ATK])} perEnergy {show(cross(p,n,fn,pm,True))}"
            mp=p['levels'][pm].get('mon_jiashen',0); mn=[n['levels'][l].get('mon_jiashen',0) for l in sorted(n['levels'])]
            if mp or max(mn): line+=f" | MON {mp:.3g} lv{first(n,lambda l:n['levels'][l].get('mon_jiashen',0)>mp+1e-6)} (new {mn[0]:.3g}->{mn[-1]:.3g})"
            line+=f" | E {p['levels'][1]['cost_energy']}->{n['levels'][1]['cost_energy']}"
            rows.append(line)
        k='\n'.join(rows)
        if k in seen: seen[k].append(c)
        else: seen[k]=[c]
    for k,v in seen.items(): print('\n###',v); print(k)
