import cw
B=cw.Doc('raw/config_en.cw'); P=cw.Doc('raw/patch_en.cw'); RB=B.raw(0); RP=P.raw(0)
def table(n):
    n='data.config.'+n; out={}
    for r in(RB,RP):
        if n in r: out.update(r[n]())
    return out
def src(n): n='data.config.'+n; return ('base ' if n in RB else '')+('patch' if n in RP else '')
