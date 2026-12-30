# Místa, stavby, věci, nábytek a jeskyně: hotové díly poskládané na staré rozměry.
from domy import *; from domy import _L
KK=VZ+'/KayKit-Medieval-Hexagon-Pack-1.0/addons/kaykit_medieval_hexagon_pack/Assets/gltf/decoration/props/'
SE=VZ+'/sendit/assets/nature/kenney_nature_kit/'
BILE=('crag_low','crag_slab','crag_spire','crag_split','crystal_cluster','crystal_purple','rock_set_1','rock_set_3','rock_set_5','rock_pillar_faceted','standing_stone_broad','standing_stone_slender','shards_grey','stalagmite_cluster_a','stalagmites_dark','stalagmite_tall')
def T(k,cil=500):
    """Kus z The Lost Storm; holé kameny dostanou malovaný kámen ze sady přírody."""
    q=('t',k,cil)
    if q not in _L:
        g=nasad(tw(k)); g=zjednodus(g,min(1,cil/len(g.I)))
        if k.split('/')[-1] in BILE: g=skalni(g)
        _L[q]=svar(g)
    return _L[q].kopie()
def skalni(g,c='#9b9d97'):
    g=g.na('plaster',.42,c=c); a,b=g.rozmer(); h=(g.P[:,1]-a[1])/(b[1]-a[1]); q=np.clip(1-h*2.6+.25*sum1(g.P[:,0]*3,g.P[:,2]*3),0,.55)[:,None]; g.C=(g.C*(1-q)+hexc('#7d8462')*q).astype(np.float32); return g
def K(k,cil=600): 
    if k not in _L: g=nacti(KK+k+'.gltf'); _L[k]=svar(zjednodus(nasad(g),min(1,cil/len(g.I))))
    return _L[k].kopie()
def D(k,x=0,z=0,y=0,ry=0,cil=420,**q): return nasad(w_(k,cil),x,y,z,ry=ry,**q)
def V_(k,x=0,z=0,y=0,ry=0,**q): return nasad(v(k),x,y,z,ry=ry,**q)
def P(k,x=0,z=0,y=0,ry=0,cil=400,**q):
    kl=('n',k,cil)
    if kl not in _L: g=nasad(n(k)); _L[kl]=svar(zjednodus(g,min(1,cil/len(g.I)))).barva('#b9b8b0' if k[:4]=='Rock' else '#ffffff')
    return nasad(_L[kl].kopie(),x,y,z,ry=ry,**q)
def Tn(k,x=0,z=0,y=0,ry=0,cil=500,**q): return nasad(T(k,cil),x,y,z,ry=ry,**q)
SH=VZ+'/shl/assets/'; GQ=VZ+'/gql/assets/kaykit/'
def gt(k): return nacti(GQ+'rpg-tools-bits-1.0/Assets/gltf/'+k+'.gltf')
def gem(k,c): g=nasad(nacti(GQ+'resource-bits-1.0/Assets/gltf/'+k+'.gltf').t(rx=62)); a,b=g.rozmer(); g=normaly2(g).na('plaster',.5,c=c); h=(g.P[:,1:2]-a[1])/(b[1]-a[1]); g.C*=(.55+.7*h).astype(np.float32); return g.priz(4)
SKALA=['Rock_Medium_1','Rock_Medium_2','Rock_Medium_3','Rock_Medium_4','Rock_Big_1','Rock_Big_2']
def kruhk(R,vel,h,s=1,c='#c9c6bd',od=0,do=2*math.pi,m=None): m=m or max(6,int(R*(do-od)/vel/.8)); return kamzed([(R*math.cos(a),R*math.sin(a)) for a in np.linspace(od,do,m)],h,s,vel,c)
def lan(b,t=.05,c='#c9b48c',pr=.0,m=6):
    """Provaz mezi dvěma body s průvěsem."""
    a,e=np.array(b[0],float),np.array(b[1],float); q=[a+(e-a)*i/m-np.array([0,math.sin(i/m*math.pi)*pr,0]) for i in range(m+1)]; return spoj([tram(x,y,t,c) for x,y in zip(q[:-1],q[1:])])
def kotouc(R,c,y=0,vr='plaster',n_=20,s=1,f=3,kop=0,U=.5):
    P_=[[0,y+kop,0]]+[[math.cos(a)*R*(1+.05*math.sin(a*3+s)),y,math.sin(a)*R*(1+.05*math.sin(a*2+s))] for a in np.linspace(0,2*math.pi,n_+1)]; P_=np.array(P_,np.float32); I=np.array([[0,i+2,i+1] for i in range(n_)],np.int32); c_=len(P_); return normaly(G(P_,np.zeros_like(P_),P_[:,[0,2]]*U,np.full(c_,LAY.index(vr),np.int16),np.tile(hexc(c),(c_,1)).astype(np.float32),np.full(c_,f,np.uint8),I))
VODA='#5f8088'
def plocha(p,c,vr='cloth',nu=8,nv=6,m=.5,s=0,oboje=True,f=0):
    """Látka nebo kůže: čtyři rohy a funkce vydutí."""
    a,b,c_,d=[np.array(q,float) for q in p[:4]]; vy=p[4] if len(p)>4 else (lambda u,v:np.zeros(3)); X=[];U=[]
    for j in range(nv+1):
        for i in range(nu+1): u,w1=i/nu,j/nv; X.append((a*(1-u)+b*u)*(1-w1)+(d*(1-u)+c_*u)*w1+vy(u,w1)); U.append([u*np.linalg.norm(b-a)*m+s*.13,w1*np.linalg.norm(d-a)*m])
    I=[]; 
    for j in range(nv):
        for i in range(nu): q=j*(nu+1)+i; I+=[[q,q+1,q+nu+1],[q+1,q+nu+2,q+nu+1]]
    X=np.array(X,np.float32); n_=len(X); g=normaly(G(X,np.zeros_like(X),np.array(U,np.float32),np.full(n_,LAY.index(vr),np.int16),np.tile(hexc(c),(n_,1)).astype(np.float32),np.full(n_,f,np.uint8),np.array(I,np.int32)))
    if not oboje: return g
    h=g.kopie(); h.I=h.I[:,::-1].copy(); h.N=-h.N; h.P=h.P+h.N*.012; return spoj([g,h])
def kopec(R,h,vr='moss',c='#c9cfa4',s=1,nr=6,na=20,sp=2.):
    X=[[0,h,0]];U=[[0,0]]; I=[]
    for j in range(1,nr+1):
        for i in range(na+1): a=i/na*2*math.pi; r=R*j/nr*(1+.06*math.sin(a*3+s)+.03*math.sin(a*7+s)); X.append([math.cos(a)*r,h*(1-(j/nr)**sp)+.06*h*math.sin(a*5+j)*(j<nr)-(.12 if j==nr else 0),math.sin(a)*r]); U.append([math.cos(a)*r*.4,math.sin(a)*r*.4])
    for i in range(na): I.append([0,i+2,i+1])
    for j in range(nr-1):
        for i in range(na): q=1+j*(na+1)+i; I+=[[q,q+1,q+na+1],[q+1,q+na+2,q+na+1]]
    X=np.array(X,np.float32); n_=len(X); return normaly(G(X,np.zeros_like(X),np.array(U,np.float32),np.full(n_,LAY.index(vr),np.int16),np.tile(hexc(c),(n_,1)).astype(np.float32),np.zeros(n_,np.uint8),np.array(I,np.int32)))
def strecha(w_1,l,vy,y,s=1,c='#ffffff',pr=.4):
    """Prkenná sedlová střecha, hřeben podél z."""
    r=nah(s); L=[]; b=w_1/2+pr; Q=math.hypot(b,vy); A=math.degrees(math.atan2(vy,b))
    for sx in (-1,1):
        for i in range(4):
            for j in range(2): u=(i+.5)/4; L.append(v('Floor_WoodDark').t(m=[Q/8*1.12,1,l/4]).barva(np.ones(3)*(.8+r.rand()*.5)).t(sx*b*(1-u),y+vy*u+.04*(3-i)*.2,-l/4+l/2*j,rz=-sx*(A-3)))
    L.append(tram([0,y+vy+.03,-l/2-.05],[0,y+vy+.03,l/2+.05],.15,'#b8a490')); return spoj(L).barva(c)
def bouda(w1,l,H,vy,s,dv=None,c='#cfc0ac',str_='prkna'):
    L=[srubz(w1,l,H,.24,dv,s,c)]
    for sz in (-1,1): L.append(prkna(w1+.2,vy,0,H-.05,sz*l/2,0 if sz>0 else 180,c,True,s))
    L.append(strecha(w1,l+.9,vy+.3,H-.28,s) if str_=='prkna' else doska(w1+1.1,l+.9,vy+.55,.28,str_,s=s,nu=6,nv=6,c='#dfe4bc' if str_=='moss' else '#b8ab96').t(0,H-.40,0)); return spoj(L)
def ohnp(R=.62,s=1,polen=5):
    r=nah(s); L=[Tn('world/fire_pit' if os.path.exists(TW+'world/fire_pit.glb') else 'props/fire_pit',sir=R*2,cil=560)]
    for i in range(polen): a=i/polen*2*math.pi+.3; L.append(tram([math.cos(a)*R*.62,.10,math.sin(a)*R*.62],[-math.cos(a+.3)*R*.12,.10+R*.55,-math.sin(a+.3)*R*.12],.11*R/.62,'#6d5a4c'))
    return spoj(L)
def kmen(a,b,t=.3,c='#ffffff'):
    a,b=np.array(a,float),np.array(b,float); d=b-a; h=np.linalg.norm(d); g=polin(); x=d/h; y=np.cross([0,0,1],x) if abs(x[2])<.9 else np.cross([1,0,0],x); y/=np.linalg.norm(y); z=np.cross(x,y); M=np.eye(4); M[:3,0]=x*h; M[:3,1]=y*t/.236; M[:3,2]=z*t/.236; M[:3,3]=(a+b)/2; g.U[:,1]*=np.where(g.L==LAY.index('bark'),max(1,h),1); return g.m(M).barva(c)
def ryba(l=.5,c='#9fb0b2',y=0):
    """Ryba z listu přírodní sady: oblé tělo s ocasem."""
    na=8; X=[];U=[];I=[]; prf=[(-.5,.02),(-.42,.10),(-.25,.17),(0,.19),(.22,.12),(.36,.045),(.5,.16)]
    for j,(x,r) in enumerate(prf):
        for i in range(na): a=i/na*2*math.pi; k=.42 if j<5 else .10; X.append([x,math.sin(a)*r,math.cos(a)*r*k]); U.append([x*.4+.3,i/na*.3])
    for j in range(6):
        for i in range(na): q=j*na+i; w1=j*na+(i+1)%na; I+=[[q,w1,q+na],[w1,w1+na,q+na]]
    X=np.array(X,np.float32); n_=len(X); C=np.tile(hexc(c)*.92,(n_,1)); C*=np.where(X[:,1:2]>.03,.62,1.12); g=normaly(G(X,np.zeros_like(X),np.array(U,np.float32),np.full(n_,LAY.index('plaster'),np.int16),C.astype(np.float32),np.zeros(n_,np.uint8),np.array(I,np.int32)))
    if (g.N*X).sum()<0: g.I=g.I[:,::-1].copy(); g.N=-g.N
    return g.t(0,y,0,m=l)
def plotk(x,z,ry=0,m=1.,c='#d8c8b6'): return nasad(zjed('Prop_WoodenFence_Single'),x,0,z,ry=ry,m=m).barva(c)
def zjed(k,cil=300):
    if ('v',k) not in _L: g=nasad(v(k)); _L[('v',k)]=svar(zjednodus(g,min(1,cil/len(g.I))))
    return _L[('v',k)].kopie()
def seno(x,z,s=1): return kopec(.55,.75,'thatch','#c8b684',s,4,10,1.6).t(x,0,z)
R={}
def r_(f): R[f.__name__.rstrip('_')]=f; return f
@r_
def ohen(s): return spoj([ohnp(.95,1,7)]+[kmen([math.cos(a)*1.95-math.sin(a)*.85,.17,math.sin(a)*1.95+math.cos(a)*.85],[math.cos(a)*1.95+math.sin(a)*.85,.17,math.sin(a)*1.95-math.cos(a)*.85],.36) for a in (.5,2.1,3.7,5.3)])
def hrudky(w1,l,s): return spoj([doska(.74,l,.20,.03,'thatch',nu=3,nv=6,s=s+i,vln=.06,c='#5c544f').t(-w1/2+.44+i*(w1-.4)/6,0,0) for i in range(6)]+[kotouc(1,'#47423f',.015,'thatch',4).t(ry=45).t(m=[w1/2*1.38,1,l/2*1.38])])
@r_
def pole(s): return hrudky(5.2,4.6,s)
@r_
def klasy(s):
    r=nah(s); g=travka('Grass_Wheat',110); a,b=g.rozmer(); return spoj([nasad(g,-2.2+i*.8+(r.rand()-.5)*.2,.02,-1.9+j*.76+(r.rand()-.5)*.25,ry=r.rand()*360,vys=.78+r.rand()*.25).natri(np.array(hexc('#c9ae62'))*(.8+r.rand()*.4)).priz(7) for i in range(6) for j in range(6)])
@r_
def ohrada(s):
    L=[]; q=zjed('Prop_WoodenFence_Single'); a,b=q.rozmer(); sir=b[0]-a[0]; m_=max(2,round(6.4/sir)); mm=6.4/m_/sir
    for i in range(m_):
        t=-3.2+6.4/m_*(i+.5)
        for ry,x,z in ((0,t,-3.2),(90,3.2,t),(-90,-3.2,t),(180,t,3.2)):
            if ry==180 and i==m_//2: continue
            L.append(plotk(x,z,ry,[mm,1,1]))
    return spoj(L+[seno(-1.9,-2,s),nasad(w_('Bucket_Wooden_1'),2.2,0,-2.2,vys=.4),K_zlab(1.0,-2.4)])
def K_zlab(x,z): return spoj([prkna(1.5,.36,0,.06,.2),prkna(1.5,.36,0,.06,-.2,180),prkna(.42,.36,.74,.06,0,90),prkna(.42,.36,-.74,.06,0,-90),kotouc(1,VODA,.30).t(m=[.7,1,.18])]).t(x,0,z)
@r_
def sklad(s): return spoj([bouda(3.0,3.6,2.05,1.55,s,(0,1.7,1.9)),prkna(1.7,1.9,-1.05,0,1.98,18,'#c4ab92'),kamzed([(-1.5,-1.8),(-1.5,1.8)],.35,s,.5),kamzed([(1.5,-1.8),(1.5,1.8)],.35,s+1,.5),D('Crate_Wooden',.45,.7,vys=.7,ry=10),D('Barrel',-.5,.5,vys=.9),Tn('props/sacks_stack',1.35,2.15,m=.8),D('FarmCrate_Apple',.45,.7,.7,vys=.32)])
@r_
def susak(s):
    L=[]; r=nah(s)
    for x in (-1.9,1.9): L+=[tram([x,0,-.7],[x,2.25,.10],.11),tram([x,0,.7],[x,2.25,-.10],.11)]
    for y,z in ((2.05,0),(1.45,.27),(1.45,-.27)):
        L.append(tram([-2.1,y,z],[2.1,y,z],.08))
        for i in range(8): L.append(ryba(.52,z_c(r,['#b3aa98','#a99b86','#9fa7a3'])).t(rz=90).t(-1.65+i*.47+(r.rand()-.5)*.1,y-.30,z,ry=r.rand()*30))
    return spoj(L)
def z_c(r,a): return a[r.randint(len(a))]
@r_
def most(s):
    L=[]; f=lambda x:1.02-.0172*x*x
    for i in range(24): x=-7.4+i*14.8/23; q=v('Floor_WoodDark').t(m=[.34,1,1.0]).barva(np.ones(3)*(.8+nah(i).rand()*.5)); L.append(q.t(x,f(x)+.05,0,rz=math.degrees(math.atan(-.0344*x))))
    for z in (-.88,.88):
        X=np.linspace(-7.5,7.5,9)
        for a,b in zip(X[:-1],X[1:]): L+=[tram([a,f(a)-.12,z],[b,f(b)-.12,z],.24),tram([a,f(a)+.95,z],[b,f(b)+.95,z],.11),tram([a,f(a)+.5,z],[b,f(b)+.5,z],.07)]
        for a in X: L.append(tram([a,f(a)-.1,z],[a,f(a)+1.08,z],.14))
        for a in (-3.6,0,3.6): L.append(kmen([a,-1.4,z*.8],[a,f(a)-.1,z*.8],.3))
    return spoj(L)
@r_
def lod(s):
    c=['#c9a084','#94a9a6','#c4b394'][s%3]; g=lodka(.36).t(ry=90); a,b=g.rozmer(); g=g.t(0,0,0,m=[2.0/(b[0]-a[0]),1,5.2/(b[2]-a[2])]).barva(c); pl=['#a9634f','#8c9a9a','#b7a987'][s%3]
    return spoj([g,kmen([0,.3,.25],[0,3.75,.25],.13),tram([-.95,3.35,.25],[.95,3.35,.25],.08),plocha(([-.9,3.3,.3],[.9,3.3,.3],[.98,1.2,.3],[-.98,1.2,.3],lambda u,w1:np.array([0,0,.42*math.sin(u*math.pi)*math.sin(w1*2.6)])),pl,'plaster'),lan([[0,3.7,.25],[0,1.35,2.45]],.03),lan([[0,3.7,.25],[0,1.35,-2.4]],.03),tram([.35,.62,-1.9],[.2,.72,1.5],.07),D('Rope_1',0,-1.3,.35,m=.5),tram([-.8,.78,-.9],[.8,.78,-.9],.2)])
@r_
def kovarna(s):
    L=[strecha(3.5,3.6,1.05,2.05,s)]
    for x in (-1.7,1.7):
        for z in (-1.45,1.45): L+=[tram([x,0,z],[x,2.2,z],.2),tram([x,1.6,z],[x*.78,2.1,z],.12)]
    for z in (-1.45,1.45): L.append(tram([-1.8,2.1,z],[1.8,2.1,z],.18))
    L+=[prkna(3.3,1.5,0,0,-1.5,180,'#bfae9a'),prkna(3.3,1.5,0,0,-1.44,0,'#bfae9a')]
    L+=[kamzed([(-1.25,-1.05),(.3,-1.05)],.85,s,.55),kamzed([(-1.2,-.3),(.28,-.3)],.72,s+1,.5),kotouc(.62,'#d8642c',.80,'pathrocks',12,f=4,kop=.12).t(-.5,0,-.7,m=[1.05,1,.72]),komin(-.5,-.95,.5,3.5,.72)]
    L+=[D('Anvil_Log',.75,.45,vys=.92,cil=500),D('Workbench',1.15,-1.05,m=.72,cil=520),D('Barrel',-1.45,.95,vys=.85),D('Bucket_Metal',.1,.95,vys=.36),D('WeaponStand',-1.5,-.1,ry=90,m=.7,cil=400),D('Whetstone',1.35,1.05,m=.8,cil=400)]
    return spoj(L)
@r_
def lazen(s): return spoj([kruhk(2.15,.62,.62,s),kruhk(2.0,.5,.35,s+4),kotouc(2.02,'#6f979a',.36,'plaster',22),D('Bench',2.55,.4,ry=80,m=.6),D('Bucket_Wooden_1',2.35,-1.15,vys=.36),kopec(.9,.35,'moss',s=s).t(-2.1,0,1.4),P('Fern_1',-2.3,-1.2,m=.45).natri('#66753f',['leaves']),tram([-.6,.5,2.1],[-.6,1.75,2.35],.08),tram([.6,.5,2.1],[.6,1.75,2.35],.08),tram([-.8,1.7,2.33],[.8,1.7,2.33],.07),plocha(([-.5,1.72,2.36],[.35,1.72,2.36],[.35,.95,2.36],[-.5,.95,2.36]),'#b8c0b8','plaster')])
@r_
def sin(s):
    g=dlouhy(0).t(0,0,-.55,m=[1.14,1.02,.82]); L=[g]
    for x in (1.0,3.0): L.append(D('Shield_Wooden',x*1.05,1.35,1.25,m=.75,cil=260))
    for x in (-3.0,.62): L.append(Tn('world/torch',x,3.0,0,vys=1.9) if False else svit(x,2.0,2.1,.5,ry=90))
    return spoj(L)
@r_
def majak(s):
    L=[]
    for j in range(7): L.append(kruhk(1.22-j*.085,.56,.62,s+j).t(0,j*.37,0))
    L+=[kopec(.95,2.5,'rocks','#8f918c',s,3,12,6),kotouc(.80,'#9a9a94',2.72,'pathrocks',12,f=0),Tn('world/brazier',0,0,2.70,cil=700,vys=.75),Tn('props/ladder_wood',0,1.25,0,vys=2.6).t(0,0,0)]
    return spoj(L)
@r_
def kamen_(s): return spoj([Tn(['props/standing_stone_broad','props/standing_stone_slender'][s%2],0,0,-.15,vys=2.5,cil=700),kruhk(.62,.34,.24,s),P('Grass_Common_Short',.5,.45,m=.5,cil=30).natri('#76804f').priz(1),kopec(.8,.12,'moss',s=s)])
@r_
def hrob(s): return spoj([kopec(.95,.34,'moss',s=s).t(m=[.72,1,1.15]),Tn('world/'+['gravestone','tally_stone','gravestone'][s%3],0,-1.0,-.08,vys=1.05,ry=(s%5-2)*2),kamzed([(-.62,-.7),(-.62,.95),(.62,.95),(.62,-.7)],.2,s,.3),P('Flower_%d_Group'%(1+s%4),.2,.45,.2,vys=.35,cil=160).priz(1,['leaves','flowers'])])
@r_
def pramen(s): return spoj([kruhk(2.05,.66,.34,s).t(m=[1.35,1,1]),kotouc(1.0,VODA,.10,'plaster',22).t(m=[2.75,1,2.0]),kotouc(1.0,'#6a8e94',.12,'plaster',16).t(.3,0,-.1,m=[1.4,1,1.0]),P('Rock_Medium_2',-2.4,-1.4,-.1,sir=1.5),P('Fern_1',2.5,1.5,m=.5).natri('#66753f',['leaves'])]+[P('Grass_Wispy_Tall',2.75*math.cos(a),2.1*math.sin(a),m=.55,ry=a*90,cil=40).natri('#77854e').priz(1) for a in (.6,2.2,3.9,5.2)])
def skalbr(w1,h,s,c='#b9b8b0'):
    """Skalní brána: velké balvany kolem tmavého otvoru."""
    L=[P('Rock_Big_1',-w1*.60,-.35,-.3,ry=20,vys=h*.92,cil=900),P('Rock_Big_2',w1*.58,-.35,-.3,ry=200,vys=h*.90,cil=900),P('Rock_Big_1',0,-.65,h*.55,ry=120,m=[w1*.27,h*.17,.46],cil=900)]
    return spoj(L).barva(c)
def jicen(w1,h,z): return spoj([kotouc(1,'#08090a',0,'plaster',18).t(rx=90).t(0,h/2,z,m=[w1/2,h/2,1]),kotouc(1,'#08090a',0,'plaster',18).t(rx=-90,rz=0).t(0,h/2,z-.02,m=[w1/2,h/2,1])])
def hrdlo(w1,h,z0,l,s=1,n_=14,m=7,c='#a5a29a'):
    """Skutečná chodba do kopce: nerovné kamenné stěny, které se dozadu zužují, klesají a mizí ve tmě."""
    X=[];U=[];C=[];I=[]; b=hexc(c)
    for j in range(m+1):
        t_=j/m; z=z0-l*t_; k=1-.30*t_; sv=max(0,1-t_*1.25)**1.7
        for i in range(n_+1):
            a=i/n_*math.pi; r=1+.07*math.sin(a*5+j*1.7+s)+.05*math.sin(a*9+j*2.9+s*2)
            X.append([-math.cos(a)*w1/2*r*k+.25*math.sin(t_*2+s)*t_,math.sin(a)**.8*h*r*k-.5*t_ if 0<i<n_ else -.35-.5*t_,z]); U.append([i/n_*(w1+h)*.45,z*.45]); C.append(b*sv*(.62+.38*math.sin(a)))
    for j in range(m):
        for i in range(n_): q=j*(n_+1)+i; I+=[[q,q+1,q+n_+1],[q+1,q+n_+2,q+n_+1]]
    o=len(X); X.append([.25*math.sin(2+s),h*.2,z0-l]); U.append([0,0]); C.append(b*0)
    for i in range(n_): q=m*(n_+1)+i; I.append([q,q+1,o])
    d=len(X)   # podlaha chodby
    for j in range(m+1):
        t_=j/m; k=1-.30*t_; sv=max(0,1-t_*1.25)**1.7
        for e in (-1,1): X.append([e*w1/2*1.05*k+.25*math.sin(t_*2+s)*t_,.03-.5*t_,z0+(.5 if j==0 else 0)-l*t_]); U.append([e*w1*.25,-l*t_*.45]); C.append(b*sv*.62)
    for j in range(m): q=d+j*2; I+=[[q,q+1,q+2],[q+1,q+3,q+2]]
    X=np.array(X,np.float32); c_=len(X); I=np.array(I,np.int32); g=G(X,np.zeros_like(X),np.array(U,np.float32),np.full(c_,LAY.index('rocks'),np.int16),np.array(C,np.float32),np.zeros(c_,np.uint8),I)
    # stěny se dívají dovnitř chodby
    f=np.cross(X[I[:,1]]-X[I[:,0]],X[I[:,2]]-X[I[:,0]]); st=X[I].mean(1); os_=np.stack([np.zeros(len(I)),np.full(len(I),h*.4),st[:,2]],1); v_=(f*(os_-st)).sum(1)<0; g.I[v_]=g.I[v_][:,::-1]; return normaly(g)
def pahorek(R,h,w1,hv,zc,ze,s,c='#c3c79c'):
    """Travnatý pahorek s výřezem pro ústí chodby. Střed je v zc, ústí v ze."""
    nr,na=14,48; X=[[0,h,0]];U=[[0,0]];I=[]; dl=np.zeros(na+1); pr=np.tile([0,h],(na+1,1)).astype(float)
    for j in range(1,nr+1):
        for i in range(na+1):
            a=i/na*2*math.pi; q=j/nr; r=R*q*(1+.07*math.sin(a*3+s)+.04*math.sin(a*7+s)); y=h*(.5+.5*math.cos(math.pi*q**1.25))+.16*q*(1-q)*4*(math.sin(a*4+s*2+q*3)+.6*math.sin(a*9+s-q*5))-(1.1 if j==nr else 0)
            dl[i]+=math.hypot(r-pr[i,0],y-pr[i,1]); pr[i]=(r,y); X.append([math.cos(a)*r,y,math.sin(a)*r]); U.append([math.cos(a)*dl[i]*.4,math.sin(a)*dl[i]*.4])
    for i in range(na): I.append([0,i+2,i+1])
    for j in range(nr-1):
        for i in range(na): q=1+j*(na+1)+i; I+=[[q,q+1,q+na+1],[q+1,q+na+2,q+na+1]]
    X=np.array(X,np.float32); n_=len(X); C=np.tile(hexc(c),(n_,1))*(.86+.14*np.sin(X[:,:1]*1.7+s)*np.cos(X[:,2:]*1.3)); g=normaly(G(X,np.zeros_like(X),np.array(U,np.float32),np.full(n_,LAY.index('moss'),np.int16),C.astype(np.float32),np.zeros(n_,np.uint8),np.array(I,np.int32))).t(0,0,zc)
    q=g.P[g.I].mean(1); uv=(np.abs(q[:,0])/(w1*.60))**2+(np.maximum(q[:,1],0)/(hv*1.10))**2<1; g.I=g.I[~(uv&(q[:,2]>ze-2.4))]; return g
def usti(w1,h,z,s,c='#b4b2a8'):
    """Skála kolem ústí: nestejné opěry, překlad z velkých kamenů."""
    r=nah(s+3); L=[]
    def kam(k,x,y,z,vx,vy,vz,ry=0,rz=0,t_=1):
        g=P(k,ry=ry,cil=420); a,b=g.rozmer(); g=g.t(*(-(np.array(a)+np.array(b))/2)).t(m=[vx/(b[0]-a[0]),vy/(b[1]-a[1]),vz/(b[2]-a[2])]); L.append(g.t(rz=rz).t(x,y,z).barva(np.ones(3)*t_))
    H=w1/2
    kam('Rock_Big_1',-H-.62,.75,z-.25,1.55,2.3,1.9,20,4,.95); kam('Rock_Medium_1',-H-.42,2.05,z-.35,1.35,1.25,1.5,70,-14,1.05)
    kam('Rock_Big_2',H+.72,.95,z-.35,1.75,2.7,2.0,200,-5,1.0); kam('Rock_Medium_4',H+.30,2.45,z-.35,1.15,.95,1.4,130,18,.9)
    kam('Rock_Big_1',-.28,h+.28,z-.35,2.5,.95,1.6,95,5,1.05); kam('Rock_Medium_2',.95,h+.10,z-.25,1.4,.9,1.4,30,-16,.95)
    kam('Rock_Medium_3',-H-1.55,.35,z-.1,1.2,1.2,1.3,50,0,.9); kam('Rock_Medium_2',H+1.75,.35,z-.3,1.2,1.1,1.2,160,0,1.0)
    return spoj(L)
@r_
def jeskyne(s): return spoj([pahorek(5.4,4.5,2.7,2.9,-2.3,1.1,s),hrdlo(2.7,2.8,1.15,4.4,s),usti(2.7,2.75,1.2,s),kamzed([(-2.9,1.9),(-1.75,2.3)],.5,s,.6),kamzed([(2.8,1.7),(1.9,2.4)],.42,s+1,.5),P('Rock_Medium_1',-2.9,-1.2,2.2,ry=40,m=.5),P('Rock_Medium_3',2.2,-2.6,2.3,ry=10,m=.45),P('Fern_1',2.5,2.2,m=.5).natri('#5f6e3b',['leaves']),P('Fern_1',-2.3,2.4,m=.42).natri('#5f6e3b',['leaves']),trsy(lambda a,b:((a-.5)*5.4,3.55-abs(a-.5)*2.6,.2-b*2.2),16,s)])
@r_
def vrak(s): g=nasad(zjednodus(tw('world/stranded_skiff'),.4)); return spoj([g.t(ry=90).t(rz=14).t(0,-.12,0,m=[1.9,1.55,1.75]).barva('#a99c8e'),kmen([.3,.6,0],[2.2,2.6,.7],.2),tram([1.2,2.4,.1],[2.4,1.5,1.4],.1),plocha(([1.3,2.3,.2],[2.4,1.5,1.4],[2.5,.4,1.7],[1.6,.9,.4],lambda u,w1:np.array([.12*math.sin(u*7),0,.1*math.sin(w1*6)])),'#a8a394','plaster'),Tn('props/barrel_wreck',2.5,3.4,sir=1.3,cil=400) if os.path.exists(TW+'props/barrel_wreck.glb') else D('Barrel',2.5,3.4,vys=.8),Tn('props/plank_pile',3.0,-1.5,m=1.),D('Crate_Wooden',-1.6+.2,3.6,-.15,vys=.7,ry=33)])
@r_
def ptaci(s):
    r=nah(s); L=[P('Rock_Big_1',0,-.2,-.3,vys=4.9,cil=1100,ry=s*50),P('Rock_Big_2',-1.2,.5,-.3,vys=2.9,cil=700,ry=90),P('Rock_Medium_1',1.5,.8,-.1,vys=1.4)]; L=[spoj(L).barva('#b4b5ad')]
    for x,y,z in ((.5,2.2,1.35),(-1.5,2.55,1.1),(1.55,1.25,1.0)): L.append(spoj([kopec(.34,.15,'thatch','#8f7a58',s,3,9),kotouc(.2,'#5d4d3a',.17,'thatch',8)]+[P('Pebble_Round_1',.08*math.cos(a),.08*math.sin(a),.15,vys=.10,cil=60).natri('#b9c4bb') for a in (0,2,4)]).t(x,y,z))
    return spoj(L)
@r_
def snem(s): return spoj([kopec(3.6,.35,'moss',s=s,sp=4)]+[Tn('props/'+['standing_stone_broad','standing_stone_slender','standing_stone_slender'][i%3],3.1*math.cos(a),3.1*math.sin(a),.1,ry=-math.degrees(a)+90,vys=1.5+(i*7%5)*.28,cil=300) for i,a in enumerate(np.linspace(2.2,2.2+5.0,9))]+[kmen([2.0*math.cos(a)-.7*math.sin(a),.48,2.0*math.sin(a)+.7*math.cos(a)],[2.0*math.cos(a)+.7*math.sin(a),.48,2.0*math.sin(a)-.7*math.cos(a)],.34) for a in (.3,1.4,2.7,3.8,5.0)]+[ohnp(.5,s,4).t(0,.33,0)])
@r_
def mohyla(s): return spoj([kopec(3.5,1.95,'moss',s=s,nr=7,na=26,sp=2.2),kamzed([(-.72,3.2),(-.72,2.0)],1.1,s,.6),kamzed([(.72,3.2),(.72,2.0)],1.1,s+2,.6),P('Rock_Medium_3',0,2.75,1.02,m=[.62,.22,.55]),jicen(1.05,1.15,2.72),kruhk(3.45,.55,.34,s,od=1.95,do=1.2+2*math.pi),Tn('props/standing_stone_slender',0,-.2,1.75,vys=1.3,cil=300),trsy(lambda a,b:(2.4*math.cos(a*6.28)*b,1.95*(1-(2.4*b/3.5)**2.2),2.4*math.sin(a*6.28)*b),12,s)])
@r_
def sloupy(s):
    r=nah(s); L=[]; X=[(math.cos(a)*d,math.sin(a)*d,h) for a,d,h in [(0,0,3.6),(.4,1.1,3.1),(1.5,1.1,2.7),(2.6,1.15,3.3),(3.7,1.1,2.5),(4.8,1.1,2.9),(5.8,1.15,2.1),(.1,2.2,2.0),(.8,2.3,1.5),(1.9,2.2,1.3),(2.9,2.3,2.2),(3.5,2.3,1.4),(4.4,2.2,1.7),(5.4,2.3,.9),(.3,3.3,.8),(2.7,3.3,1.0),(4.0,3.2,.6)]]
    for i,(x,z,h) in enumerate(X): g=T('props/rock_pillar_faceted',150); L.append(nasad(g,x,-.2,z,ry=i*60,m=[.26,(h+.2)/9.5,.26]).barva(np.array(hexc('#8d9293'))*(.75+r.rand()*.4)))
    return spoj(L+[kruhk(3.4,.5,.3,s,'#8f9494')])
@r_
def obr(s):
    h=skalni(nasad(nacti(SH+'nature/k-nature-statue-head.glb'),0,-.55,0,ry=180,vys=4.6),'#a9aaa3')
    return spoj([h,P('Rock_Medium_1',-2.1,-.1,-.45,ry=20,m=[.8,.72,.7]),P('Rock_Medium_4',2.15,-.1,-.4,ry=80,m=[.7,.8,.75]),P('Rock_Medium_2',-1.35,1.7,-.2,ry=70,m=[.4,.3,.4]),P('Rock_Medium_3',1.5,1.6,-.25,ry=10,m=[.42,.34,.4]),Tn('props/moss_bank_a',-1.5,.2,0,m=1.0),trsy(lambda a,b:(math.cos(a*6)*1.9,0,math.sin(a*6)*1.5),12,s)])
@r_
def opusteny(s):
    L=[]; r=nah(s)
    L+=[kamzed([(-2.0,1.9),(-2.0,-1.9),(2.0,-1.9)],1.5,s,.62),kamzed([(2.0,-1.7),(2.0,.4)],1.0,s+1,.6),kamzed([(-1.9,1.9),(-.7,1.9)],.9,s+2,.6),kamzed([(.7,1.9),(2,1.9)],.45,s+3,.55),kamzed([(-2.0,1.6),(-2.0,-1.9),(1.7,-1.9)],.8,s+5,.55).t(0,.95,0)]
    L+=[tram([-2.1,2.0,-1.6],[1.0,.1,1.0],.2,'#8c7c70'),tram([-2.0,2.1,-.4],[1.6,.2,.3],.18,'#8c7c70'),tram([-1.9,2.1,.9],[-.2,2.5,-1.8],.17,'#8c7c70'),tram([.5,0,-1.4],[.6,2.4,-1.6],.18,'#8c7c70'),Tn('props/plank_pile',.7,.9,m=1.2),Tn('world/loose_blocks',2.3,1.4,m=.55),P('Bush_Common',-1.0,-.9,m=.6).natri('#5a6638',['m_oval','m_round','m_small','m_birch']),P('Fern_1',1.2,-.9,m=.5).natri('#5f6e3b',['leaves']),komin(1.55,-1.75,0,2.3,.75),trsy(lambda a,b:((a-.5)*4.4,0,(b-.5)*4),16,s)]
    return spoj(L)
def zila_(c,s,L_=((0,0,1.4,2.0),)):
    r=nah(s); o=[]
    for x,z,h,m in L_: 
        o.append(P('Rock_Medium_%d'%(1+r.randint(4)),x,z,-.12,ry=r.rand()*360,vys=h,sir=None).barva('#a9a9a4'))
        for i in range(5): a=r.rand()*6.28; o.append(Tn('props/shards_grey',x+math.cos(a)*h*.5,z+math.sin(a)*h*.5,h*(.1+r.rand()*.55),ry=r.rand()*360,m=.34*h,cil=120).natri(c))
    return spoj(o)
@r_
def ruda(s): return spoj([zila_('#b9714a',s,((-1.6,-.6,.95,1),(.2,.3,.75,1),(1.7,-.4,.9,1),(1.2,1.1,.5,1),(-1,1.1,.5,1)))])
@r_
def ledovec(s):
    r=nah(s); L=[]
    for i,(x,z,h,m) in enumerate([(-1.7,-1.6,4.6,1.0),(.6,-2.2,5.4,1.1),(2.8,-1.4,4.0,1.0),(-.4,-.4,2.4,.8),(1.6,-.2,1.9,.7),(3.6,-2.6,3.0,.9)]): g=T('props/'+['crag_spire','crag_split','crag_slab'][i%3],420); a,b=g.rozmer(); L.append(nasad(g,x,-.6,z,ry=r.rand()*360,m=[m*1.1,(h+.6)/(b[1]-a[1]),m*.8]).natri(np.array(hexc('#cfe6ee'))*(1.05+r.rand()*.35)))
    return spoj(L)
@r_
def poustevna(s): return spoj([drn(1).t(-.1,0,-.2,m=[.82,.76,.86]),D('Stool',2.0,1.6,vys=.42),ohnp(.42,s,4).t(2.35,0,.7)])
@r_
def rozhled(s): return spoj([Tn('world/cairn',0,0,-.05,vys=1.2,cil=1) if False else kruhk(.62,.5,.55,s)]+[kruhk(.60-j*.09,.46,.5,s+j).t(0,j*.34,0) for j in range(1,6)]+[kopec(.5,2.1,'rocks','#90928c',s,3,9,5),P('Rock_Medium_4',0,0,2.05,vys=.5),tram([0,2.2,0],[.06,3.1,0],.07)])
def krys(c,s,h=2.,p=7,R_=1.):
    r=nah(s); L=[]
    for i in range(p):
        a=i*2.4+r.rand(); d=R_*(0 if i==0 else .35+r.rand()*.55); q=h*(1 if i==0 else .3+r.rand()*.5); g=polin2(); L.append(g.t(0,0,0,m=[q*.17,q,q*.17]).t(0,-.1,0,rx=(0 if i==0 else 1)*math.cos(a-math.pi/2)*0,rz=0).t(math.cos(a)*d,0,math.sin(a)*d,ry=0).barva(np.array(hexc(c))*(.85+r.rand()*.4))); L[-1].P[:,0]+=L[-1].P[:,1]*math.cos(a)*(.42 if i else .05); L[-1].P[:,2]+=L[-1].P[:,1]*math.sin(a)*(.42 if i else .05)
    g=normaly2(spoj(L)); g.C*=(.42+.75*np.clip(g.P[:,1:2]/h,0,1)); return g
def normaly2(g): # ploché normály
    h=G(*(getattr(g,k)[g.I.reshape(-1)] for k in 'PNULCF'),np.arange(len(g.I)*3,dtype=np.int32).reshape(-1,3)); return normaly(h)
def polin2():
    """Krystal vytažený z hranolu v The Lost Storm: šest stěn a hrot."""
    X=[];I=[];U=[]
    for y,r in ((0,.8),(.74,1.),(1.,0.12)):
        for i in range(6): a=i/6*2*math.pi; X.append([math.cos(a)*r,y,math.sin(a)*r]); U.append([i/6,y])
    for j in range(2):
        for i in range(6): q=j*6+i; w1=j*6+(i+1)%6; I+=[[q,q+6,w1],[w1,q+6,w1+6]]
    I+=[[12,14,13],[12,15,14],[12,16,15],[12,17,16]]; X=np.array(X,np.float32); return G(X,np.zeros_like(X),np.array(U,np.float32),np.full(18,LAY.index('plaster'),np.int16),np.ones((18,3),np.float32),np.zeros(18,np.uint8),np.array(I,np.int32))
def svitk(c,s,h,p,R_,pod=True): g=krys(c,s,h,p,R_).priz(4); return spoj([g,kruhk(R_*.8,.42,.3,s,'#8f949a')]+([P('Rock_Medium_2',-.2,-.1,-.2,sir=R_*1.5)] if pod else []))
@r_
def krystal(s): return svitk('#4c9aa8',s,3.7,9,1.1)
@r_
def houby(s):
    r=nah(s); L=[]
    for x,z,h,c in ((0,0,3.0,'#a85a4c'),(1.7,.6,2.2,'#7f8fa8'),(.4,1.9,1.4,'#b08a55'),(-.9,-1.4,1.0,'#a85a4c')): L.append(P('Mushroom_Common' if c!='#a85a4c' else 'Mushroom_RedCap',x,z,ry=r.rand()*360,vys=h,cil=420).barva('#d6d0c8'))
    return spoj(L+[trsy(lambda a,b:((a-.5)*3+.6,0,(b-.5)*4),12,s)])
@r_
def truhla(s): return D('Chest_Wood',vys=.72,cil=600)
def zavri(g): return g
@r_
def cesta(s): return spoj([nasad(zjednodus(n('RockPath_Round_Small_%d'%(1+s%3)),.4),0,-.02,0,sir=1.25)]).barva('#a5a299')
@r_
def plot(s): g=zjed('Prop_WoodenFence_Single',90); a,b=g.rozmer(); return nasad(g,m=[1.24/(b[0]-a[0]),1.0/(b[1]-a[1]),1]).barva('#d8c8b6')
@r_
def lavice(s): return spoj([D('Bench',0,.02,sir=1.55,cil=300)])
@r_
def pochoden(s): return spoj([poch_(1.3,1.),kruhk(.17,.16,.16,s)])
@r_
def rozcestnik(s): r=nah(s); return spoj([tram([0,0,0],[0,2.0,0],.13)]+[deska(-.02,.22,.82,i).t(rz=-90).t(0,y,.09,ry=ry) for i,(y,ry) in enumerate(((1.75,20),(1.45,160),(1.15,-50)))]+[kruhk(.2,.2,.2,s)])
@r_
def ohniste(s): return spoj([ohnp(.52,s,5)]+[tram([math.cos(a)*.62,0,math.sin(a)*.62],[-math.cos(a)*.05,1.7,-math.sin(a)*.05],.065) for a in (.5,2.6,4.7)]+[lan([[0,1.62,0],[0,1.0,0]],.025,'#77787a'),D('Cauldron',0,0,.52,vys=.5,cil=360),kmen([-.55,.15,-.85],[.6,.15,-.8],.26)])
@r_
def studna(s):
    L=[kruhk(.82,.42,.46,s),kruhk(.82,.40,.44,s+1).t(0,.30,0),kruhk(.82,.38,.36,s+2).t(0,.58,0),kotouc(.78,'#26343a',.35,'plaster',16)]
    for x in (-1.0,1.0): L+=[tram([x,0,0],[x,2.0,0],.15)]
    L+=[strecha(1.35,1.9,.6,1.85,s,pr=.28).t(ry=90).t(0,0,0,m=[1.25,1,.85]),kmen([-1.05,1.45,0],[1.05,1.45,0],.17),lan([[.05,1.42,0],[.05,1.05,0]],.035),D('Bucket_Wooden_1',.05,0,.80,vys=.32),D('Bucket_Wooden_1',.7,1.05,vys=.3)]
    return spoj(L)
@r_
def udirna(s): return spoj([bouda(1.7,1.7,1.45,.9,s,(0,.75,1.3),'#8f8178'),prkna(.72,1.3,.62,0,1.12,-35,'#a8937f'),kamzed([(-.85,.85),(-.85,-.85),(.85,-.85),(.85,.85)],.26,s,.42)]+[ryba(.4,'#a8764a').t(rz=90).t(-.2+i*.2,1.15,.9) for i in range(3)]+[polena(-1.15,-.1,s,2,3,.5)])
def hriz(w1,l,h=.24,c='#b9a48e'): return spoj([prkna(w1,h,0,0,l/2,0,c),prkna(w1,h,0,0,-l/2,180,c),prkna(l,h,w1/2,0,0,90,c),prkna(l,h,-w1/2,0,0,-90,c)]+[deska(-w1/2-.05 if q<0 else w1/2-.05,.1,h+.1,1).t(0,0,z) for q in (-1,1) for z in (-l/2,l/2)]+[kotouc(1,'#6a5342',h-.05,'thatch',4,kop=.05,f=0).t(ry=45).t(m=[w1/2*1.36,1,l/2*1.36])])
@r_
def zahon(s): r=nah(s); return spoj([hriz(2.1,1.6)]+[P(['Plant_1','Plant_7','Clover_1'][j],-.8+i*.4,-.5+j*.5,.2,ry=r.rand()*360,sir=.34+r.rand()*.1,cil=60).natri(['#7d8a4c','#6d7c46','#8c9455'][j]).priz(1) for i in range(5) for j in range(3)])
@r_
def ul(s): return spoj([D('Stool',0,0,vys=.4,cil=200)]+[kotouc_v(.34-.045*j*j*.35,.12,.42+j*.115,'#c2a35f') for j in range(5)]+[kopec(.20,.13,'thatch','#c2a35f',s,2,10).t(0,.98,0),kotouc(.055,'#2b221a',0,n_=8).t(rx=90).t(0,.52,.345)])
def kotouc_v(R_,h,y,c,vr='thatch',na=12):
    X=[];U=[];I=[]
    for q,(yy,r) in enumerate(((0,R_*.93),(h*.5,R_*1.03),(h,R_*.93))):
        for i in range(na+1): a=i/na*2*math.pi; X.append([math.cos(a)*r,y+yy,math.sin(a)*r]); U.append([yy*2,i/na*2])
    for j in range(2):
        for i in range(na): q=j*(na+1)+i; I+=[[q,q+na+1,q+1],[q+1,q+na+1,q+na+2]]
    X=np.array(X,np.float32); n_=len(X); return normaly(G(X,np.zeros_like(X),np.array(U,np.float32),np.full(n_,LAY.index(vr),np.int16),np.tile(hexc(c),(n_,1)).astype(np.float32),np.zeros(n_,np.uint8),np.array(I,np.int32)))
@r_
def terc(s): return spoj([K('target').t(m=1) if False else nasad(K('target'),0,0,0,vys=1.85)])
@r_
def houpacka(s): return spoj([tram([x,0,z],[x*.93,2.6,0],.13) for x in (-1.35,1.35) for z in (-.65,.65)]+[kmen([-1.45,2.5,0],[1.45,2.5,0],.17)]+[lan([[x,2.45,0],[x,.62,.05]],.035) for x in (-.33,.33)]+[deska(-.42,.84,.30,1).t(rx=90).t(0,.60,-.1)])
R_P={}
@r_
def tkalcovna(s): return spoj([strecha(3.4,3.2,1.0,2.15,s)]+[tram([x,0,z],[x,2.25,z],.17) for x in (-1.65,1.65) for z in (-1.25,1.25)]+[tram([-1.8,2.15,z],[1.8,2.15,z],.15) for z in (-1.25,1.25)]+[prkna(3.2,1.2,0,0,-1.3,180),prkna(3.2,1.2,0,0,-1.25,0),stav().t(-.55,0,-.2,m=1.05),D('Stool',-.55,.55,vys=.42),Tn('props/basket_lidded',.75,.55,vys=.42,cil=300),D('Bag',1.2,-.7,vys=.55)]+[plocha(([.35+i*.42,2.05,1.25],[.7+i*.42,2.05,1.25],[.7+i*.42,1.1,1.28],[.35+i*.42,1.1,1.28]),c,'cloth',4,3,s=i) for i,c in enumerate(('#b8877a','#8fa3a8','#c0ab78'))])
def stav(): return spoj([tram([x,0,0],[x,1.8,-.22],.09) for x in (-.6,.6)]+[kmen([-.68,1.72,-.2],[.68,1.72,-.2],.10),tram([-.62,.75,.02],[.62,.75,.02],.06),plocha(([-.46,1.66,-.13],[.46,1.66,-.13],[.46,.95,.0],[-.46,.95,.0]),'#c9a08a','cloth',4,3,m=.9)]+[lan([[x,.95,0],[x,.18,.05]],.012,'#d8d0bc') for x in np.linspace(-.44,.44,10)]+[P('Pebble_Round_1',x,.05,.06,vys=.12,cil=40).natri('#b9a88e') for x in np.linspace(-.4,.4,5)])
def pec(s): return spoj([kruhk(.72,.44,.55,s),kruhk(.68,.42,.5,s+1).t(0,.36,0),kruhk(.52,.4,.44,s+2).t(0,.68,0),kopec(.62,1.3,'pathrocks','#a08a78',s,4,12,4),kotouc_v(.17,.4,1.15,'#8b8078','rocks',9),kotouc(.24,'#1a100c',0).t(rx=90).t(0,.38,.86),kotouc(.17,'#d8642c',0,f=4).t(rx=90).t(0,.32,.87)])
@r_
def hrncirna(s): r=nah(s); return spoj([pec(s).t(-.75,0,-.5),D('Table_Large',1.05,-.55,ry=90,m=.42,cil=300),D('Stool',.35,.55,vys=.4),kotouc_v(.28,.06,.5,'#c9b8a4','wood').t(.95,0,.55),kotouc(.28,'#c9b8a4',.56,'wood',12).t(.95,0,.55),tram([.95,0,.55],[.95,.5,.55],.1),D('Vase_2',.95,.55,.56,vys=.3,cil=200).barva('#c08a6a')]+[D(['Vase_2','Vase_4','Pot_1'][i%3],1.05+(i%2-.5)*.3,-1.0+i*.24,.42,vys=.3,cil=180).barva('#c79a7c') for i in range(4)]+[D('Pot_1',-.1,.75,vys=.4,cil=220).barva('#c08a6a')])
@r_
def pristav(s):
    L=[]; r=nah(s)
    for i in range(9): L.append(v('Floor_WoodDark').t(m=[1.1,1,.30]).barva(np.ones(3)*(.8+r.rand()*.5)).t(0,.52,-2.4+i*.6))
    for z in (-2.4,-.6,1.2,2.6):
        for x in (-1.05,1.05): L.append(kmen([x,-.9,z],[x,1.05,z],.22))
    L+=[tram([x,.42,-2.7],[x,.42,2.8],.16) for x in (-.9,.9)]+[lodka(.3).t(ry=90).t(-2.3,-.12,.2,m=[.8,.75,.78]).barva('#b8a18c'),D('Barrel',.65,-1.9,.55,vys=.8),D('Crate_Wooden',.6,-1.0,.55,vys=.55,ry=12),D('Rope_1',-.5,1.9,.56,m=.6),D('Lantern_Wall',1.05,2.6,1.05,vys=.42),lan([[-1.05,.95,1.2],[-1.75,.55,1.4]],.04,pr=.15),plocha(([1.25,1.5,-1.9],[1.25,1.5,-.2],[1.3,.55,-.2],[1.3,.55,-1.9]),'#8f8f7c','cloth',5,3),tram([1.2,.4,-2.0],[1.2,1.6,-2.0],.09),tram([1.2,.4,-.1],[1.2,1.6,-.1],.09)]
    return spoj(L)
@r_
def sopka(s):
    """Kráter: strmý kužel ze ztuhlé lávy, uvnitř žhavé jezírko a dva praménky po svahu."""
    R,h=3.3,2.5
    def H(q,a):
        n=(.16*math.sin(a*5+s)+.10*math.sin(a*11+q*4+s))*min(1,q*2)
        if q<.24: return h*.62
        if q<.36: return h*(.62+.38*((q-.24)/.12)**.7)+n*.6
        return h*max(0,(1-(q-.36)/.64))**1.35+n*(1.25-q)-(2.0*max(0,q-.98)/.2)
    Q=[.12,.24,.27,.31,.36,.42,.5,.6,.7,.8,.9,1.0,1.18]; na=40; X=[[0,H(0,0),0]];U=[[0,0]];C=[hexc('#2a2627')];I=[]; b=hexc('#6a6262')
    for q in Q:
        for i in range(na+1): a=i/na*2*math.pi; r=R*q*(1+.05*math.sin(a*3+s)); X.append([math.cos(a)*r,H(q,a),math.sin(a)*r]); U.append([a*R*.45,q*R*.6]); C.append(b*(.45 if q<.33 else .85+.25*math.sin(a*7+q*9+s)))
    for i in range(na): I.append([0,i+2,i+1])
    for j in range(len(Q)-1):
        for i in range(na): k=1+j*(na+1)+i; I+=[[k,k+1,k+na+1],[k+1,k+na+2,k+na+1]]
    X=np.array(X,np.float32); n_=len(X); g=normaly(G(X,np.zeros_like(X),np.array(U,np.float32),np.full(n_,LAY.index('rocks'),np.int16),np.array(C,np.float32),np.zeros(n_,np.uint8),np.array(I,np.int32)))
    def pramen_(a0,do,w0):
        X=[];U=[];C=[];I=[]; m=16
        for j in range(m+1):
            t_=j/m; q=.25+(do-.25)*t_; a=a0+.16*math.sin(t_*7+a0); w=(w0*(1-.55*t_))/(R*q)
            for e in (-1,0,1): X.append([math.cos(a+e*w)*R*q*(1+.05*math.sin((a+e*w)*3+s)),H(q,a+e*w)+(.075 if e==0 else -.02),math.sin(a+e*w)*R*q*(1+.05*math.sin((a+e*w)*3+s))]); U.append([e*.2,t_*2]); C.append(np.array(hexc('#f0802c' if e==0 else '#8a2c14'))*(1-.45*t_))
        for j in range(m):
            for e in (0,1): k=j*3+e; I+=[[k,k+1,k+3],[k+1,k+4,k+3]]
        X=np.array(X,np.float32); c_=len(X); g=normaly(G(X,np.zeros_like(X),np.array(U,np.float32),np.full(c_,LAY.index('plaster'),np.int16),np.array(C,np.float32),np.full(c_,4,np.uint8),np.array(I,np.int32)))
        if g.N[:,1].mean()<0: g.I=g.I[:,::-1].copy(); g=normaly(g)
        return g
    r=nah(s); L=[g,kotouc(R*.285,'#e8742a',h*.68,'plaster',22,s,f=4),kotouc(R*.15,'#ffb04a',h*.68+.02,'plaster',14,s+2,f=4),pramen_(1.25,.95,.24),pramen_(2.7,.78,.17)]
    for i in range(9): a=i/9*6.28+.3; q=.37+.02*r.rand(); L.append(P(SKALA[i%4],math.cos(a)*R*q,math.sin(a)*R*q,H(q,a)-.12,ry=r.rand()*360,m=.13+.10*r.rand(),cil=160).barva('#6f6868'))
    for i in range(6): a=r.rand()*6.28; q=.85+.25*r.rand(); L.append(P(SKALA[i%4],math.cos(a)*R*q,math.sin(a)*R*q,-.2,ry=r.rand()*360,m=.3+.2*r.rand(),cil=160).barva('#6f6868'))
    return spoj(L)
def tulen(l,c,s,hl=1):
    """Ležící tuleň: hladké vřetenovité tělo, zvednutá hlava, ploutve. Žádný volný model s vhodnou licencí se nenašel."""
    # z podél těla: (z, y středu, šířka, výška)
    T_=[(-1.02,.09,.03,.03),(-.96,.10,.10,.07),(-.80,.14,.17,.13),(-.55,.21,.26,.21),(-.25,.27,.335,.27),(.05,.29,.35,.29),(.32,.29+.02*hl,.31,.28),(.52,.31+.07*hl,.245,.24),(.67,.35+.14*hl,.19,.20),(.79,.38+.21*hl,.165,.175),(.90,.40+.24*hl,.155,.155),(1.00,.39+.245*hl,.125,.12),(1.08,.375+.24*hl,.088,.08),(1.13,.37+.235*hl,.035,.035)]
    na=14; X=[];U=[];C=[];I=[]; b=np.array(hexc(c))
    for z,y,w,h in T_:
        for i in range(na): a=i/na*2*math.pi; X.append([math.cos(a)*w,max(.0,y+math.sin(a)*h),z]); U.append([i/na*1.5,z]); f=math.sin(a); C.append(b*(1.18 if f<-.2 else .92+.10*math.sin(a*6+z*13+s)*math.cos(z*17+a*3)))
    for j in range(len(T_)-1):
        for i in range(na): q=j*na+i; w=j*na+(i+1)%na; I+=[[q,w,q+na],[w,w+na,q+na]]
    X=np.array(X,np.float32); n_=len(X); g=normaly(G(X,np.zeros_like(X),np.array(U,np.float32),np.full(n_,LAY.index('plaster'),np.int16),np.array(C,np.float32),np.zeros(n_,np.uint8),np.array(I,np.int32)))
    if (g.N*(X-np.array([0,.28,0])))[:,:2].sum()<0: g.I=g.I[:,::-1].copy(); g=normaly(g)
    def plout(p,sm,d,sir,c_):
        p=np.array(p,float); sm=np.array(sm,float); sm/=np.linalg.norm(sm); bo=np.cross([0,1,0],sm); return plocha((p-bo*sir*.5,p+bo*sir*.5,p+sm*d+bo*sir*.30,p+sm*d-bo*sir*.42,lambda u,w:np.array([0,-.03*w+.035*math.sin(u*math.pi),0])),c_,'plaster',4,4)
    tm='#%02x%02x%02x'%tuple(int(int(c[i:i+2],16)*.8) for i in (1,3,5)); e=1; y=T_[10][1]
    L=[g]+[plout([x*.28,.13,.34],[x*1.0,-.12,-.55],.36,.20,tm) for x in (-1,1)]+[plout([x*.05,.10,-.94],[x*.42,-.02,-1],.30,.17,tm) for x in (-1,1)]
    kul=lambda x,y,z,r,cc:P('Pebble_Round_1',x,z,y-r,sir=r*2,cil=60).natri(cc)
    L+=[kul(x*.115,y+.075,.985,.024,'#0c0d0f') for x in (-1,1)]+[kul(0,y+.03,1.125,.028,'#141416')]
    return spoj(L).t(m=l)
@r_
def tuleni(s):
    r=nah(s); L=[tulen(*q[:4]).t(ry=q[4]).t(q[1+4],q[7],q[6]) for q in [(1.15,'#7d858a',1,1,-20,-1.7,.9,0),(1.35,'#5f666c',2,1.25,38,.5,1.3,0),(1.0,'#8f8a80',3,.15,100,2.0,-.4,0),(1.1,'#6e757a',4,.1,205,-.4,-1.3,0),(.62,'#c9c5ba',5,.9,10,2.4,1.5,0)]]
    for i,(x,z,m) in enumerate([(-3.1,-.6,.62),(-2.5,-1.7,.45),(1.0,-2.3,.55),(3.3,.6,.4),(-1.0,2.6,.3),(3.0,-1.7,.5)]): L.append(P(SKALA[i%4],x,z,-.2,ry=i*70,m=m).barva('#a3a39c'))
    return spoj(L)
@r_
def zahrada(s):
    r=nah(s); L=[]
    for x,z in ((-1.7,-1.6),(1.7,-1.6),(-1.7,1.6),(1.7,1.6)): L.append(hriz(2.2,1.5).t(x,0,z)); L+=[P(['Flower_3_Group','Flower_4_Group','Plant_7','Plant_1'][int(x>0)+2*int(z>0)],x-.8+i*.4,z-.35+j*.7,.2,ry=r.rand()*360,sir=.45,cil=110).priz(1,['leaves','flowers']) for i in range(5) for j in range(2)]
    L+=[P('CommonTree_2',0,0,ry=30,vys=2.5,cil=700).natri('#64753f',['m_oval','m_round','m_small','m_birch']).priz(1,['m_oval','m_round','m_small','m_birch']),D('Bench',0,2.6,m=.55)]+[plotk(x,z,ry,.0+1) for x,z,ry in ()]
    return spoj(L+[kruhk(.6,.32,.26,s)])
@r_
def b_vychod(s): return spoj([Tn('props/ladder_wood',0,0,vys=3.5,cil=300),kruhk(1.0,.6,.4,s,'#9a9da0'),lan([[.35,3.5,0],[.45,.3,.3]],.04)])
@r_
def b_sestup(s): return spoj([kruhk(1.2,.62,.45,s,'#8f9296'),kotouc(1.12,'#050607',.06,'plaster',16),tram([-.35,.1,.9],[-.35,1.45,.55],.09),tram([.35,.1,.9],[.35,1.45,.55],.09)]+[tram([-.4,.35+i*.3,.84-i*.08],[.4,.35+i*.3,.84-i*.08],.06) for i in range(4)])
@r_
def b_srdceZ(s): return spoj([krys('#d8903e',s,2.9,8,1.0).priz(4),kruhk(1.35,.6,.5,s,'#7d7f84'),P('Rock_Medium_1',0,0,-.7,sir=2.4,cil=342).barva('#8b8d92')])
@r_
def b_malby(s):
    r=nah(s); L=[P('Rock_Big_2',0,-.1,-.1,m=[.46,.5,.12],cil=700).barva('#a7a19a')]
    from mathutils.bvhtree import BVHTree; g=L[0]; bv=BVHTree.FromPolygons(g.P.tolist(),g.I.tolist())
    def pr(x,y): h=bv.ray_cast((x,y,3),(0,0,-1))[0]; return [x,y,(h[2] if h else 0)+.012]
    def cara(b,t=.045,c='#8c4630'):
        for p,q in zip(b[:-1],b[1:]):
            for i in range(3): e=[pr(*[p[j]+(q[j]-p[j])*(i+k)/3 for j in (0,1)]) for k in (0,1)]; L.append(tram(e[0],e[1],t).natri(c).na('plaster',.5,c=c))
    for x,y,k,c in ((-.6,1.05,1,'#8c4630'),(.35,1.3,-1,'#3b322c'),(.1,.62,1,'#a5653a')):
        cara([[x-.28*k,y],[x,y+.05],[x+.26*k,y+.02],[x+.38*k,y+.17]],.07,c); [cara([[x+d*k,y],[x+d*k*1.1,y-.24]],.035,c) for d in (-.26,-.16,.16,.25)]; cara([[x+.38*k,y+.17],[x+.33*k,y+.33]],.03,c); cara([[x+.38*k,y+.17],[x+.5*k,y+.32]],.03,c)
    return spoj(L)
@r_
def b_zila(s): return zila_('#c07a4e',s,((0,0,1.0,1),(.35,.4,.45,1)))
@r_
def b_svithouby(s): return spoj([Tn('props/mushrooms_grey',0,0,sir=.8,cil=400).natri('#7fc9bd').priz(4),Tn('props/mushrooms_grey',.35,-.25,sir=.45,ry=120,cil=250).natri('#8fd0a8').priz(4)])
@r_
def naves(s): return spoj([tram([-1,.1,-.4],[1.2,.35,.5],.16,'#8f8074'),tram([-.7,-.1,.7],[.9,.45,-.6],.14,'#8f8074'),P('Rock_Medium_2',.2,.1,-.45,sir=1.6),P('Rock_Medium_4',-.5,.4,-.3,sir=.8),Tn('props/branches',.1,.2,.25,m=1.0,cil=350)])
@r_
def dira(s): return spoj([Tn('props/plank_pile',0,.2,m=.9),tram([-1.0,0,-.5],[.4,1.6,.1],.13,'#8a7a6e'),tram([.9,0,-.4],[-.2,1.3,.2],.12,'#8a7a6e'),P('Rock_Medium_3',.9,.4,-.1,sir=.6),P('Rock_Medium_1',-.8,.5,-.1,sir=.5)])
@r_
def branka(s): return spoj([tram([-1.25,0,0],[-1.2,2.3,0],.16),tram([1.25,0,0],[1.2,2.3,0],.16),tram([-1.45,2.2,0],[1.45,2.2,0],.15),plocha(([-.9,2.15,.02],[-.45,2.15,.02],[-.45,1.55,.05],[-.9,1.62,.05]),'#a9634f','cloth',3,3),plocha(([.4,2.15,.02],[.85,2.15,.02],[.85,1.6,.05],[.4,1.52,.05]),'#7f979c','cloth',3,3)])
@r_
def lahev(s): return D('Bottle_1',vys=.34,cil=200).t(rz=78).t(0,.08,0)
def pyt(k,s=1): return k
def I_(f,k): R[k]=f; return f
Zk=lambda *a: spoj(list(a))
def nast(k):
    """Nástroje do ruky i jako věc na zemi: délka 1, úchop dole."""
    if k=='sekera': g=T('props/axe',420).t(rx=-90); g=nasad(g); a,b=g.rozmer(); return g
    if k=='krumpac': return nasad(w_('Pickaxe_Bronze',400))
vz=lambda g,h,**q: nasad(g,vys=h,**q)
def nastoj(g):
    """Nejdelší osu postaví svisle; těžší konec (hlavu) nahoru."""
    a,b=g.rozmer(); d=b-a; o=int(d.argmax()); 
    if o==0: g=g.t(rz=90)
    elif o==2: g=g.t(rx=-90)
    a,b=g.rozmer(); y=(g.P[:,1]-a[1])/(b[1]-a[1]); s_=lambda q:np.ptp(g.P[q][:,[0,2]],axis=0).max() if q.any() else 0
    if s_(y<.3)>s_(y>.7): g=g.t(rx=180)
    return nasad(g)
SEK=lambda:nastoj(T('props/axe',420)); KRU=lambda:nastoj(w_('Pickaxe_Bronze',420)).barva('#c4c4c4'); 
def lopata_(): return spoj([kmen([0,0,0],[0,1.25,0],.07,'#c9b49c'),tram([-.13,0,0],[.13,0,0],.07),plocha(([-.15,1.2,0],[.15,1.2,0],[.13,1.62,.05],[-.13,1.62,.05],lambda u,w1:np.array([0,0,-.05*math.sin(u*math.pi)])),'#8f9496','metal',3,3)])
def kladivo_(): return spoj([kmen([0,0,0],[0,.8,0],.07,'#c9b49c'),nasad(v('Prop_Brick1'),0,.72,0,m=1).na('plaster',.5,c='#9a9ea0').t(0,0,0) if False else tram([-.2,.82,0],[.2,.82,0],.17,'#8f9496').na('plaster',.5,c='#9a9ea0')])
def luk_(): return spoj([lan([[0,0,0],[0,1.3,0]],.012,'#d8d0bc',m=1)]+[kmen([.24*math.sin(a/8*math.pi),1.3*a/8,0],[.24*math.sin((a+1)/8*math.pi),1.3*(a+1)/8,0],.045-.002*abs(a-3.5),'#b98f6c') for a in range(8)])
def sipy_(p=5): r=nah(3); return spoj([x for i in range(p) for x in (kmen([(i-p/2)*.09,0,(i%2)*.05],[(i-p/2)*.09+.02,.95,(i%2)*.05],.018,'#d8c4a4'),plocha(([(i-p/2)*.09-.03,.95,(i%2)*.05],[(i-p/2)*.09+.06,.95,(i%2)*.05],[(i-p/2)*.09+.06,.80,(i%2)*.05],[(i-p/2)*.09-.03,.80,(i%2)*.05]),'#b86a55','plaster',1,1))])
def ostep_(): return spoj([kmen([0,0,0],[0,1.5,0],.05,'#c9b49c'),krys('#c3c8ca',1,.32,1,.1).t(0,1.46,0,m=[.6,1,.35]).na('plaster',.5,c='#b9bec0')])
def prut_(): g=zjednodus(gt('fishing_rod'),.32); return nasad(g).barva('#cfc6ba')
def jabl(g):
    g=g.kopie(); q=g.L==8; r=np.sin(np.floor(g.P[:,0]*9)*7.1+np.floor(g.P[:,2]*9)*3.3)>.35; g.C[q]=np.where(r[q][:,None],hexc('#a9a04c'),hexc('#b0432e')); return g
def skener_(): return spoj([Tn('props/lantern',0,0,vys=.7,cil=300),krys('#5fb8c4',2,.24,1,.05).priz(4).t(0,.75,0)])
def poch_(h,m): return spoj([kmen([0,0,0],[0,h,0],.10*m),kotouc_v(.10*m,.16*m,h-.05,'#77787a','plaster',8),*[kmen([.13*m*math.cos(a),h-.02,.13*m*math.sin(a)],[.17*m*math.cos(a),h+.22*m,.17*m*math.sin(a)],.03*m).na('plaster',.5,c='#66686b') for a in np.linspace(0,6.28,7)[:-1]],kopec(.12*m,.12*m,'pathrocks','#3a2d26',1,2,8).t(0,h+.08*m,0)])
def boty_(): 
    g=nacti(VZ+'/city/assets/characters/modular_outfits/parts/Male_Ranger_Feet_Boots.gltf'); return zjednodus(g,.16)
IK={
'v_jidlo':lambda s:Zk(D('Table_Plate',vys=.05,m=None),jabl(D('FarmCrate_Apple',0,0,vys=.5,cil=700))),
'v_pokrm':lambda s:Zk(Tn('props/bowl',0,0,vys=.42,cil=300),kotouc(.60,'#a8683e',.33,n_=14,f=0),D('Table_Spoon',.35,.1,.42,m=2.2,cil=120)),
'v_byliny':lambda s:Zk(*[P('Flower_%d_Single'%(1+i%4),-.45+i*.3,.1*(i%2),ry=i*70,vys=1.3+.1*(i%3),cil=160) for i in range(4)],P('Fern_1',0,-.1,sir=1.0,cil=120).natri('#6f7f45',['leaves'])),
'v_drevo':lambda s:polena(0,0,3,3,4,1.3).t(0,0,0,m=1.35),
'v_kamen':lambda s:Zk(P('Rock_Medium_1',-.25,-.1,vys=1.0),P('Rock_Medium_3',.5,.2,vys=.6),P('Rock_Medium_4',.05,.5,vys=.45)),
'v_vlna':lambda s:Zk(kopec(.6,.62,'plaster','#ddd6c6',1,5,14,2.6),kopec(.5,.55,'plaster','#cfc6b2',2,5,14,2.6).t(.42,.0,.42),lan([[-.6,.05,.5],[.3,.05,.85]],.05,'#ddd6c6'),kopec(.42,.42,'plaster','#c9beaa',3,5,14,2.6).t(-.3,.52,.0)),
'v_zelezo':lambda s:Zk(*[tram([-.45+q*.1,.12+j*.2,(i-.5)*.36],[.45-q*.1,.12+j*.2,(i-.5)*.36],.26).na('plaster',.5,c='#8b9296') for j,(q,m_) in enumerate(((0,2),(1,1))) for i in range(m_)]),
'v_sekera':lambda s:vz(SEK(),1.7).t(rz=-18),'v_sekera2':lambda s:Zk(vz(SEK(),1.85).t(rz=-18),vz(SEK(),1.85).t(ry=180).t(rz=14)),
'v_prut':lambda s:prut_(),'v_semena':lambda s:Zk(D('Pouch_Large',0,0,vys=1.0),*[P('Pebble_Round_1',.5*math.cos(i),.5+.25*math.sin(i*3),vys=.09,cil=30).natri('#c9a35f') for i in range(8)]),
'v_kos':lambda s:Zk(Tn('props/basket_lidded',0,0,sir=1.5,cil=700)),'v_kladivo':lambda s:vz(kladivo_(),1.6).t(rz=-18),
'v_pistala':lambda s:Zk(kmen([-.75,.25,0],[.75,1.35,0],.15,'#d0ab84'),*[kotouc(.045,'#201813',0,n_=8).t(rx=90).t(-.2+i*.19,.67+i*.139,.088) for i in range(5)]),
'v_pochoden':lambda s:poch_(1.35,1.4).t(rz=-14),
'v_hul':lambda s:Zk(kmen([-.35,0,0],[.25,1.9,0],.09,'#b99f86'),D('Rope_1',.05,0,1.05,m=.12,cil=120)),
'v_boty':lambda s:vz(boty_(),1.15,ry=35).barva('#c0a088'),'v_batoh':lambda s:Zk(Tn('props/satchel',0,0,vys=1.3,cil=800)),
'v_sit':lambda s:Zk(*[lan([[-.9,1.55-i*.24,0],[.9,1.55-i*.24,0]],.025,pr=.12) for i in range(6)],*[lan([[-.9+i*.3,1.55,0],[-.9+i*.3,.25,0]],.025,m=2) for i in range(7)],tram([-1,1.6,0],[1,1.6,0],.08)),
'v_lucerna':lambda s:Tn('props/lantern',0,0,vys=1.8,cil=700),'v_macky':lambda s:Zk(D('Chain_Coil',0,0,sir=1.4,cil=700)),'v_lano':lambda s:nasad(zjednodus(gt('rope_bundle_A'),.7),sir=1.9).t(rx=-55).t(0,.55,0),
'v_plast':lambda s:Zk(D('Peg_Rack',0,-.1,1.55,m=.8,cil=250),plocha(([-.42,1.6,0],[.42,1.6,0],[.85,.1,.1],[-.85,.1,.1],lambda u,w1:np.array([0,0,.16*math.sin(u*14)*w1+.1*math.sin(u*3.14)])),'#7f6a5c','plaster',14,6)),
'v_lopata':lambda s:vz(lopata_(),1.9).t(rx=0).t(rz=-16),'v_mech':lambda s:Zk(D('Workbench',m=.0001) if False else kopec(.6,.5,'plaster','#8f6a50',1,4,12,2.4),tram([-.4,.45,-.3],[.6,1.3,0],.07),kmen([.5,.2,0],[1.0,.12,0],.09)),
'v_ryba':lambda s:ryba(1.7,'#93a9ae').t(0,.6,0,rz=-10),'v_houby':lambda s:Zk(P('Mushroom_Common',0,0,vys=1.2,cil=500),P('Mushroom_RedCap',.6,.3,vys=.7,cil=400)),
'v_med':lambda s:Zk(D('Pot_1',0,0,vys=1.0,cil=400),kotouc(.36,'#d89a34',.9,n_=12,f=0),D('Table_Spoon',.1,0,.7,m=3,cil=120).t(0,0,0)),
'v_hlina':lambda s:Zk(kopec(.75,.8,'rocks','#b98468',2,4,12,2.2),P('Rock_Medium_3',.55,.35,sir=.6).natri('#b47e62')),
'v_louc':lambda s:Zk(vz(gt('torch'),1.75).barva('#c8bcae'),kopec(.13,.45,'plaster','#f0a040',1,3,8,1.2).priz(4).t(0,1.68,0)).t(rz=-12),
'v_darek':lambda s:Zk(D('Crate_Wooden',0,0,vys=.85,cil=400),tram([-.5,.88,0],[.5,.88,0],.10,'#c26a55').na('plaster',.5,c='#b0604e'),tram([0,.88,-.5],[0,.88,.5],.10,'#c26a55').na('plaster',.5,c='#b0604e'),kopec(.2,.2,'plaster','#b0604e',1,3,8).t(0,.9,0)),
'v_podkovy':lambda s:Zk(*[kmen([x+.42*math.cos(a),.62+.5*math.sin(a),z],[x+.42*math.cos(a+.45),.62+.5*math.sin(a+.45),z],.11).na('plaster',.5,c='#848b90') for x,z in ((-.15,0),(.25,.12)) for a in np.linspace(-.9,3.6,11)]),
'v_hacky':lambda s:Zk(*[kmen([x+.2*math.cos(a),.45+.2*math.sin(a),0],[x+.2*math.cos(a+.5),.45+.2*math.sin(a+.5),0],.05).na('plaster',.5,c='#8f969a') for x in (-.1,.55) for a in np.linspace(-3.1,-.4,6)],*[kmen([x+.2,.45,0],[x+.2,1.4,0],.05).na('plaster',.5,c='#8f969a') for x in (-.1,.55)]),
'v_zvonek':lambda s:Zk(*[kotouc_v(r,.2,y,'#b8a060','metal') for r,y in ((.5,.15),(.42,.32),(.34,.49),(.27,.66),(.19,.82))],kotouc_v(.07,.25,1.0,'#b8a060','metal',8),P('Pebble_Round_1',0,0,.02,vys=.2,cil=40)),
'v_kotlik':lambda s:D('Cauldron',0,0,vys=1.3,cil=700),'v_deka':lambda s:Zk(*[D('Bed_Twin1',m=.0001) if False else kmen([-.6,.24+.36*j,z],[.6,.24+.36*j,z],.46).na('cloth',.8,c=c) for j,z,c in ((0,-.24,'#a87f6c'),(0,.24,'#8a9a96'),(1,0,'#b8a67e'))]),
'v_plachta':lambda s:Zk(kmen([0,0,0],[0,1.95,0],.09),tram([-.75,1.75,.05],[.75,1.75,.05],.07),plocha(([-.7,1.72,.08],[.7,1.72,.08],[.75,.4,.08],[-.75,.4,.08],lambda u,w1:np.array([0,0,.3*math.sin(u*3.14)*math.sin(w1*2.8)])),'#b0705c','plaster')),
'v_dzban':lambda s:D('Vase_4',0,0,vys=1.45,cil=600).barva('#c09478'),'v_lampa2':lambda s:Zk(Tn('props/bowl',0,0,.1,vys=.45,cil=300).barva('#c09478'),kopec(.12,.4,'plaster','#f0b050',1,3,8,1.2).priz(4).t(.2,.5,0)),
'v_maso':lambda s:Zk(kopec(.32,.4,'rocks','#a8604c',1,4,12,2.5).t(0,.1,0),kmen([.1,.3,0],[.5,.62,0],.09).natri('#d8cfba')),'v_kuze':lambda s:plocha(([-.4,1.0,0],[.4,1.0,0],[.46,.1,.05],[-.46,.1,.05],lambda u,w1:np.array([.06*math.sin(w1*9)*(u-.5)*2,.05*math.sin(u*9),.05*math.sin(u*6)])),'#a0785c','plaster',8,8),
'v_krystal':lambda s:krys('#5fb8c4',2,1.0,4,.25).priz(4),'v_sipy':lambda s:sipy_(5).t(m=1.2),'v_krumpac':lambda s:vz(KRU(),1.2).t(rz=-12),'v_ostep':lambda s:vz(ostep_(),1.2).t(rz=-18),'v_luk':lambda s:vz(luk_(),1.15),
'v_kozich':lambda s:plocha(([-.3,1.0,0],[.3,1.0,0],[.46,.05,.05],[-.46,.05,.05],lambda u,w1:np.array([0,0,.16*math.sin(u*3.14)+.03*math.sin(u*25)])),'#8f7a66','thatch',12,6,m=1.),'v_skener':lambda s:skener_(),
'truhlaZ':lambda s:D('Chest_Wood',vys=.68,cil=500),'plotek':lambda s:nasad(plot(s),0,-.05,0,m=1.1),'sip':lambda s:sipy_(1).t(.045,0,0).t(rx=90).t(0,.05,-.45),
'p_postel':lambda s:(lambda g:nasad(g,m=[1.0/(g.rozmer()[1]-g.rozmer()[0])[0],1/1.9,1.85/(g.rozmer()[1]-g.rozmer()[0])[2]]))(w_('Bed_Twin1',900)),'p_truhla':lambda s:D('Chest_Wood',vys=.72,cil=600),
'p_stul':lambda s:Zk(D('Table_Large',0,-.05,sir=1.35,cil=400).t(0,0,0,m=[.9,1.6,1.3]) if False else stul_(),D('Mug',.25,-.1,.74,vys=.13,cil=120),D('Table_Plate',-.2,0,.74,sir=.24,cil=100),D('Candle_1',0,-.2,.74,vys=.16,cil=90)),
'p_police':lambda s:Zk(D('Shelf_Simple',0,0,.55,sir=1.0,cil=260),D('Shelf_Simple',0,0,1.25,sir=1.0,cil=260),D('BookGroup_Small_1',-.2,.03,1.45,vys=.22,cil=160),D('Pot_1',.25,.03,.75,vys=.22,cil=160),D('Bottle_1',.05,.03,.75,vys=.24,cil=120),D('Vase_2',.28,.03,1.45,vys=.22,cil=140)),
'p_stav':lambda s:stav(),'p_koberec':lambda s:Zk(plocha(([-1,.03,-.6],[1,.03,-.6],[1,.03,.6],[-1,.03,.6]),'#b0847a','cloth',4,3,m=.7,oboje=False)),'p_lampa':lambda s:Zk(tram([0,.03,0],[0,1.02,0],.075,'#8f7a66'),tram([-.20,.04,0],[.20,.04,0],.07,'#8f7a66'),tram([0,.045,-.20],[0,.045,.20],.07,'#8f7a66'),kotouc_v(.15,.045,1.0,'#8f7a66','wood',12),kotouc(.15,'#8f7a66',1.045,'wood',12),Tn('props/lantern',0,0,1.04,vys=.46,cil=420)),
'p_krb':lambda s:krb_(s),
'zila':lambda s:R['b_zila'](s),'svithouby':lambda s:R['b_svithouby'](s),'krystalB':lambda s:svitk(['#5fb8c4','#9a86c4','#6fb48c'][s%3],s,1.6,6,.62,False),'b_krystalB':lambda s:svitk('#5fb8c4',s,1.6,6,.62,False),
'b_sloupek':lambda s:Tn('props/stalagmite_cluster_a',0,0,-.15,vys=2.6,cil=700).barva('#a9abad'),'sloupek':lambda s:Tn('props/stalagmite_cluster_a',0,0,-.15,vys=2.6,cil=700).barva('#a9abad'),
'kosti':lambda s:Zk(Tn('props/ribcage',0,0,sir=.9,cil=500).barva('#cfc8b4'),Tn('props/skull_a',0,.85,vys=.28,ry=20,cil=300).barva('#cfc8b4'),Tn('props/bone_a',.3,.5,m=1,cil=200).barva('#cfc8b4')),
'zvonky':lambda s:Zk(*[krys(c,s+i,h,3,.25).priz(4).t(x,0,.05*i) for i,(x,h,c) in enumerate(((-.95,1.1,'#8fb8c8'),(-.3,1.7,'#a8c8d0'),(.35,2.0,'#8fb8c8'),(.95,1.3,'#b8d0d0')))],kamzed([(-1.1,0),(1.1,0)],.25,s,.35,'#8f949a')),
'tabor2':lambda s:Zk(ohnp(.45,s,4),D('Bag',1.2,.3,vys=.5),Tn('props/satchel',.9,-.45,vys=.35,cil=300),kmen([-1.35,.12,-.5],[-.8,.12,.7],.24),plocha(([1.15,.05,-.6],[1.9,.05,-.6],[1.9,.05,.9],[1.15,.05,.9],lambda u,w1:np.array([0,.03*math.sin(u*9+w1*7),0])),'#8f7a68','cloth',5,6,oboje=False)),
'pramen2':lambda s:Zk(kruhk(1.35,.5,.28,s,'#8f949a'),kotouc(1.3,'#4f7f8c',.10)),
'kamenK':lambda s:Tn('props/standing_stone_slender',0,0,-.25,vys=2.7,cil=500),'kamenL':lambda s:Zk(P('Rock_Medium_2',0,0,-.15,sir=2.0),P('Rock_Medium_4',.7,.35,-.1,sir=.7)),
'kruh':lambda s:Zk(*[Tn('props/'+['standing_stone_broad','standing_stone_slender'][i%2],2.0*math.cos(a),2.0*math.sin(a),-.25,ry=90-math.degrees(a),vys=1.5+(i*3%4)*.13,cil=260) for i,a in enumerate(np.linspace(0,2*math.pi,8)[:-1])],kotouc(1.0,'#8f9088',.03,'pathrocks',14)),
'vez':lambda s:vez_(s),'mlyn':lambda s:mlyn_(s),
'kostra':lambda s:Zk(Tn('props/giant_ribs',0,0,-.1,cil=982).t(ry=90,m=[1.25,1.35,.8]).na('plaster',.4,c='#b9b19b'),Tn('props/skull_a',4.7,0,-.1,vys=1.7,ry=70,cil=344).na('plaster',.4,c='#b9b19b'),*[P('Rock_Medium_1',-2.6-i*.55,.1*i,-.05,vys=.42-.08*i,cil=100).natri('#c9c2ae') for i in range(4)]),
'tabor':lambda s:Zk(stan(0).t(-1.4,0,-.3,ry=25,m=.72),ohnp(.55,s,5).t(1.6,0,.7),D('Crate_Wooden',2.5,-.9,vys=.55),D('Bag',1.9,-1.2,vys=.5),kmen([.6,.15,1.6],[1.9,.15,2.0],.27)),
'socha':lambda s:Zk(Tn('props/statue_stag_plinth',0,0,-.1,vys=3.4,cil=2000).barva('#b9bab2')),
}
def stul_():
    g=w_('Table_Large',400); a,b=g.rozmer(); d=b-a; g=nasad(g) if d[0]>=d[2] else nasad(g.t(ry=90)); a,b=g.rozmer(); d=b-a; return Zk(g.t(m=[1.2/d[0],.74/d[1],.72/d[2]]),D('Stool',0,-.62,vys=.44,cil=160),D('Stool',.25,.52,vys=.44,cil=160) if False else D('Stool',-.3,-.68,vys=.44,cil=160) if False else None)
def krb_(s):
    st=lambda *a,**k:kamzed(*a,**k); L=[kamzed([(-.72,0),(-.72,.02)],.5,s,.42)]
    for j in range(4): L+=[kamzed([(-.66,-.05),(-.62,.1)],.34,s+j,.40).t(0,j*.24,0),kamzed([(.62,-.05),(.66,.1)],.34,s+j+9,.40).t(0,j*.24,0)]
    L+=[prkna(1.2,1.05,0,0,-.18,0).na('stone',.5,c='#6a6460'),tram([-.95,1.10,.06],[.95,1.10,.06],.26),v('Prop_Chimney2').t(0,1.1,-.05,m=[.85,.55,.42]),kruhk(.3,.2,.14,s).t(0,0,.12),ohnp(.27,s,4).t(0,.02,.12),D('Candle_2',-.6,.05,1.23,vys=.2,cil=90),D('Vase_2',.55,.05,1.23,vys=.26,cil=140)]
    return spoj(L)
def vez_(s):
    L=[]
    for x in (-1.2,1.2):
        for z in (-1.2,1.2): L.append(kmen([x*1.15,0,z*1.15],[x*.9,5.0,z*.9],.24))
    for y in (1.4,3.1):
        f=1.15-.05*y
        for a,b in (((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1))): L+=[tram([a[0]*1.2*f,y,a[1]*1.2*f],[b[0]*1.2*f,y,b[1]*1.2*f],.13),tram([a[0]*1.2*f,y-1.2,a[1]*1.2*f],[b[0]*1.2*(f-.03),y+.2,b[1]*1.2*(f-.03)],.09)]
    L+=[v('Floor_WoodDark').t(0,4.95,0,m=[1.42,1,1.42])]
    for ry in (0,90,180,270): L.append(zjed('Balcony_Simple_Straight',200).t(m=[1.35,.9,1]).t(0,4.95,1.32).t(ry=ry))
    L+=[tram([x,4.95,z],[x,6.5,z],.13) for x in (-1.2,1.2) for z in (-1.2,1.2)]+[strecha(2.4,3.1,1.1,6.35,s,pr=.35),Tn('props/ladder_wood',0,1.35,0,vys=5.2,cil=300).t(0,0,0),kruhk(1.5,.45,.3,s,m=9)]
    return spoj(L)
def mlyn_(s):
    L=[bouda(2.9,2.7,2.35,1.4,s,(-.3,.85,1.8),'#c9b8a4','thatch'),kamzed([(-1.45,1.35),(-1.45,-1.35),(1.45,-1.35),(1.45,1.35)],.7,s,.55,mez=lambda x,z:z>1 and x<.6),dvere(-.3,1.42,'Door_1_Flat',hs=.82),ven(sklo(v('Window_Thin_Flat1'))).t(.85,0,1.42,m=.72)]
    cx,cy=2.05,1.35; m_=10
    for i in range(m_):
        a=i/m_*2*math.pi; b=(i+1)/m_*2*math.pi; p=lambda q,r,x:[x,cy+math.sin(q)*r,math.cos(q)*r]
        for x in (cx-.28,cx+.28): L+=[tram(p(a,1.3,x),p(b,1.3,x),.10),tram([x,cy,0],p(a,1.3,x),.07)]
        L.append(plocha((p(a,1.12,cx-.32),p(a,1.12,cx+.32),p(a,1.48,cx+.32),p(a,1.48,cx-.32)),'#c4ae98','wood',1,1))
    L+=[kmen([1.3,cy,0],[2.75,cy,0],.22),D('Bag',1.0,1.9,vys=.55),D('Bag',.55,2.0,vys=.5,ry=60)]
    return spoj(L)
@r_
def truhlaO(s):
    g=w_('Chest_Wood',600); a,b=g.rozmer(); k=.68/(b[1]-a[1]); return Zk(nasad(g,m=k).bez(lambda c:c[:,1]>.44),kotouc(1,'#1d1713',.40,n_=4).t(ry=45).t(m=[.40,1,.26]),nasad(g,m=k).bez(lambda c:c[:,1]<=.44).t(0,-.44,.24).t(rx=-75).t(0,.46,-.24))
@r_
def vchod(s): return spoj([pahorek(5.4,4.4,2.5,2.9,-2.3,1.1,s+4),hrdlo(2.5,2.75,1.15,4.4,s+4),usti(2.6,2.75,1.0,s+4),Tn('props/mine_support',0,1.25,0,m=[.78,.98,.5],cil=264),D('Lantern_Wall',-1.0,1.65,1.75,vys=.5),kamzed([(-2.8,1.7),(-1.9,2.2)],.5,s,.6),kamzed([(2.7,1.7),(1.9,2.3)],.45,s+1,.55),trsy(lambda a,b:((a-.5)*5.6,3.5-abs(a-.5)*2.6,.2-b*2.2),12,s)])
@r_
def prastrom(s): g=nasad(zjednodus(n('TwistedTree_%d'%(1+s%5)),.45),0,-.4,0,m=[1.05,.62,1.05]); return spoj([g.natri('#6a7c46',['m_pine','m_birch','m_round','m_oval','m_small']).priz(1,['m_pine','m_birch','m_round','m_oval','m_small'])]+[P('Mushroom_Common',2*math.cos(a),1.8*math.sin(a),vys=.5,cil=160) for a in (1,2.4,4)])
@r_
def gejzir(s):
    def misa(R,h,x,z,c,v_,s1):   # mísa z usazenin: kráter s okrajem, uvnitř voda
        g=kopec(R,h,'plaster',c,s1,18,36,1.15); d=np.hypot(g.P[:,0],g.P[:,2])/R; k=np.clip((.47-d)/.10,0,1); y0=g.P[:,1:2].copy(); st=h/6; g.P[:,1]=np.where(d>.47,np.round(g.P[:,1]/st)*st*.7+g.P[:,1]*.3,g.P[:,1]); g.P[:,1]-=(k*h*.60).astype(np.float32); pr=.84+.16*np.sin(y0*34/h+s1)+.08*np.sin(g.P[:,:1]*7)*np.cos(g.P[:,2:]*6); g.C=(g.C*np.clip(pr,.6,1.1)).astype(np.float32); g.C[d<.44]*=.72; g=normaly(g); return spoj([g,kotouc(R*.42,v_,h*.47,'plaster',20,s1)]).t(x,0,z)
    L=[misa(2.3,1.15,0,0,'#b9b3a6','#5f9aa0',s),misa(1.25,.52,2.0,1.15,'#b1a797','#6d9a96',s+2),misa(1.0,.36,-1.9,1.35,'#aaa08f','#7b978a',s+5),misa(.8,.28,1.1,2.35,'#aca290','#7d998c',s+7),kopec(3.7,.16,'pathrocks','#b7a68e',s,5,30,1.1)]
    return spoj(L+[P('Rock_Medium_1',-2.3,-.9,-.2,ry=30,m=.55),P('Rock_Medium_2',2.5,-1.0,-.2,ry=80,m=.42),P('Rock_Medium_3',-.6,-2.3,-.2,ry=140,m=.5),P('Rock_Medium_4',-3.0,.6,-.1,ry=10,m=.3),P('Rock_Medium_3',3.1,.5,-.1,ry=60,m=.28)])
IK.update({
'v_stit':lambda s:stit_(),'v_zbroj':lambda s:zbroj_(),'v_mec':lambda s:vz(mec_(),1.9).t(rz=28),
'v_n_kompas':lambda s:nasad(zjednodus(gt('compass_base'),.6),sir=1.3).t(rx=28),'v_n_cocka':lambda s:vz(gt('magnifying_glass'),1.8).t(rz=-24),'v_n_klic':lambda s:nasad(nastoj(gt('key_A')),vys=1.7).barva('#b0a090').t(rz=-24),
'v_n_uzel':lambda s:nasad(zjednodus(gt('rope_bundle_B'),.6),sir=1.7).t(rx=-55).t(0,.55,0),'v_n_splavek':lambda s:vz(gt('fishing_floater'),1.6).t(rz=-14),'v_n_denik':lambda s:vz(gt('journal_closed'),1.6,ry=30),
'v_n_ohen':lambda s:vz(gem('Gem_Large','#d8583a'),1.3),'v_n_priliv':lambda s:vz(gem('Gem_Large','#3f8fb4'),1.3,ry=25),'v_n_mech':lambda s:vz(gem('Gem_Medium','#5f9a58'),1.3),
'v_n_paroh':lambda s:paroh_(),'v_n_tesak':lambda s:Zk(vz(Tn('props/skull_a',0,0,ry=35,cil=500).na('plaster',.4,c='#cfc6b0'),1.3)),'v_n_drap':lambda s:nasad(Tn('props/bone_pile',0,0,cil=700).na('plaster',.4,c='#cabfa6'),sir=1.7),
'hl_televize':lambda s:hl_tv(),'hl_robot':lambda s:hl_robot(),'hl_dyne':lambda s:hl_dyne(),'hl_oko':lambda s:hl_oko(),
'talir':lambda s:talir_(),'b_stalag0':lambda s:Tn('props/stalagmite_tall',0,0,-.1,vys=2.2,cil=300).barva('#a0a2a4'),'b_stalag1':lambda s:Tn('props/stalagmites_dark',0,0,-.05,sir=2.6,cil=600).barva('#b8babc'),'b_stalag2':lambda s:Zk(P('Rock_Medium_1',0,0,-.1,sir=1.5),P('Rock_Medium_3',.8,.3,-.05,sir=.7)).barva('#85888c'),
})
def stit_(): g=nacti(VZ+'/kkc/addons/kaykit_character_pack_adventures/Assets/gltf/shield_round_barbarian.gltf'); return nasad(g,vys=1.6).barva('#b8aa9c')
def zbroj_(): g=nacti(VZ+'/city/assets/characters/modular_outfits/parts/Male_Ranger_Body.gltf'); return nasad(zjednodus(g,.3),vys=1.6).barva('#b49a84')
def mec_(): return nastoj(nacti(GQ+'fantasy-weapons-bits-1.0/Assets/gltf/sword_B.gltf')).t(rx=180).t(0,1.7,0).barva('#c2c2c2')
def paroh_(): g=nacti(VZ+'/konv/antler.glb'); a,b=g.rozmer(); return nasad(zjednodus(g,.4),vys=1.5).na('plaster',.4,c='#d8cfba')
def hl_(g,vys,y,z=0): return nasad(g,0,y,z,vys=vys)
def hl_tv():
    g=nasad(nacti(SH+'props/k-furniture-televisionvintage.glb'),0,1.55,0,vys=.27); return g
def hl_robot():
    g=nasad(nacti(SH+'characters/q-robot-robot.glb')); a,b=g.rozmer(); y=a[1]+(b[1]-a[1])*.52; g=g.bez(lambda c:c[:,1]<y); return nasad(zjednodus(g,.5),0,1.53,0,vys=.31).barva('#c8c4bc')
def hl_dyne(): return nasad(nacti(GQ+'halloween-bits-1.0/Assets/gltf/pumpkin_orange_jackolantern.gltf'),0,1.52,0,sir=.36).barva('#c8a890')
def hl_oko(): return nasad(zjednodus(nacti(SH+'sci-fi/q-scifi-ess-enemy-eyedrone.glb'),.3),0,1.53,0,vys=.30)
def talir_():
    d=nasad(nacti(SH+'sci-fi/q-scifi-mod-platform-round1.glb'),sir=4.6); r=np.hypot(d.P[:,0],d.P[:,2])/2.3; n=d.kopie(); n.P[:,1]+=.75*(1-r**1.4); s_=d.kopie(); s_.P[:,1]=-s_.P[:,1]-.62*(1-r**1.6); s_.I=s_.I[:,::-1].copy()
    k=nasad(nacti(SH+'sci-fi/k-space-hangar-roundglass.glb'),0,.62,0,sir=1.7).na('plaster',.5,c='#7fd0c4').priz(4)
    L=[normaly2(n),normaly2(s_),k]+[nasad(nacti(SH+'sci-fi/q-scifi-mod-prop-light-floor.glb'),2.0*math.cos(a),.02,2.0*math.sin(a),ry=90-math.degrees(a),sir=.42).na('plaster',.5,c='#e0a860').priz(4) for a in np.linspace(0,2*math.pi,9)[:-1]]
    return spoj(L).t(0,.95,0).t(rz=8)
for k in IK: R[k]=IK[k]
R['b_kosti']=IK['kosti'];R['b_zvonky']=IK['zvonky'];R['b_tabor2']=IK['tabor2'];R['b_pramen2']=IK['pramen2']
NAS={'n_sekera':SEK,'n_krumpac':KRU,'n_lopata':lopata_,'n_kladivo':kladivo_,'n_luk':luk_,'n_ostep':ostep_,'n_prut':lambda:nasad(zjednodus(nacti(GQ+'rpg-tools-bits-1.0/Assets/gltf/fishing_rod.gltf',('fishing_rod','fishing_rod_reelhandle')),.3)).barva('#cfc6ba'),'n_louc':lambda:nasad(gt('torch')).barva('#c8bcae'),'n_stit':stit_,'n_mec':mec_}
VAR={'hrob':3,'kamen':2,'krystalB':3,'cesta':3,'lod':3}
if __name__=='__main__':
    from vystup import uloz; import time,traceback; a=[q for q in sys.argv[1:] if q[0]!='-']; i0,m_=(int(q) for q in a[0].split('/')); ks=list(R)[i0::m_]; import pickle
    if len(a)>1: ks=[k for k in a[1].split(',')]
    S_={}
    for k in ks:
        for i in range(VAR.get(k,1)):
            t=time.time()
            try: g=svar(R[k](i+1 if k!='lod' else i)); 
            except Exception as e: print('CHYBA',k,repr(e)[:200],traceback.extract_tb(e.__traceback__)[-1].lineno, [q.lineno for q in traceback.extract_tb(e.__traceback__) if q.filename.endswith('veci.py')]); continue
            if '-r' not in sys.argv and k[:2]!='v_' : g=kouty(g)
            S_[f'{k}_{i}']=g; print(k,i,len(g.I),[round(float(x),1) for q in g.rozmer() for x in q],round(time.time()-t,1),flush=True)
    pickle.dump((S_,OBR,ATL),open(f'out/veci{i0}.pkl','wb'))
