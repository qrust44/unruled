# Domy: skládají se z hotových dílů vesnické sady, příroda a rekvizity dodají zbytek.
from kit import *
def nah(s): return np.random.RandomState(int(s)%99991)
def ven(g): # vnitřní strana zdi není nikdy vidět
    P=g.P[g.I]; f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); f/=np.linalg.norm(f,axis=1,keepdims=True)+1e-9; h=g.kopie(); h.I=g.I[~((f[:,2]<-.6)&(P[:,:,2].mean(1)<-.05))]; return h.uklid()
def sklo(g,c='#33454a'): g=g.kopie(); q=g.L==-1; g.F[q]=2; g.C[q]=hexc(c); return g
def stena(k,x,z,ry,hs=1):
    """k: díl zdi; počátek uprostřed zdi, líc ven."""
    L=[ven(v(k))]
    if 'Door_Flat' in k: L+= [v('DoorFrame_Flat_WoodDark').t(0,0,.02)]
    if 'Door_Round' in k: L+=[v('DoorFrame_Round_Brick' if 'Uneven' in k else 'DoorFrame_Round_WoodDark').t(0,0,.02)]
    if 'Window_Wide_Flat' in k: L+=[ven(sklo(v('Window_Wide_Flat1')))]
    if 'Window_Wide_Round' in k: L+=[ven(sklo(v('Window_Wide_Round1')))]
    if 'Window_Thin_Round' in k: L+=[ven(sklo(v('Window_Thin_Round1')))]
    return spoj(L).t(x,0,z,ry=ry,m=[1,hs,1])
def dvere(x,z,k='Door_1_Flat',ry=0,hs=1,c=None):
    g=sklo(v(k)); 
    if c is not None: g=g.barva(c,'wood')
    return g.t(-.51,0,-.05).t(x,0,z,ry=ry,m=[1,hs,1])
def ctverec(w,l,predek,bok,zadek,hs=1,roh='Corner_Exterior_Wood',levy=None):
    """Obvodové zdi w × l (násobky dvou). predek/bok/zadek: seznamy dílů zleva při pohledu zvenku."""
    L=[]; a,b=w//2,l//2
    for i in range(a): L+=[stena(predek[i],-w/2+1+2*i,l/2,0,hs),stena(zadek[i%len(zadek)],w/2-1-2*i,-l/2,180,hs)]
    for i in range(b): L+=[stena(bok[i%len(bok)],w/2,l/2-1-2*i,90,hs),stena((levy or bok)[i%len(levy or bok)],-w/2,-l/2+1+2*i,-90,hs)]
    if roh:
        for sx in (-1,1):
            for sz in (-1,1): L.append(v(roh).t(sx*w/2,0,sz*l/2,ry={(1,1):0,(-1,1):-90,(-1,-1):180,(1,-1):90}[(sx,sz)],m=[1,hs,1]))
    return spoj(L)
def sum1(x,y,s=0): return (np.sin(x*1.7+s)*np.cos(y*1.3+s*2)+np.sin(x*3.9+y*2.7+s*3)*.5+np.sin(x*8.1-y*6.3+s)*.25)/1.75
def doska(w,l,r,tl=.34,vrstva='thatch',nu=9,nv=10,s=1,prohyb=.10,m=.42,c='#ffffff',vln=.05,oblouk=False):
    """Došková nebo drnová střecha: tlustá vrstva se zaobleným hřebenem a měkkou hranou. w × l je půdorys i s přesahem, r převýšení, hřeben podél z."""
    P=[];U=[];I=[]; nn=2*nu+1; zz=np.linspace(-l/2,l/2,nv+1)
    def pr(u): # u -1..1 napříč
        a=abs(u)
        if oblouk: return u*w/2,r*math.sqrt(1-a*a*.98)
        y=r*(1-a)-r*.13*math.exp(-(a/.13)**2)+prohyb*r*math.sin(a*math.pi)*.5; return u*w/2,y
    us=np.linspace(-1,1,nn); D=[pr(u) for u in us]; dl=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(np.array(D),axis=0).T))]); 
    def vrs(dy,sg):
        o=len(P)
        for j,z_ in enumerate(zz):
            for i,u in enumerate(us):
                x,y=D[i]; q=sum1(x*1.3+7,z_*1.1,s)*vln; sed=0 if oblouk else -.09*math.cos(z_/l*math.pi)*(1-abs(u)); kon=0 if oblouk else .10*(abs(z_)/(l/2))**6
                P.append([x*(1+ (dy>0)*.0)+ (dy*np.sign(u)*.45 if abs(u)>.05 else 0),y+dy*1.0+(q if dy>0 else q*.4)+sed+kon*(dy>0),z_]); U.append([z_*m,(dl[i] if u<0 else dl[-1]-dl[i])*m])
        for j in range(nv):
            for i in range(nn-1):
                a=o+j*nn+i; b=a+1; c_=a+nn; d=c_+1; I.extend([[a,c_,b],[b,c_,d]] if sg>0 else [[a,b,c_],[b,d,c_]])
        return o
    A=vrs(tl,1); B=vrs(0,-1); g=[]
    def pas(ix,iy,vn): # okraj mezi horní a spodní plochou
        o=len(P); 
        for k,(a,b) in enumerate(zip(ix,iy)): P.append(P[a]); U.append([k*.12*m*3,0]); P.append(P[b]); U.append([k*.12*m*3,tl*m*1.4])
        for k in range(len(ix)-1): a=o+2*k; I.extend([[a,a+1,a+2],[a+2,a+1,a+3]] if vn else [[a,a+2,a+1],[a+2,a+3,a+1]])
    pas([A+nv*nn+i for i in range(nn)],[B+nv*nn+i for i in range(nn)],True); pas([A+i for i in range(nn)],[B+i for i in range(nn)],False)
    pas([A+j*nn+nn-1 for j in range(nv+1)],[B+j*nn+nn-1 for j in range(nv+1)],False); pas([A+j*nn for j in range(nv+1)],[B+j*nn for j in range(nv+1)],True)
    P=np.array(P,np.float32); n_=len(P); g=G(P,np.zeros_like(P),np.array(U,np.float32),np.full(n_,LAY.index(vrstva),np.int16),np.tile(hexc(c),(n_,1)).astype(np.float32),np.zeros(n_,np.uint8),np.array(I,np.int32)); g=normaly(g)
    # svislá strana a spodek tmavší
    g.C*=np.where(g.N[:,1:2]<-.2,.45,np.where(np.abs(g.N[:,1:2])<.25,.72,1)); g.C*=(1+.16*sum1(P[:,0]*2,P[:,2]*2,s+4))[:,None]; return g
def tram(a,b,t=.2,c='#d8c8b8'):
    """Trám ze sady mezi dvěma body."""
    a,b=np.array(a,float),np.array(b,float); d=b-a; h=np.linalg.norm(d); y=d/h; x=np.cross([0,0,1] if abs(y[2])<.9 else [1,0,0],y); x/=np.linalg.norm(x); z=np.cross(x,y); M=np.eye(4); M[:3,0]=x*t/.22; M[:3,1]=y*h/3; M[:3,2]=z*t/.24; M[:3,3]=a; g=v('Corner_Exterior_Wood'); g.U[:,1]*=1; return g.m(M).barva(c)
def pozadi(w,l,h,dv=None,c='#3a2f28'):
    """Tmavá vnitřní stěna, aby mezi trámy neprosvítalo světlo."""
    L=[]; w-=.04; l-=.04
    for x0,z0,x1,z1 in ((-w/2,-l/2,w/2,-l/2),(-w/2,-l/2,-w/2,l/2),(w/2,-l/2,w/2,l/2))+(((-w/2,l/2,w/2,l/2),) if not dv else ((-w/2,l/2,dv[0]-dv[1]/2,l/2),(dv[0]+dv[1]/2,l/2,w/2,l/2))):
        P=np.array([[x0,0,z0],[x1,0,z1],[x1,h,z1],[x0,h,z0]],np.float32); n_=np.cross(P[1]-P[0],[0,1,0]); n_/=np.linalg.norm(n_)
        for q in (1,-1): L.append(G(P.copy(),np.tile(n_*q,(4,1)).astype(np.float32),np.zeros((4,2),np.float32),np.full(4,-1,np.int16),np.tile(hexc(c),(4,1)).astype(np.float32),np.full(4,3,np.uint8),np.array([[0,1,2],[0,2,3]] if q>0 else [[0,2,1],[0,3,2]],np.int32)))
    return spoj(L)
def srubz(w,l,h,t=.27,dv=None,s=1,c='#e8dccb'):
    """Roubené zdi: hraněné trámy ze sady, v rozích přeplátované. dv: (x, šířka, výška) dveří v čele."""
    r=nah(s); L=[]; n_=int(h/t)
    for i in range(n_):
        y=(i+.5)*t; k=lambda:np.array(hexc(c))*(.80+r.rand()*.3)
        for sz in (-1,1):
            e=.28+r.rand()*.07
            if sz>0 and dv and y<dv[2]: L+=[tram([-w/2-e,y,l/2],[dv[0]-dv[1]/2,y,l/2],t,k()),tram([dv[0]+dv[1]/2,y,l/2],[w/2+e,y,l/2],t,k())]
            else: L.append(tram([-w/2-e,y,sz*l/2],[w/2+e,y,sz*l/2],t*1.04,k()))
        for sx in (-1,1): e=.28+r.rand()*.07; L.append(tram([sx*w/2,y+t*.5,-l/2-e],[sx*w/2,y+t*.5,l/2+e],t,k()))
    return spoj(L+[pozadi(w,l,h,dv)])
def prkna(w,h,x=0,y=0,z=0,ry=0,c='#ffffff',stit=False,s=1):
    """Prkenná stěna z podlahových dílů; stit: horní hrana do trojúhelníku výšky h."""
    n_=max(1,round(w/2)); g=spoj([v('Floor_WoodLight').t(-w/2+w/n_*(i+.5),0,0,rx=0,m=[w/n_/2,1,1]) for i in range(n_)]); g=g.t(0,h/2,0,rx=90,m=[1,1,h/2])
    if stit:
        # svislé dělení, pak ohnutí horní hrany
        k=14; g=spoj([deska(-w/2+w/k*i,w/k,h*max(.03,1-abs((i+.5)/k*2-1)),i+s) for i in range(k)])
    return g.barva(c).t(x,y,z,ry=ry)
def deska(x,sirka,h,s=0,tl=.05,vr='wood'):
    r=nah(s*7+3); d=-.004; g=tram([x+sirka/2,0,0],[x+sirka/2,h+r.rand()*.05,0],1); a,b=g.rozmer(); g.P[:,0]=np.where(g.P[:,0]>x+sirka/2,x+sirka-d,x+d); g.P[:,2]=np.where(g.P[:,2]>0,tl/2+r.rand()*.02,-tl/2); g.C*=.82+r.rand()*.3; return g
def kamzed(b,h,s=1,vel=.5,c='#c9c6bd',mez=None):
    """Řada kamenů podél lomené čáry b (základ, zídka)."""
    r=nah(s); K=['Rock_Medium_1','Rock_Medium_2','Rock_Medium_3','Rock_Medium_4']; L=[]
    for (x0,z0),(x1,z1) in zip(b[:-1],b[1:]):
        d=math.hypot(x1-x0,z1-z0); n_=max(1,int(d/(vel*.8)))
        for i in range(n_+1):
            q=i/n_; x=x0+(x1-x0)*q; z=z0+(z1-z0)*q
            if mez and mez(x,z): continue
            L.append(skalka(K[r.randint(4)],.30 if vel>.64 else .15).t(x+(r.rand()-.5)*.12,-.06,z+(r.rand()-.5)*.12,ry=r.rand()*360,m=[vel*(.8+r.rand()*.5),h*(.9+r.rand()*.5),vel*(.8+r.rand()*.4)]).barva(np.array(hexc(c))*(.8+r.rand()*.35)))
    return spoj(L)
def skalka(k,p):
    if (k,p) not in _L: _L[(k,p)]=zjednodus(nasad(n(k),sir=1),p)
    return _L[(k,p)].kopie()
def trava(x,z,y=0,m=1,s=1,c='#7d8456',druh='Grass_Common_Short'):
    g=travka(druh); return g.natri(hexc(c)).priz(1).t(x,y,z,ry=s*77%360,m=m)
def trsy(f,pocet,s=1,c='#7b8250'):
    r=nah(s); L=[]
    for i in range(pocet): x,y,z=f(r.rand(),r.rand()); L.append(trava(x,z,y,.32+r.rand()*.28,int(r.rand()*99),np.array(hexc(c))*(.75+r.rand()*.45),['Grass_Wispy_Short','Grass_Common_Short'][i%2]))
    return spoj(L)
def komin(x,z,y0,y1,m=.62,k='Prop_Chimney2'):
    g=v(k); a,b=g.rozmer(); h=b[1]; g=g.kopie(); q=g.P[:,1]>1.2; g.P[:,1]=np.where(q,g.P[:,1]+(y1-y0)/m-h,g.P[:,1]); return g.t(x,y0,z,m=m)
def svit(x,y,z,m=.55,ry=0): # nástěnná lucerna
    g=w_('Lantern_Wall',520); a,b=g.rozmer(); g=g.t(0,-b[1],0); return g.t(x,y,z,ry=ry,m=m)
def bryndy(w,l,s):
    """Věci kolem domu: každý má něco jiného."""
    r=nah(s*13+5); M=[lambda:spoj([polena(w/2+.55,-l*.12,s)]),lambda:nasad(w_('Barrel'),-w/2-.55,0,l*.18,vys=.85),lambda:nasad(w_('Bench'),-w*.30,0,l/2+.62,m=.55),lambda:spoj([nasad(w_('Crate_Wooden'),w/2+.55,0,l*.30,ry=14,vys=.62),nasad(w_('Bag'),w/2+.62,0,l*.30+.72,ry=40,vys=.5)]),lambda:spoj([nasad(w_('Bucket_Wooden_1'),w*.40,0,l/2+.55,vys=.32,ry=30),nasad(w_('Vase_4'),w*.40+.42,0,l/2+.42,vys=.46)]),lambda:nasad(n('Bush_Common'),-w/2-.4,-.05,-l*.3,m=.55).natri('#5a6638',['m_oval','m_round','m_small','m_birch']).priz(1,['m_oval','m_round','m_small','m_birch']),lambda:trsy(lambda a,b:(w/2+.25+b*.3 if a>.5 else -w/2-.25-b*.3,0,(b-.5)*l),7,s)]
    return spoj([M[i]() for i in r.permutation(len(M))[:3]]+[trsy(lambda a,b:((a-.5)*w*1.15,0,-l/2-.2-b*.2) if a<.5 else ((1 if b>.5 else -1)*(w/2+.18),0,(a-.75)*3.2*l*.5),8,s+3)])
_L={}
def w_(k,cil=420):
    if k not in _L: g=w(k); _L[k]=svar(zjednodus(g,min(1,cil/len(g.I)))) if len(g.I)>cil*1.2 else g
    return _L[k].kopie()
def travka(k,cil=26):
    if k not in _L:
        g=nasad(n(k)); r=nah(4); J=stebla(g); p=r.permutation(J.max()+1); poc=np.bincount(J); vz=[];c=0
        for j in p:
            if c+poc[j]>cil and vz: break
            vz.append(j); c+=poc[j]
        g.I=g.I[np.isin(J,vz)]; _L[k]=g.uklid()
    return _L[k].kopie()
def stebla(g):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _,i=np.unique(np.round(g.P,4),axis=0,return_inverse=True); i=i.reshape(-1); I=i[g.I]; m=i.max()+1; e=np.concatenate([I[:,[0,1]],I[:,[1,2]]]); _,c=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(m,m)),directed=False); return c[I[:,0]]
def polena(x,z,s,rad=3,sl=4,d=.8):
    r=nah(s); L=[]; g0=polin()
    for a in range(rad):
        for b in range(sl-a): L.append(g0.t(x,.12+a*.20,z+(b-(sl-a-1)/2)*.235,ry=r.randint(2)*180,m=[d,1,1]).barva(np.ones(3)*(.8+r.rand()*.35)))
    return spoj(L)
_pol=None
def polin():
    """Krátký špalek: kmen ze sady přírody, konec z letokruhů."""
    global _pol
    if _pol is None:
        n_=9; P=[];U=[];I=[];Lr=[]; r=.118
        for i in range(n_+1):
            a=i/n_*2*math.pi
            for x in (-.5,.5): P.append([x,math.cos(a)*r,math.sin(a)*r]); U.append([i/n_*.8,x*.9]); Lr.append(LAY.index('bark'))
        for i in range(n_): a=2*i; I+=[[a,a+2,a+1],[a+1,a+2,a+3]]
        for x in (-.5,.5):
            o=len(P); P.append([x,0,0]); U.append([.62,.77]); Lr.append(LAY.index('wood'))
            for i in range(n_+1): a=i/n_*2*math.pi; P.append([x,math.cos(a)*r,math.sin(a)*r]); U.append([.62+math.cos(a)*.05,.77+math.sin(a)*.05]); Lr.append(LAY.index('wood'))
            for i in range(n_): I.append([o,o+2+i,o+1+i] if x<0 else [o,o+1+i,o+2+i])
        P=np.array(P,np.float32); c=len(P); g=normaly(G(P,np.zeros_like(P),np.array(U,np.float32),np.array(Lr,np.int16),np.ones((c,3),np.float32),np.zeros(c,np.uint8),np.array(I,np.int32))); f=np.cross(P[g.I[:,1]]-P[g.I[:,0]],P[g.I[:,2]]-P[g.I[:,0]]); _pol=g
    return _pol.kopie()
U_,P_='Wall_UnevenBrick_','Wall_Plaster_'
def kamen(s):
    """Kamenná chýše: zdi z lomového kamene, taška nebo došek, kamenný komín."""
    r=nah(s); l=[4,6,4][s%3]; hs=.84; H=3*hs; rv=s%3
    pr=[[U_+'Door_Flat',U_+'Window_Wide_Flat'],[U_+'Window_Wide_Round',U_+'Door_Round'],[U_+'Window_Thin_Round',U_+'Door_Flat']][rv]; dx=[-1,1,1][rv]; k=['Door_1_Flat','Door_4_Round','Door_8_Flat'][rv]
    L=[ctverec(4,l,pr,[U_+'Straight',U_+'Window_Thin_Round',U_+'Straight'][:l//2],[U_+'Straight'],hs,None)]
    L+=[v('Corner_Exterior_Brick').t(sx*2,0,sz*l/2,ry={(1,1):0,(-1,1):-90,(-1,-1):180,(1,-1):90}[(sx,sz)],m=[1,hs,1]) for sx in (-1,1) for sz in (-1,1)]
    L=[zjednodus(g,.35) if len(g.I)>2000 and i>0 else g for i,g in enumerate(L)]
    L.append(dvere(dx,l/2,k,hs=hs,c=['#8fb0b0','#c98a72','#a8b08a'][rv]))
    if rv==1:
        L+=[doska(5.7,l+1.3,3.5,.36,s=s,nv=12,c='#b8ab96').t(0,H-.62,0)]; 
        for sz in (1,-1): L+=[v('Roof_Front_Brick4').t(0,H,sz*(l/2),ry=0 if sz>0 else 180,m=[.98,.98,1])]
        L+=[tram([-.62,H+2.7,z_],[.62,H+3.45,z_],.13) for z_ in np.linspace(-l/2-.3,l/2+.3,5)]+[tram([.62,H+2.7,z_],[-.62,H+3.45,z_],.13) for z_ in np.linspace(-l/2-.3,l/2+.3,5)]
    else:
        L+=[v(f'Roof_RoundTiles_4x{l}').barva(['#7f929c','#ffffff','#a5705c'][rv],'tiles').t(0,H,0)]
        for sz in (1,-1): L+=[v('Roof_Front_Brick4').t(0,H,sz*l/2,ry=0 if sz>0 else 180)]
    L+=[komin(1.15,-l*.2,H*.4,H+4.1,.9)]
    if rv!=1: L.append(v('WindowShutters_Wide_Flat_Open' if rv==0 else 'WindowShutters_Thin_Round_Open').barva(['#7f9c9c','#b08a72','#8d9a74'][rv],'wood').t(1 if rv==0 else -1,0,l/2,m=[1,hs,1]))
    if rv==2: L+=[v('Prop_Vine5').natri('#55643a').priz(1).t(-.9,H+.1,l/2+.12)]
    if rv==0: L+=[v('Prop_Vine1').natri('#55643a').priz(1).t(2.12,H,-.4,ry=90)]
    g=spoj(L).t(m=.78); return spoj([g,svit(dx*.78+.75,2.0,l*.39+.05,.42,ry=90),nasad(v('Stairs_Exterior_Straight').bez(lambda c:c[:,1]<.55),0,0,0,m=1).t(dx*.78,-.02,l*.39+.36,m=[.5,.32,.34]),bryndy(3.4,l*.78,s)])
def srub(s):
    r=nah(s); w,l,H=3.5,[4.2,4.8,4.4][s%3],2.15; dx=[-.7,.75,0][s%3]; c=['#cfc0ac','#8a807a','#b89a80'][s%3]; vy=2.35
    L=[srubz(w,l,H,.27,(dx,1.0,1.95),s,c),kamzed([(-w/2,l/2),(w/2,l/2),(w/2,-l/2),(-w/2,-l/2),(-w/2,l/2)],.42,s,.52,mez=lambda x,z:z>l/2-.2 and abs(x-dx)<.6)]
    for sz in (-1,1): L.append(prkna(w+.25,vy,0,H-.05,sz*(l/2+.02),0 if sz>0 else 180,np.array(hexc(c))*1.05,True,s))
    L+=[v('DoorFrame_Flat_WoodDark').t(dx,0,l/2,m=[.86,.86,1]),dvere(dx,l/2+.06,['Door_4_Flat','Door_8_Flat','Door_1_Flat'][s%3],hs=.86).t(dx*.12,0,0,m=[.88,1,1])]
    ox=-dx if dx else 1.15
    L+=[ven(sklo(v('Window_Thin_Flat1'))).t(ox*1.05,-.12,l/2+.04,m=.80),ven(sklo(v('Window_Thin_Flat1'))).t(0,H-.95,l/2+.05,m=[.7,.62,1]),ven(sklo(v('Window_Thin_Flat1'))).t(w/2+.05,-.12,0,ry=90,m=.8),ven(sklo(v('Window_Thin_Flat1'))).t(-w/2-.05,-.12,.2,ry=-90,m=.8)]
    if s%3==2: L+=[doska(w+1.5,l+1.3,vy+.75,.30,'moss',s=s,nv=10,c='#e8ecc8').t(0,H-.42,0),trsy(lambda a,b:((a-.5)*(w+.8),H-.12+(vy+.75)*(1-abs(a-.5)*2*(w+.8)/(w+1.5))+.05,(b-.5)*l),16,s)]
    else:
        A=math.degrees(math.atan2(vy+.35,w/2+.55)); K=(vy+.35)/ (w/2+.55); n_=round((l+1.2)/1.0)
        for sx in (-1,1):
            for i in range(9):
                u0=i/9; Q=math.hypot(w/2+.55,vy+.35)
                for j in range(3):
                    z0=-(l+1.2)/2+(l+1.2)/3*(j+.5); g=v('Floor_WoodDark').t(0,0,0,m=[(Q/9)/2*1.5,1,(l+1.2)/6]).barva(np.ones(3)*(.85+r.rand()*.5)); L.append(g.t(sx*(w/2+.55)*(1-u0-.055),H-.42+(vy+.35)*(u0+.055)+.10+r.rand()*.02,z0,rz=-sx*(A-5)))
        L.append(tram([0,H-.30+vy+.42,-(l+1.2)/2],[0,H-.30+vy+.42,(l+1.2)/2],.24,c))
    for sz in (-1,1):
        z_=sz*(l/2+.52); e=.42
        for q in (-1,1): L.append(tram([q*(w/2+.62),H-.5,z_],[-q*e,H+vy+.55,z_],.17,'#b09a88'))
    if s%3!=1: L.append(komin(.75,-l*.22,H*.5,H+vy+.75,.62))
    return spoj(L+[bryndy(w+.3,l,s+3),svit(dx+.72,1.95,l/2+.1,.4,ry=90)])
def dlouhy(s):
    """Dlouhý dům: nízké kamenné zdi, veliká došková střecha, prkenné čelo s předsíní na delší straně."""
    r=nah(s); w,l,H=4.1,8.2,1.55; vy=2.9; b=[(-l/2,w/2),(l/2,w/2),(l/2,-w/2),(-l/2,-w/2),(-l/2,w/2)]; dx=-1.2
    L=[]
    for i in range(4): 
        x=-l/2+l/8*(2*i+1)
        L.append(stena(U_+'Straight',x,w/2-.05,0,.52).t(0,0,0) if i!=1 else None); L.append(stena(U_+'Straight',x,-w/2+.05,180,.52))
    for sx in (-1,1): L+=[stena(U_+'Straight',sx*(l/2-.1),-1.02,90*sx,.52),stena(U_+'Straight',sx*(l/2-.1),1.02,90*sx,.52)]
    L=[g for g in L if g is not None]; L.append(kamzed(b,.5,s,.6,mez=lambda x,z:z>1.5 and abs(x-dx)<1.1))
    st=doska(w+1.7,l+1.1,vy+.75,.42,s=s,nu=9,nv=16,c=['#bfb29c','#a89f90'][s%2]).t(0,0,0,ry=90); L.append(st.t(0,H-.68,0))
    for sx in (-1,1): L+=[prkna(w-.1,vy,sx*(l/2-.02),H-.02,0,90*sx,'#c9b8a6',True,s),ven(sklo(v('Window_Thin_Flat1'))).t(sx*(l/2+.04),H-.55,0,ry=90*sx,m=.72)]
    # předsíň
    pz=w/2+1.0; L+=[prkna(1.5,1.95,dx-.95,0,pz-.55,-90,'#b9a896'),prkna(1.5,1.95,dx+.95,0,pz-.55,90,'#b9a896'),v('DoorFrame_Flat_WoodDark').t(dx,0,pz+.12,m=[1,.87,1]),dvere(dx,pz+.14,'Door_8_Flat',hs=.87,c=['#c77f6a','#7e9f9f'][s%2]),deska(dx-.97,.24,2.0,1).t(0,0,pz+.12),deska(dx+.73,.24,2.0,2).t(0,0,pz+.12),prkna(2.0,1.15,dx,1.98,pz+.10,0,'#b9a896',True,s+1),doska(2.95,2.9,1.55,.26,s=s+2,nu=6,nv=5,c=['#bfb29c','#a89f90'][s%2]).t(dx,1.62,pz-.75)]
    for q in (-1,1): L.append(tram([dx+q*1.52,1.6,pz+.72],[dx-q*.34,3.62,pz+.72],.15,'#c0a890'))
    for x in (1.0,2.75): L.append(ven(sklo(v('Window_Wide_Flat1'))).t(x,-.12,w/2+.02,m=[.72,.66,.9]))
    for x in np.linspace(-l/2+.2,l/2-.2,8): 
        for q in (-1,1): L.append(tram([x,H+vy-.18,q*.62],[x,H+vy+.62,-q*.42],.12,'#b6a48e'))
    L.append(komin(1.4,-.2,H+1,H+vy+.95,.7)); L+=[nasad(w_('Barrel'),2.0,0,w/2+.62,vys=.9),nasad(w_('Bench'),3.3,0,w/2+.75,m=.6),polena(-l/2-.45,-.4,s,3,5,.8).t(0,0,0),trsy(lambda a,b_:((a-.5)*l,0,-w/2-.35-b_*.2),9,s),svit(dx+.98,2.05,pz+.16,.42,ry=90)]
    return spoj(L)
def jedenstit(x,w,l,z0,s,dv,c,H=1.5,vy=2.05):
    """Jeden štít drnového domu: prkenné čelo mezi kamennými patami, za ním drnový hřbet."""
    r=nah(s); L=[]; zf=z0+l/2
    L.append(doska(w+1.15,l,vy+.62,.40,'moss',s=s,nu=7,nv=9,c='#e6eac4',vln=.09).t(x,H-.62,z0-.12))
    for q in (-1,1): L.append(kamzed([(x+q*(w/2+.18),zf-.35),(x+q*(w/2+.26),z0-l/2+.2)],1.05,s+q,.72)); 
    hr=-(w/2)
    if dv is not None: 
        for a in np.arange(-w/2,w/2-.01,w/12):
            if abs(a+w/24-dv)<.52: L.append(deska(x+a,w/12,H-1.0+.02,int(a*9)+s,).t(0,1.0+.98*.0+ (1.86-1.0),zf) if H>1.9 else deska(x+a,w/12,.02,1).t(0,0,zf-1)); 
            else: L.append(deska(x+a,w/12,H+.06,int(a*9)+s).t(0,0,zf))
    else: L.append(prkna(w,H+.06,x,0,zf,0,'#ffffff')); 
    L.append(prkna(w,vy,x,H,zf-.01,0,'#ffffff',True,s)); g=spoj(L[-(13 if dv is not None else 2):]); L=L[:-(13 if dv is not None else 2)]; L.append(g.barva(c))
    zb=z0-l/2+.12; L+=[prkna(l-.3,H-.02,x+q*w/2,0,(zf+zb)/2,90*q,np.array(hexc(c))*.9) for q in (-1,1)]+[prkna(w,H+.06,x,0,zb,180,np.array(hexc(c))*.9),prkna(w,vy-.12,x,H,zb+.01,180,np.array(hexc(c))*.9,True,s)]
    for q in (-1,1): L.append(tram([x+q*(w/2+.42),H-.35,zf+.12],[x-q*.05,H+vy+.28,zf+.12],.20,'#d6c6b2'))
    if dv is not None: L+=[v('DoorFrame_Flat_WoodDark').t(x+dv,0,zf,m=[.84,.84,1]),dvere(x+dv,zf+.05,['Door_4_Flat','Door_1_Flat','Door_8_Flat'][s%3],hs=.84).t(-(x+dv)*.0,0,0)]
    return spoj(L)
def drn(s):
    H=1.95; w,l=3.3,4.4; c=['#c8b29c','#a9b6b0','#b98f7c'][s%3]; dx=[-.55,.5,0][s%3]
    L=[jedenstit(0,w,l,0,s,dx,c,H,1.95)]; ox=-np.sign(dx)*.95 if dx else 1.12
    L+=[ven(sklo(v('Window_Thin_Flat1'))).t(ox,-.08,l/2+.05,m=.72),ven(sklo(v('Window_Thin_Flat1'))).t(0,H-.45,l/2+.05,m=[.66,.5,1])]
    L+=[trsy(lambda a,b:((a-.5)*3.6,H-.24+2.55*(1-abs(a-.5)*2*3.6/4.45-.13*math.exp(-(abs(a-.5)*2*3.6/4.45/.13)**2)),(b-.5)*l*.9-.1),24,s),komin(.55*(1 if s%2 else -1),-.9,H,H+2.75,.62),bryndy(w+.9,l,s+8),svit(dx+.74,1.95,l/2+.06,.4,ry=90)]
    return spoj(L)
def drnove(s):
    H=1.95; w=2.7; L=[]; C=['#c8b29c','#a8b4b0','#b98c78']
    for i in range(3): 
        x=(i-1)*(w+.42); L.append(jedenstit(x,w,4.4-i%2*.5,-(i%2)*.25,s+i,0 if i==0 else None,C[(i+s)%3],H-.1*(i%2),1.7)); zf=(4.4-i%2*.5)/2-(i%2)*.25
        if i: L.append(ven(sklo(v('Window_Wide_Flat1'))).t(x,-.12,zf+.05,m=[.68,.7,1]))
        L.append(ven(sklo(v('Window_Thin_Flat1'))).t(x,H-.62,zf+.06,m=[.6,.45,1])); L.append(trsy(lambda a,b,x=x:(x+(a-.5)*2.6,H-.24+2.25*(1-abs(a-.5)*2*2.6/3.85-.13*math.exp(-(abs(a-.5)*2*2.6/3.85/.13)**2)),(b-.5)*3.8-.2),14,s+i))
    L+=[komin(w+.42,-.8,H,H+2.6,.6),nasad(w_('Barrel'),-1.62,0,2.75,vys=.8),nasad(w_('Bench'),2.9,0,2.72,m=.55),polena(4.95,.2,s,3,4,.7),svit(-w-.42+.72,1.95,2.27,.4,ry=90)]
    return spoj(L)
def lodni(s):
    """Půlka obrácené lodi na nízkých kamenných zdech, čelo z prken."""
    r=nah(s); w,l=3.7,4.9; c=['#c99a7e','#93aaa8','#c8b69e'][s%3]; zf=l/2-.1; L=[]
    g=lodka().t(rz=180).t(ry=90); a,b=g.rozmer(); g=g.t(0,-a[1],0).t(0,.62,-zf-.35+4.35,m=[4.25/(b[0]-a[0]),3.0/(b[1]-a[1]),8.7/(b[2]-a[2])]); g.P[:,1]=np.maximum(g.P[:,1],.55)
    g.P[:,2]-=0; g.I=g.I[g.P[g.I][:,:,2].min(1)<zf+.38]; g=g.uklid(); g.P[:,2]=np.minimum(g.P[:,2],zf+.38); L.append(g.barva(c))
    # prkna od země k boku lodi, aby trup nevisel ve vzduchu
    O=[]
    for u in np.linspace(math.pi*-.02,math.pi*1.02,25):
        dx_,dz_=math.cos(u),-math.sin(u); q=g.P-np.array([0,0,zf-.4]); po=q[:,0]*dx_+q[:,2]*dz_; ko=np.abs(q[:,0]*dz_-q[:,2]*dx_)<.3; R_=po[ko&(po>0)].max(); y_=np.median(q[ko&(po>R_*.93),1]); O.append((dx_*(R_*.93),zf-.4+dz_*(R_*.93),y_+.12))
    O=[(O[0][0],zf,O[0][2])]+O+[(O[-1][0],zf,O[-1][2])]
    for (x0,z0,h0),(x1,z1,h1) in zip(O[:-1],O[1:]):
        d_=math.hypot(x1-x0,z1-z0); n_=max(1,round(d_/.34))
        for i in range(n_): u=(i+.5)/n_; L.append(deska(-d_/n_/2-.01,d_/n_+.02,h0*(1-u)+h1*u,i+s+len(L)).t(x0+(x1-x0)*u,0,z0+(z1-z0)*u,ry=-math.degrees(math.atan2(z1-z0,x1-x0))).barva('#a8957f'))
    k=g.P[np.abs(g.P[:,2]-zf)<.5]; vyska=lambda x:max([p[1] for p in k if abs(p[0]-x)<.28] or [.6])-.14; sir=float(np.abs(k[:,0]).max())-.12
    m_=15
    for i in range(m_):
        x0=-sir+2*sir/m_*i; dv=abs(x0+sir/m_+.5)<.46; h=vyska(x0+sir/m_)
        if dv: 
            if h>1.95: L.append(deska(x0,2*sir/m_,h-1.86,i+s).t(0,1.86,zf).barva('#b9a48e'))
        else: L.append(deska(x0,2*sir/m_,h,i+s).t(0,0,zf).barva('#b9a48e'))
    b_=[[x,vyska(x)+.17,zf+.40] for x in np.linspace(-sir-.1,sir+.1,11)]; b_[0][1]=b_[-1][1]=.55
    L+=[tram(p,q,.17,'#c0ab95') for p,q in zip(b_[:-1],b_[1:])]
    L+=[kamzed([(sx*(w/2+.1),zf+.1),(sx*(w/2+.1),-l/2-.2)],.95,s+sx+2,.62) for sx in (-1,1)]+[kamzed([(-w/2,-l/2-.3),(-.8,-l/2-1.0),(.8,-l/2-1.0),(w/2,-l/2-.3)],.8,s,.6)]
    L+=[v('DoorFrame_Flat_WoodDark').t(-.5,0,zf+.04,m=[.84,.84,1]),dvere(-.5,zf+.1,'Door_8_Flat',hs=.84,c=['#9db3b0','#c98a72'][s%2]),ven(sklo(v('Window_Thin_Flat1'))).t(.78,-.02,zf+.06,m=.74),ven(sklo(v('Window_Thin_Round1'))).t(0,1.75,zf+.06,m=[.7,.42,1]) if False else None]
    L+=[nasad(w_('Rope_3'),1.55,0,l/2+.45,m=.7),nasad(w_('Barrel'),-w/2-.75,0,1.4,vys=.85),nasad(tw('props/ladder_wood'),w/2+.85,0,-.6,vys=1.8),svit(.18,1.95,zf+.08,.4,ry=90),trsy(lambda a,b:((1 if a>.5 else -1)*(w/2+.75),0,(b-.5)*l),9,s)]
    return spoj(L)
def lodka(pomer=.42):
    """Loďka narovnaná; proražený bok se vymění za zrcadlo toho dobrého. Kýl dole, délka podél x."""
    if 'lodka' not in _L:
        g=nasad(tw('world/stranded_skiff')).t(rx=9.4).t(rz=-3.5); a,b=g.rozmer(); g=g.t(0,-a[1],0)
        k=g.P[(g.P[:,1]>b[1]*.8)]; z0=float(np.median(k[:,2])); q=np.abs(g.P[:,0])>2.2; z0=float((g.P[q,2].min()+g.P[q,2].max())/2); g=g.t(0,0,-z0); h=g.bez(lambda c:c[:,2]>.012); h.P[:,2]=np.minimum(h.P[:,2],0.0); g=spoj([h,h.t(m=[1,1,-1])]); _L['lodka']=svar(zjednodus(g,pomer))
    return _L['lodka'].kopie()
def srovnej_lod():
    g=lodka().t(rz=180).t(ry=90); a,b=g.rozmer(); g=g.t(0,-a[1],0); q=g.t(0,1.22,-.05,m=[4.5/(b[0]-a[0]),2.15/(b[1]-a[1]),6.7/(b[2]-a[2])]); return q
KUZE=['#a8886a','#83705f','#bda283']
def stan(s):
    """Stan z kůží: celta přebarvená na kůže, tyče, kameny u okrajů."""
    if s==0:
        g=nasad(nacti(VZ+'/sceneweave/public/assets/models/tent.glb')).t(m=[1.72,1.75,2.15]); g.C[:]=(.35*g.C+.65*hexc('#a78c70')); L=[g]
        for sz in (-1,1):
            for q in (-1,1): L.append(tram([q*1.0,0,sz*1.55],[-q*.28,3.0,sz*1.25],.11,'#9d8570'))
        L.append(tram([0,2.50,-1.75],[0,2.50,1.75],.11,'#9d8570'))
    else:
        L=[]; n_=9; H=3.1; R=1.95 # kuželový stan: kůže mezi tyčemi
        P=[];U=[];I=[];C=[]; r=nah(5)
        for i in range(n_*3+1):
            a=(-.5+ .09 + (i/(n_*3))*(1-.18/1)*1)*2*math.pi+math.pi*1.5+math.pi; a=math.pi/2+.30+(i/(n_*3))*(2*math.pi-.60)
            for j in range(6):
                f=j/5; k=1-.045*(i%3!=0)*(1-f); P.append([math.cos(a)*(R*(1-f)*k+.13),f*(H-.38)+.04+(.05*math.sin(i*2.1) if j==0 else 0),math.sin(a)*(R*(1-f)*k+.13)]); U.append([i/9,f*2]); C.append(hexc(KUZE[(i//3*7+j//2*2)%3])*(.85+r.rand()*.16))
        for i in range(n_*3):
            for j in range(5): q=i*6+j; I+=[[q,q+1,q+6],[q+6,q+1,q+7]]
        P=np.array(P,np.float32); c=len(P); g=normaly(G(P,np.zeros_like(P),np.array(U,np.float32),np.full(c,LAY.index('plaster'),np.int16),np.array(C,np.float32),np.zeros(c,np.uint8),np.array(I,np.int32)));
        if (g.N[:,[0,2]]*P[:,[0,2]]).sum()<0: g.I=g.I[:,::-1].copy(); g.N=-g.N
        h=g.kopie(); h.I=h.I[:,::-1].copy(); h.N=-h.N; h.P*=.985; h.C*=.5; L=[g,h]
        for i in range(n_): a=math.pi/2+.30+(i/(n_-1))*(2*math.pi-.60); L.append(tram([math.cos(a)*(R+.05),0,math.sin(a)*(R+.05)],[-math.cos(a)*.34,H+.42,-math.sin(a)*.34],.085,'#a58c76'))
    ob=[(1.95*math.cos(a),(2.05 if s==0 else 1.98)*math.sin(a)) for a in np.linspace(math.pi/2+.45,math.pi*2.5-.45,12)]
    if s==1: L.append(kamzed(ob,.24,s,.62))
    L+=[nasad(w_('Bag'),1.55,0,2.0,vys=.5),nasad(w_('Bucket_Wooden_1'),-1.45,0,2.15,vys=.32),polena(-2.35,-.3,s,2,3,.65),trsy(lambda a,b:(2.15*math.cos(a*6.28),0,2.15*math.sin(a*6.28)) if abs(a-.25)>.1 else (2.3,0,-.6),9,s)]
    if s==1: L.append(nasad(tw('world/fire_pit') if os.path.exists(TW+'world/fire_pit.glb') else w_('Bag'),1.9,0,2.6,sir=.01))
    return spoj(L)
def vagon(s):
    """Starý dřevěný vagon: prkenné stěny, okna a dveře ze sady, plechová střecha, kola z vozu."""
    L=[]; w,l=6.0,2.5; y0=.95; H=2.15; c='#b46f5c'
    for i in range(3):
        x=-2+2*i
        for q in (1,-1): L.append(prkna(2,H,x,y0,q*l/2,0 if q>0 else 180,c))
    for q in (-1,1): L+=[prkna(l,H,q*3,y0,0,90*q,c)]
    for x in (-3,-1,1,3):
        for q in (-1,1): L.append(tram([x,y0,q*(l/2+.03)],[x,y0+H,q*(l/2+.03)],.15,'#8f7a6c'))
    for q in (-1,1):
        for y in (y0,y0+H*.42,y0+H): L.append(tram([-3.08,y,q*(l/2+.05)],[3.08,y,q*(l/2+.05)],.14,'#8f7a6c'))
        for y in (y0,y0+H): L.append(tram([q*3.05,y,-l/2],[q*3.05,y,l/2],.14,'#8f7a6c'))
    for x in (-2,1.95): 
        for q in (1,-1): L.append(ven(sklo(v('Window_Wide_Flat1'))).t(x,y0+.02,q*l/2,ry=0 if q>0 else 180,m=[.86,.72,.8]))
    L+=[v('DoorFrame_Flat_WoodDark').t(0,y0,l/2,m=[.9,.86,.8]),dvere(0,l/2+.05,'Door_1_Flat',hs=.86,c='#8fb0b8').t(0,y0,0),ven(sklo(v('Window_Wide_Flat1'))).t(0,y0+.02,-l/2,ry=180,m=[.86,.72,.8])]
    st=doska(l+.5,l and 6.7,.62,.10,'metal',nu=8,nv=10,s=s,oblouk=True,m=.35,c='#8b8f90',vln=.01).t(0,y0+H-.03,0,ry=90); L.append(st)
    wh=v('Prop_Wagon'); a=wh.P[wh.I].mean(1); kolo=wh.bez(lambda c_:~((c_[:,0]>.72)&(c_[:,1]<1.02)&(np.abs(c_[:,2]+.02)<.62)))
    kolo=nasad(kolo); L+=[kolo.t(x,.12,q*1.02,ry=90*q,m=.92).barva('#8f8f92') for x in (-2.25,-1.35,1.35,2.25) for q in (-1,1)]
    for q in (-1,1): L+=[tram([-3.6,.10,q*.95],[3.6,.10,q*.95],.13,'#80797a'),tram([-3.0,y0-.12,q*.8],[3.0,y0-.12,q*.8],.24,'#7a6a60')]
    for x in np.arange(-3.4,3.5,.68): L.append(tram([x,.0,-1.35],[x,.0,1.35],.18,'#8f7f72'))
    L+=[nasad(tw('world/stairs') if False else v('Stairs_Exterior_Straight'),0,0,0,m=1).t(0,0,l/2+.62,m=[.55,.78,.52]),komin(-1,0,y0+H,y0+H+1.25,.42).natri('#70716f').na('metal',.5),nasad(w_('Crate_Wooden'),2.4,0,l/2+.7,vys=.7,ry=12),nasad(w_('Barrel'),-2.6,0,l/2+.62,vys=.85),svit(.72,y0+1.95,l/2+.08,.4,ry=90)]
    return spoj(L)
def kopule(s):
    g=nasad(nacti(VZ+'/tilak/quaternius/ultimate-space-kit/Environment/GLTF/GeodesicDome.gltf')); q=g.C.mean(1)>.8; g.F[q]=2; g.C[q]=hexc('#5d757a'); g=g.t(m=.54); g=g.t(0,-.42,0); g.P[:,1]=np.maximum(g.P[:,1],-.3)
    f=2.02; L=[g,v('DoorFrame_Round_WoodDark').t(0,0,f+.05,m=[1,.84,1.6]),dvere(0,f+.22,'Door_4_Round',hs=.84,c='#c7a58a'),prkna(1.5,1.9,-.62,0,f-.3,-90,'#b9a896'),prkna(1.5,1.9,.62,0,f-.3,90,'#b9a896'),kamzed([(2.3*math.cos(a),2.3*math.sin(a)) for a in np.linspace(1.95,1.2+2*math.pi,14)],.42,s,.6),trsy(lambda a,b:(2.65*math.cos(a*6.28),0,2.65*math.sin(a*6.28)) if abs(a-.25)>.08 else (2.6,0,0),14,s),nasad(w_('Barrel'),1.35,0,2.3,vys=.8)]
    return spoj(L)
DOMY={'kamen':(kamen,3),'srub':(srub,3),'dlouhy':(dlouhy,2),'drn':(drn,3),'drnove':(drnove,2),'lodni':(lodni,2),'stan':(stan,2),'vagon':(vagon,1),'kopule':(kopule,1)}
if __name__=='__main__':
    import time,pickle; a=[q for q in sys.argv[1:] if q[0]!='-']; i0,m_=(int(q) for q in a[0].split('/')); S={}; V_=[(k,i) for k in DOMY for i in range(DOMY[k][1])]
    if len(a)>1: V_=[q for q in V_ if q[0] in a[1].split(',')]
    for k,i in V_[i0::m_]:
        t=time.time(); g=svar(DOMY[k][0](i)); g=kouty(g) if '-r' not in sys.argv else g; S[f'dum_{k}_{i}']=g; print(k,i,len(g.I),len(g.P),[round(float(x),2) for q in g.rozmer() for x in q],round(time.time()-t,1),flush=True)
    pickle.dump((S,OBR,ATL),open(f'out/domy{i0}.pkl','wb'))
