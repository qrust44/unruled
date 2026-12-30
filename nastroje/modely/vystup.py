# Uloží sadu tvarů do jednoho souboru: hlavička JSON, pak pro každý tvar body, normály, textury, vrstvy, příznaky, barvy a trojúhelníky; vše zabalené gzipem.
from kit import *; import gzip
def uloz(sada,cesta):
    H={}; B=[]; o=0
    def dej(a):
        nonlocal o; b=a.tobytes(); b+=b'\0'*(-len(b)%4); B.append(b); r=o; o+=len(b); return r
    for k,g in sada.items():
        # pořadí podle prvního použití, aby šly trojúhelníky uložit jako malé rozdíly
        _,i=np.unique(g.I.reshape(-1),return_index=True); por=g.I.reshape(-1)[np.sort(i)]; inv=np.empty(len(g.P),np.int32); inv[por]=np.arange(len(por)); I=inv[g.I]; g=G(*(a[por] for a in (g.P,g.N,g.U,g.L,g.C,g.F)),I)
        a,b=g.rozmer(); s=max((b-a).max(),1e-4); s=max(s,65535*max(.0015,min(.004,s*.0009))); q=np.round((g.P-a)/s*65535).astype(np.uint16); Nn=np.clip(np.round(g.N*15)*8,-127,127).astype(np.int8); us=max(1,np.abs(g.U).max()); us=max(us,32767/1400); U=np.round(g.U/us*32767).astype(np.int16)
        assert len(g.P)<65536,k; n_=len(g.P); d=lambda x:np.diff(x,axis=0,prepend=np.zeros((1,)+x.shape[1:],x.dtype))
        H[k]={'n':n_,'t':len(g.I),'a':[round(float(x),4) for x in a],'s':float(s),'u':float(us),'o':dej(np.concatenate([d(q[:,i]) for i in range(3)]).astype(np.uint16)),'N':dej(np.concatenate([Nn[:,i] for i in range(3)])),'U':dej(np.concatenate([d(U[:,i]) for i in range(2)]).astype(np.int16)),'L':dej((g.L+1).astype(np.uint8)),'F':dej(g.F.astype(np.uint8)),'C':dej(np.concatenate([np.clip(np.round(g.C[:,i]*25)*8,0,255).astype(np.uint8) for i in range(3)])),'I':dej(d(I.reshape(-1).astype(np.int32)).astype(np.int16) if n_<32000 else I.reshape(-1).astype(np.uint16)),'r':int(n_<32000)}
    h=json.dumps(H,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); z=gzip.compress(struct.pack('<I',len(h))+h+b''.join(B),9,mtime=0); open(cesta,'wb').write(z); return len(z)
