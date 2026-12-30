# Spojí části spočítané souběžně: sjednotí obrázky v atlasu a zapíše soubory hry.
from kit import *; from vystup import uloz; import pickle,glob,hashlib
A1=LAY.index('atlas1'); H=[]; D=[]; P={}
CIL=os.path.dirname(os.path.abspath(__file__))+'/../../modely/'
for f in sorted(glob.glob('out/*[0-9].pkl')):
    S,O,_=pickle.load(open(f,'rb')); sad='domy' if 'domy' in f else 'veci' if 'veci' in f else 'priroda'; pre={}
    for i,b in enumerate(O): pre[i]=hashlib.md5(b).digest()
    for k,g in S.items():
        q=g.L>=A1
        if q.any():
            b=np.floor(np.clip(g.U[q],0,.9999)*4).astype(int); st=(g.L[q]-A1)*16+b[:,1]*4+b[:,0]; nv=st.copy()
            for c in np.unique(st):
                h=pre.get(int(c)); 
                if h is None: continue
                if h not in H: H.append(h); D.append(O[c])
                nv[st==c]=H.index(h)
            u=g.U[q]-b/4; g.U[q]=(u+np.stack([nv%4,nv//4%4],1)/4).astype(np.float32); g.L[q]=(A1+nv//16).astype(np.int16)
        P.setdefault(sad,{})[k]=g
print('atlas',len(D)); assert len(D)<=16*sum(l.startswith('atlas') for l in LAY)
a=np.empty(len(D),dtype=object); a[:]=D; np.save('out/atlas.npy',a,allow_pickle=True)
for k,S in P.items(): print(k,len(S),sum(len(g.I) for g in S.values()),uloz(S,CIL+k+'.bin'))
