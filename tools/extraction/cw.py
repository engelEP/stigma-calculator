"""Reader for the game's compact datasheet tables.
type byte: bits 0-3 value type, bits 4-5 value size (4-n bytes), bits 6-7 key size (4-n bytes)."""
import struct
class Doc:
    def __init__(s,path):
        s.d=open(path,'rb').read(); s.str,s.n=struct.unpack_from('<II',s.d,0); s.base=8+4*s.n
    def string(s,o):
        o+=s.str; return s.d[o:s.d.index(b'\0',o)].decode('utf8','replace')
    def conv(s,t,b):
        if t==1: return int.from_bytes(b,'little',signed=len(b)==4)
        if t==2: return round(struct.unpack('<f',b)[0],6) if len(b)==4 else ('f',b.hex())
        v=int.from_bytes(b,'little')
        if t==0: return None
        if t==3: return bool(v)
        if t==4: return Ref(s,v)
        if t==5: return s.string(v)
        return ('?%d'%t,b.hex())
    def raw(s,i):
        o=s.base+struct.unpack_from('<I',s.d,8+4*i)[0]; a,k=struct.unpack_from('<II',s.d,o); ty=s.d[o+8:o+8+a+k]; p=o+8+((a+k+3)&~3); out={}
        for j in range(a):
            z=4-(ty[j]>>4&3); out[j+1]=s.conv(ty[j]&7,s.d[p:p+z]); p+=z
        for j in range(a,a+k):
            t=ty[j]; zk=4-(t>>6); z=4-(t>>4&3); kb=s.d[p:p+zk]; p+=zk
            key=int.from_bytes(kb,'little',signed=len(kb)==4) if t&8 else s.string(int.from_bytes(kb,'little'))
            out[key]=s.conv(t&7,s.d[p:p+z]); p+=z
        return out
class Ref:
    def __init__(s,d,i): s.d=d;s.i=i
    def __call__(s): return s.d.raw(s.i)
    def __repr__(s): return '<T%d>'%s.i
def full(v,depth=9):
    if isinstance(v,Ref):
        if depth==0: return repr(v)
        return {k:full(x,depth-1) for k,x in v().items()}
    if isinstance(v,dict): return {k:full(x,depth) for k,x in v.items()}
    return v
