from kit import *
def zjemni(g,k):
    """Rozdělí trojúhelníky, aby se látka mohla hladce ohnout."""
    for _ in range(k):
        P,U=g.P,g.U; I=g.I; e={}; nP=[P]; nU=[U]; nN=[g.N]; c=len(P); out=[]; add=[]
        def m(a,b):
            nonlocal c
            q=(min(a,b),max(a,b))
            if q not in e: e[q]=c; add.append(q); c+=1
            return e[q]
        for a,b,d in I.tolist(): x,y,z=m(a,b),m(b,d),m(d,a); out+=[[a,x,z],[x,b,y],[z,y,d],[x,y,z]]
        A=np.array(add); h=lambda q:np.concatenate([q,((q[A[:,0]]+q[A[:,1]])/2).astype(q.dtype)]); g=G(h(P),h(g.N),h(U),np.r_[g.L,g.L[A[:,0]]],h(g.C),np.r_[g.F,g.F[A[:,0]]],np.array(out,np.int32))
    return g
