# Stromy, tráva, kameny a nálezy ze sady přírody; daleké stromy zjednodušené.
from veci import *
LM=['m_pine','m_birch','m_round','m_oval','m_small','leaves']
def koruna(g,c,f): 
    a,b=g.rozmer(); q=np.isin(g.L,[LAY.index(x) for x in LM])
    if not q.any(): return g
    g.C[q]=hexc(c); h=np.clip((g.P[q,1:2]-a[1])/(b[1]-a[1]),0,1); d=np.linalg.norm(g.P[q][:,[0,2]],axis=1,keepdims=True); d/=d.max()+1e-6; g.C[q]*=(.50+.42*h+.22*d); g.F[q]=f
    s_=(g.P[q].min(0)+g.P[q].max(0))/2; s_[1]-=.6; o=g.P[q]-s_; o/=np.linalg.norm(o,axis=1,keepdims=True)+1e-6; N_=g.N[q]*(.35 if f!=6 else .8)+o*.85; g.N[q]=N_/(np.linalg.norm(N_,axis=1,keepdims=True)+1e-6); return g
def listy(g,cil,s=1):
    """Ubere listy po celých plátcích a zbylé o kousek zvětší; kmen se zjednoduší."""
    q=np.isin(g.L[g.I[:,0]],[LAY.index(x) for x in LM]); kmen_=g.kopie(); kmen_.I=g.I[~q]; li=g.kopie(); li.I=g.I[q]
    if q.any():
        li=li.uklid(); J=stebla(li); n_=J.max()+1; poc=np.bincount(J); r=nah(s); vz=set(); c=0
        for j in r.permutation(n_):
            if c>=cil: break
            vz.add(j); c+=poc[j]
        k=np.isin(J,list(vz)); zv=min(2.1,math.sqrt(len(J)/max(1,k.sum()))); li.I=li.I[k]; J=J[k]
        P_=li.P[li.I]; st=np.zeros((n_,3)); 
        for a in range(3): st[:,a]=np.bincount(J,P_[:,:,a].mean(1),n_)/np.maximum(np.bincount(J,minlength=n_),1)
        X=G(*(getattr(li,k_)[li.I.reshape(-1)] for k_ in 'PNULCF'),np.arange(len(li.I)*3,dtype=np.int32).reshape(-1,3)); c0=np.repeat(st[J],3,0); X.P=(c0+(X.P-c0)*(1+(zv-1)*.8)).astype(np.float32); li=svar(X)
    return kmen_.uklid() if len(kmen_.I) else None,li if q.any() else None
def strom(jm,vys,c,f,kl,kk,s=1,m=1):
    g=nasad(n(jm),vys=vys); K_,L_=listy(g,kl,s); o=[]
    if 'Pine' in jm: L_=listy(g,1e9,s)[1]; L_=zjednodus(L_,min(1,(kl*.8 if kl>500 else 330)/len(L_.I)))
    if K_ is not None: o.append(zjednodus(K_,min(1,kk/len(K_.I))))
    if L_ is not None: o.append(L_)
    return svar(koruna(spoj(o),c,f))
# druh: 0 bříza, 1 smrk, 2 listnáč, 3 keř, 4 borovice, 5 suchý, 6 vysoký
DR={0:(['Birch_1','Birch_3','Birch_4'],6.6,'#8f9a58',1),1:(['CommonTree_1','CommonTree_3','CommonTree_5'],5.5,'#6f8248',1),2:(['TwistedTree_1','TwistedTree_3','TwistedTree_4'],5.6,'#7f8c5a',1),3:(['Bush_Common','Bush_Long_1','Bush_Common'],1.35,'#6b7a48',1),4:(['Pine_1','Pine_2','Pine_4'],9.6,'#51654f',6),5:(['TallThick_1','TallThick_3','TallThick_4'],7.6,'#7c8a4e',1),6:(['DeadTree_1','DeadTree_3','DeadTree_5'],5.4,'#777777',0)}
def obrys(k): g=nasad(n(k)); return len(g.I)
def trs_(cil=14,vys=.46,sir=.62):
    """Trs trávy: stébla ze sady přírody, každé zjednodušené na tři trojúhelníky."""
    X=[];C=[];N_=[]; r=nah(5)
    for k in ('Grass_Wispy_Short','Grass_Common_Short'):
        g=nasad(n(k),vys=vys if 'Wispy' in k else vys*.8); J=stebla(g); L_=[g.P[np.unique(g.I[J==j])] for j in range(J.max()+1)]; print(k,len(L_)); L_=[q for q in L_ if np.ptp(q[:,1])>.14]
        for i in r.permutation(len(L_))[:cil//2]:
            q=L_[i]; o=q[q[:,1].argsort()]; h=np.ptp(q[:,1]); b=o[0]; tip=o[-1]; mid=q[np.abs(q[:,1]-o[0,1]-h*.5).argsort()[:2]].mean(0); s_=np.cross(tip-b+[0,.3,0],[math.cos(i*2.4),0,math.sin(i*2.4)]); s_/=np.linalg.norm(s_)+1e-9; w1=.020 if 'Wispy' in k else .026
            p=[b-s_*w1*.8,b+s_*w1*.8,mid-s_*w1,mid+s_*w1,tip]
            for a in ((0,1,2),(1,3,2),(2,3,4)):
                for v_ in a: X.append(p[v_]); C.append([.60 if v_<2 else .92 if v_<4 else 1.2]*3)
    X=np.array(X,np.float32); f=sir/np.ptp(X[:,[0,2]],axis=0).max(); X[:,[0,2]]=(X[:,[0,2]]-X[:,[0,2]].mean(0))*f if f>1 else X[:,[0,2]]; c=len(X); N_=np.cross(X[1::3]-X[0::3],X[2::3]-X[0::3]); N_/=np.linalg.norm(N_,axis=1,keepdims=True)+1e-9; N_=np.repeat(N_,3,0)*.25+np.array([0,.95,0]); N_/=np.linalg.norm(N_,axis=1,keepdims=True)
    return G(X,N_.astype(np.float32),np.zeros((c,2),np.float32),np.full(c,-1,np.int16),np.array(C,np.float32),np.full(c,7,np.uint8),np.arange(c,dtype=np.int32).reshape(-1,3))
if __name__=='__main__':
    import pickle,time; i0,m_=(int(q) for q in sys.argv[1].split('/')); S_={}; U_=[]
    for d,(J,vy,c,f) in DR.items():
        for i,j in enumerate(J):
         U_.append((f'strom{d}_{i}',lambda j=j,vy=vy,c=c,f=f,i=i:strom(j,vy*(.94+.08*i),c,f,1100 if d!=3 else 500,420,i)))
         if i<1: U_.append((f'dal{d}_{i}',lambda j=j,vy=vy,c=c,f=f,i=i,d=d:strom(j,vy*(.94+.08*i),c,f,190 if d!=3 else 90,90 if d!=5 else 110,i)))
    for i in range(3): U_.append((f'kapradi_{i}',lambda i=i:P('Fern_1',ry=i*50,sir=1.1+.15*i,cil=60).natri('#6b7c42',['leaves']).priz(1)))
    TR=['Grass_Common_Short','Grass_Wispy_Short','Grass_Wide_Short']
    U_+=[('trava_0',trs_),
     ('kvet_0',lambda:P('Flower_3_Group',vys=.42,cil=130).priz(1,['leaves','flowers'])),('lupina_0',lambda:P('Flower_4_Group',vys=.68,cil=150).priz(1,['leaves','flowers'])),
     ('rakos_0',lambda:Tn('world/reeds',vys=1.6,cil=150)),('naplav_0',lambda:Tn('props/dead_log',sir=1.8,cil=120).na('dead',.5,c='#c9c2b4')),
     ('kam0_0',lambda:P('Rock_Medium_1',0,0,-.12,sir=1.0,cil=120).natri('#ffffff')),('kam1_0',lambda:P('Rock_Medium_3',0,0,-.12,sir=1.0,cil=120).natri('#ffffff')),('kam2_0',lambda:P('Rock_Big_1',0,0,-.2,sir=2.1,cil=300).natri('#ffffff')),
     ('parez_0',lambda:spoj([kmen([0,-.1,0],[0,.42,0],.46),*[tram([.12*math.cos(a),.16,.12*math.sin(a)],[.42*math.cos(a),-.05,.42*math.sin(a)],.13).na('bark',.6) for a in (.4,2.3,4.4)]])),
     ('nz_klacky_0',lambda:Tn('props/branches',0,0,-.02,sir=1.4,cil=260)),('nz_kameny_0',lambda:spoj([P('Rock_Medium_%d'%(1+i%4),.24*math.cos(i*2.1)*(i>0),.24*math.sin(i*2.1)*(i>0),.0+(.12 if i==0 else -.03),sir=.34,cil=60) for i in range(6)])),
     ('nz_ker_0',lambda:spoj([koruna(nasad(svar(spoj([q for q in listy(n('Bush_Common'),420,2) if q is not None])),sir=1.15),'#5f7040',1)]+[kopec(.035,.06,'plaster','#a03c40',1,2,5).t(.46*math.cos(i*2.4)*(1-.2*(i%3)),.22+.07*(i%5),.46*math.sin(i*2.4)*(1-.2*(i%3))) for i in range(12)])),
     ('nz_byliny_0',lambda:P('Flower_1_Group',vys=.55,cil=260).priz(1,['leaves','flowers'])),('nz_houby_0',lambda:P('Mushroom_Common',vys=.32,cil=260)),
     ('nz_hlina_0',lambda:spoj([kopec(.65,.22,'plaster','#a5745a',1,4,12,2.4),P('Rock_Medium_3',.3,.2,-.05,sir=.4,cil=60).natri('#b58468')])),
     ('nz_skala_0',lambda:spoj([P('Rock_Medium_1',0,0,-.25,sir=1.6,cil=342),P('Rock_Medium_4',.55,.35,-.15,sir=.7,cil=100)])),('nz_ruda_0',lambda:zila_('#b9714a',3,((0,0,1.2,1),(.45,.4,.55,1)))),
     ('nz_krystal_0',lambda:spoj([krys('#5fb8c4',4,1.15,5,.4).priz(4),P('Rock_Medium_3',0,0,-.25,sir=1.1,cil=140)]))]
    U_+=[(k+'_0',NAS[k]) for k in NAS]
    for k,f in U_[i0::m_]:
        t=time.time()
        try: g=svar(f())
        except Exception as e:
            import traceback; traceback.print_exc(limit=-3); continue
        if '-r' not in sys.argv and k[:5]!='trava' and k[:2]!='n_': g=kouty(g) if len(g.I)<1200 and k[:5] not in('strom',) and k[:3]!='dal' else g
        S_[k]=g; print(k,len(g.I),[round(float(x),1) for q in g.rozmer() for x in q],round(time.time()-t,1),flush=True)
    pickle.dump((S_,OBR,ATL),open(f'out/priroda{i0}.pkl','wb'))
