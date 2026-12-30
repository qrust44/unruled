# Lidé: díly postav z volných sad (Quaternius a další) převedené na kostru hry. Výstup: modely/lidi.bin a lidi.webp.
import sys,os,json,struct,gzip,math,io
import numpy as np
from kit import *; from lidsk import skin
from PIL import Image,ImageDraw,ImageFilter
from scipy.spatial import cKDTree
Z=os.path.dirname(os.path.abspath(__file__))+'/../vzory/'; B=Z+'city/assets/characters/'; UB=B+'universal_base/'; MP=B+'modular_outfits/parts/'; HA=Z+'z_opengameart-3d-art-14/hats-clothing-props/'
TRUP,HLAVA,STL,HOL,STP,HOP,PAL,PRL,PAP,PRP,SUK,NAS,PLA,SKE,VIC,CHL,CHP,KOL=range(18)
KYC,RAM,ST,HO,PAZE=.93,1.42,.42,.425,.265; KYX,UHN,UHP=.10,.07,.52; RX={'m':.184,'z':.152}
VR=['venkov','lesak','kuzeM','kuzeZ','vlasy','ruzne']   # vrstvy textury
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def Rz(a): c,s=math.cos(a),math.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def otoc(o,a):
    o=o/np.linalg.norm(o); c,s=math.cos(a),math.sin(a); x,y,z=o; K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]); return np.eye(3)+s*K+(1-c)*K@K
def Af(A,p,q): # x -> q + A(x-p)
    M=np.eye(4); M[:3,:3]=A; M[:3,3]=np.asarray(q)-A@np.asarray(p); return M
OCI={'m':1.699,'z':1.6565}
def poza(J,t,stisk):
    """Pro každou kost původní kostry matice do základního postoje hry. stisk: 0 volná ruka, 1 sevřená."""
    M={}; yh=J['thigh_l'][1,3]; ys=J['upperarm_l'][1,3]; ky=(RAM-KYC)/(ys-yh); tr=np.diag([1,ky,1.,1]); tr[1,3]=KYC-yh*ky; tr[2,3]=.045
    for k in J: M[k]=tr
    nk=J['neck_01'][:3,3]; n2=(tr@np.r_[nk,1])[:3]; k=.985; e0=np.array([0,OCI[t],nk[2]]); M['Head']=Af(np.eye(3)*k,e0,[0,1.667,n2[2]+.004])
    for s,e in (('l',1),('r',-1)):
        g=lambda b:J[b+'_'+s][:3,3]
        d=np.array([math.sin(UHP)*e,-math.cos(UHP),0]); R=Rz(e*(UHP-math.pi/2)); a,b,h=g('upperarm'),g('lowerarm'),g('hand'); L=abs(b[0]-a[0]); ra=np.array([e*RX[t],RAM,0]); lo=ra+d*PAZE
        M['upperarm_'+s]=Af(R@np.diag([PAZE/L,1.06,1.06]),a,ra); F=Af(R@np.diag([1,1.05,1.05]),b,lo); M['lowerarm_'+s]=F; M['hand_'+s]=F
        for f in ('index','middle','ring','pinky','thumb'):
            C=np.eye(4)
            for i,u in enumerate(('_01_','_02_','_03_','_04_leaf_')):
                if f+u+s not in J: continue
                p=(C@np.r_[J[f+u+s][:3,3],1])[:3]
                if f=='thumb': u_=[.10,.16,.2,0][i] if not stisk else [.55,.55,.7,0][i]; o=np.array([0,.55,1.]) if not stisk else np.array([.0,.9,.75])
                else: q={'index':.8,'middle':1,'ring':1.1,'pinky':1.2}[f]; u_=[.30*q,.42*q,.30*q,0][i] if not stisk else [1.15,1.45,1.0,0][i]; o=np.array([0,0,1.])
                C=Af(otoc(o,-e*u_),p,p)@C; M[f+u+s]=F@C
        T,K,A=g('thigh'),g('calf'),g('foot'); Rn=Rz(e*UHN); kt=np.array([e*KYX,KYC,0]); kk=kt+Rn@np.array([0,-ST,.008]); ka=kk+Rn@np.array([0,-HO,0])
        X=np.diag([1,ST/(T[1]-K[1]),1.]); X[2,1]=(T[2]+.045-(K[2]+.045)+.008)/-(T[1]-K[1])*0; M['thigh_'+s]=Af(Rn@X,T,kt+[0,0,T[2]+.045])
        Y=np.diag([1,HO/(K[1]-A[1]),1.]); zk=K[2]+.045+.0; za=A[2]+.045; Y[2,1]=(zk-0-(za-0)-0)/(K[1]-A[1])*-1+0; M['calf_'+s]=Af(Rn@Y,K,kk+[0,0,zk-.008]); fo=Af(np.eye(3),A,ka+[0,0,-.030]); M['foot_'+s]=fo; M['ball_'+s]=fo
        for q in J:
            if q.startswith('ball_leaf') and q.endswith(s): M[q]=fo
    return M
def naherni(jm):
    """Přepočet vah původní kostry na kosti hry."""
    K=np.zeros((len(jm),18),np.float32)
    for i,j in enumerate(jm):
        s=j[-1]; P=s=='l'; b=j.split('_')[0]
        if j=='root' or j=='pelvis': K[i,SUK]=1
        elif j=='spine_01': K[i,[SUK,TRUP]]=.45,.55
        elif b in('spine','clavicle','neck'): K[i,TRUP]=1
        elif j.lower().startswith('head'): K[i,HLAVA]=1
        elif b=='upperarm': K[i,PAP if P else PAL]=1
        elif b in('lowerarm','hand','index','middle','ring','pinky','thumb'): K[i,PRP if P else PRL]=1
        elif b=='thigh': K[i,STP if P else STL]=1
        elif b=='calf': K[i,HOP if P else HOL]=1
        elif b in('foot','ball'): K[i,CHP if P else CHL]=1
        else: K[i,TRUP]=1
    return K
def preved(p,J,jm,t,stisk=0):
    M=poza(J,t,stisk); A=np.stack([M[j] for j in jm]); g=p.kopie(); H=np.c_[p.P,np.ones(len(p.P))]; X=np.einsum('vj,jab->vab',p.W,A); g.P=np.einsum('vab,vb->va',X,H)[:,:3].astype(np.float32)
    N=np.einsum('vab,vb->va',np.linalg.inv(X[:,:3,:3]).transpose(0,2,1),p.N); g.N=(N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)).astype(np.float32); g.W=p.W@naherni(jm); g.jw=p.W; return g
def vyber(g,q): # nechá trojúhelníky podle masky
    h=G(g.P,g.N,g.U,g.L,g.C,g.F,g.I[q]); u,inv=np.unique(h.I,return_inverse=True); r=G(h.P[u],h.N[u],h.U[u],h.L[u],h.C[u],h.F[u],inv.reshape(-1,3).astype(np.int32)); r.W=g.W[u]; 
    if hasattr(g,'jw'): r.jw=g.jw[u]
    return r
def dohr(L):
    r=spoj(L); r.W=np.concatenate([g.W for g in L]); return r
def rozdel(g,F): # příznak (látka) po trojúhelnících → rozdvojí body na hranici
    kl=np.stack([g.I.reshape(-1),np.repeat(F,3)],1); u,inv=np.unique(kl,axis=0,return_inverse=True); i=u[:,0]; r=G(g.P[i],g.N[i],g.U[i],g.L[i],g.C[i],u[:,1].astype(np.uint8),inv.reshape(-1,3).astype(np.int32)); r.W=g.W[i]
    if hasattr(g,'jw'): r.jw=g.jw[i]
    return r
def ubral(g,cil):
    if cil>=len(g.I): return g
    h=G(g.P,g.N,g.U,g.L,g.C,g.F,g.I); r=zjednodus(h,cil/len(g.I)); d,i=cKDTree(g.P).query(r.P,k=3); w=1/(d+1e-5); w/=w.sum(1,keepdims=True); r.W=np.einsum('ij,ijk->ik',w,g.W[i]); return r
# ---- látky: 0 jak je, 1 halena, 2 druhá barva, 3 kalhoty, 4 kůže, 5 vlasy, 6 kožené věci, 7 oči
TX={}
def tex(f,s=1024):
    if f not in TX: TX[f]=np.asarray(Image.open(f).convert('RGB').resize((s,s),Image.LANCZOS),np.float32)/255
    return TX[f]
TF={'MI_Peasant':(0,MP+'T_Peasant_BaseColor.png'),'MI_Ranger':(1,MP+'T_Ranger_BaseColor.png')}
def barvy(g,T):
    a=[]; 
    for w_ in ((1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6)):
        uv=np.einsum('i,tij->tj',np.array(w_),g.U[g.I]); q=(uv%1*1023).astype(int); a.append(T[q[:,1],q[:,0]])
    return np.median(np.stack(a),0)
def druh(c):
    r,g,b=c.T; v=c.max(1); s=(v-c.min(1))/np.maximum(v,1e-3); D=np.full(len(c),6)
    D[(s<.42)&(v>.38)&(r>=g*.98)&(r>b)]=1          # krémová látka
    D[g>r*1.05]=2                                  # zelená
    D[(b>=r*1.0)&(v>.35)]=0                          # kov
    return D
MASKY=[np.zeros((1024,1024),np.uint8) for _ in VR]
def zapis(g):
    """Zapíše, kde v textuře leží která látka, aby šla srovnat na jednotnou světlost."""
    for l in np.unique(g.L):
        im=Image.fromarray(MASKY[l]); d=ImageDraw.Draw(im); q=g.L[g.I[:,0]]==l
        for tr in g.I[q]:
            u=g.U[tr]; u=(u-np.floor(u.min(0)))*1024; d.polygon([tuple(x) for x in u],fill=int(g.F[tr[0]])+1,outline=int(g.F[tr[0]])+1)
        MASKY[l]=np.asarray(im)
def cast(soubor,t,F,jen=None,stisk=0,vrs=None):
    s=skin(soubor,jen); L=[]
    for n_,p in s['prim'].items():
        g=preved(p,s['J'],s['jm'],t,stisk); g.nm=n_
        if p.mat in TF: g.L[:]=TF[p.mat][0]; D=druh(barvy(g,tex(TF[p.mat][1])))
        else: g.L[:]=vrs if vrs is not None else (2 if t=='m' else 3); D=np.full(len(g.I),4)
        D=np.array([F.get(int(x),x) for x in D]) if isinstance(F,dict) else np.full(len(g.I),F) if F is not None else D
        g=rozdel(g,D); g.nm=n_; g.jm=s['jm']; g.mat=p.mat; L.append(g)
    return L
def klob(f,jen=None,ven=None):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f); dg=bpy.context.evaluated_depsgraph_get(); L=[]
    for o in bpy.data.objects:
        if o.type!='MESH' or (jen and o.name not in jen): continue
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); me.calc_loop_triangles(); T_=np.array([q.loops[:] for q in me.loop_triangles]); vi=np.array([l.vertex_index for l in me.loops]); P=np.array([v.co[:] for v in me.vertices],np.float32)[vi]; Nn=np.array([n_.vector[:] for n_ in me.corner_normals],np.float32); U=np.array([u.uv[:] for u in me.uv_layers[0].data],np.float32); U[:,1]=1-U[:,1]
        r=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1); c=len(P); L.append(G(r(P),r(Nn),U,np.zeros(c,np.int16),np.ones((c,3),np.float32),np.zeros(c,np.uint8),T_.astype(np.int32)))
    return svar(spoj(L))
def nahlavu(g): g.W=np.zeros((len(g.P),18),np.float32); g.W[:,HLAVA]=1; return g
def usad(g,sir,hl,y,z=-.014,otoc_=0,vys=None):
    a,b=g.rozmer(); g=g.t(-(a[0]+b[0])/2,-a[1],-(a[2]+b[2])/2); s=[sir/(b[0]-a[0]),(vys/(b[1]-a[1]) if vys else (sir/(b[0]-a[0])+hl/(b[2]-a[2]))/2),hl/(b[2]-a[2])]; return g.t(0,y,z,m=s,rx=otoc_)
DILY={}
def dej(k,g,blizko,daleko,gd=None):
    g=dohr(g) if isinstance(g,list) else g; zapis(g); a=ubral(g,blizko); DILY[k+'|1']=a; DILY[k+'|0']=ubral(gd if gd is not None else g,daleko); print(k,len(g.I),len(a.I),len(DILY[k+'|0'].I),a.P.min(0).round(3),a.P.max(0).round(3),np.unique(a.F))
ruk=[f'{x}_{y}' for x in ('hand','index_01','index_02','index_03','index_04_leaf','middle_01','middle_02','middle_03','middle_04_leaf','ring_01','ring_02','ring_03','ring_04_leaf','pinky_01','pinky_02','pinky_03','pinky_04_leaf','thumb_01','thumb_02','thumb_03','thumb_04_leaf') for y in 'lr']
def vaha(g,jm): i=[k for k,j in enumerate(g.jm) if j in jm]; return g.jw[:,i].sum(1)
def udelej():
    for t,Pn,sup in (('m','Male','Superhero_Male_FullBody.gltf'),('z','Female','Superhero_Female_FullBody.gltf')):
        telo=cast(UB+sup,t,None); out=[]
        for g in telo:
            if g.nm.startswith('Eyebrows'): g.F[:]=5; g.L[:]=4; ob=g
            elif g.nm.startswith('Eyes'): g.F[:]=0; g.L[:]=5; g.U=np.clip(g.U,0,1)*.248+[.001,.001]; oc=g; e=g.P[g.P[:,0]>0]; print('oko',t,e.min(0),e.max(0))
            else: zak=g
        dej(f'oci_{t}',oc,360,90); dej(f'oboci_{t}',ob,500,90)
        c=zak.P[zak.I].mean(1); hv=(zak.W[:,HLAVA])[zak.I].mean(1); q=(hv>.02)|((c[:,1]>1.37)&(np.abs(c[:,0])<(.034 if t=='m' else 0))&(c[:,2]>-.02))|((c[:,1]>1.445)&(np.abs(c[:,0])<.075)); h=vyber(zak,q); k_=1-.03*sm(1.47,1.42,h.P[:,1])[:,None]; h.P*=np.c_[k_,np.ones(len(k_)),k_]; z_=(sm(1.525,1.49,h.P[:,1])*sm(.03,-.01,h.P[:,2]))[:,None]; h.P[:,[0,2]]*=1-.30*z_; dej(f'hlava_{t}',h,2600,640)
        for st,n_ in ((0,'volna'),(1,'sevrena')):
            z=[g for g in cast(UB+sup,t,None,stisk=st) if not g.nm.startswith('Eye')][0]; z.jm=telo[0].jm; rv=vaha(z,ruk)[z.I].mean(1); 
            for e,s in ((1,'P'),(-1,'L')):
                if st and e<0: continue
                r=vyber(z,(rv>.30)&(np.sign(z.P[z.I].mean(1)[:,0])==e)); dej(f'ruka{s}{"d" if st else ""}_{t}',r,700,130)
        # předloktí mužů je holé (vyhrnuté rukávy)
        ps=cast(MP+Pn+'_Peasant_Arms.gltf',t,{6:2,2:2}); L=[]
        for g in ps:
            if g.mat=='MI_Peasant' and t=='z': g=vyber(g,vaha(g,ruk)[g.I].mean(1)<=.45); L.append(g)
            elif g.mat=='MI_Peasant': L.append(g)
            else: g.L[:]=2; rv=vaha(g,ruk)[g.I].mean(1); L.append(vyber(g,rv<=.32))
        dej(f'v_rukavy_{t}',L,1000,280)
        dej(f'v_telo_{t}',cast(MP+Pn+'_Peasant_Body.gltf',t,{6:2 if t=='z' else 6,2:2}),1700,420); dej(f'v_nohy_{t}',cast(MP+Pn+'_Peasant_Legs.gltf',t,3),700,240); dej(f'v_boty_{t}',cast(MP+Pn+'_Peasant_Feet.gltf',t,6),1100,300)
        L=[]
        for g in cast(MP+Pn+'_Ranger_Arms.gltf',t,{2:2}):
            rv=vaha(g,ruk)[g.I].mean(1); L.append(vyber(g,rv<=.40) if g.mat=='MI_Ranger' else vyber(g,rv<-1))
        dej(f'l_rukavy_{t}',L[:1] if t=='m' else [x for x in L if len(x.I)],1200,300)
        dej(f'l_telo_{t}',cast(MP+Pn+'_Ranger_Body.gltf',t,{2:1}),1900,480); dej(f'l_nohy_{t}',cast(MP+Pn+'_Ranger_Legs.gltf',t,3),700,240); dej(f'l_boty_{t}',cast(MP+Pn+('_Ranger_Feet_Boots.gltf' if t=='m' else '_Ranger_Feet.gltf'),t,6),1700,380)
    # vlasy a vousy sedí na hlavě stejně u obou postav (hlavy mají stejnou velikost)
    V_={'kratke':('Hair_SimpleParted',1700,300),'rozcuch':('Hair_Man_SidePart',1900,320),'dlouhe':('Hair_Long',2000,380),'cop':('Hair_Man_LowTie',1900,340),'drdol':('Hair_Man_TiedUp',1800,340),'copy':('Hair_Buns',1700,360),'strniste':('Hair_Buzzed',900,200),'vous1':('Beard_Short',1300,200),'vous2':('Hair_Beard',1500,220)}
    for k,(n_,a,b) in V_.items():
        g=dohr(cast(TW+'man/hair.glb','m',5,[n_],vrs=4)); g.W[:]=0; g.W[:,HLAVA]=1; gd=None
        if k in('kratke','rozcuch','dlouhe','drdol'): gd=dohr(cast(TW+'woman/hair.glb','z',5,[{'kratke':'Hair_SimpleParted','rozcuch':'Hair_SidePart','dlouhe':'Hair_Long','drdol':'Hair_Knot'}[k]],vrs=4)); gd.W[:]=0; gd.W[:,HLAVA]=1
        dej('u_'+k,g,a,b,gd)
    for k,n_ in (('kapuce','Ranger_Hood'),('satek','Penitent_Cowl')):
        g=dohr(cast(TW+'man/ranger.glb','m',2,[n_],vrs=1)); g.L[:]=1; dej('k_'+k,g,1000,260)
    kr=klob(HA+'snapback_e/snapback hat.fbx'); print('snapback',kr.rozmer()); globals()['KR']=kr
    x_=kr.P[:,0]; m1=kr.P[x_>x_.max()-1.2,1].max(); m0=kr.P[x_<x_.min()+1.2,1].max(); e_=1 if m1<m0 else -1; print('ksilt',e_,m1,m0)
    for q_ in ('P','N'): v_=getattr(kr,q_).copy(); setattr(kr,q_,np.c_[-e_*v_[:,2],v_[:,1],e_*v_[:,0]].astype(v_.dtype))
    # koruna čepice bez kšiltu
    c=kr.P[kr.I].mean(1); a,b=kr.rozmer(); np.save('out/kr.npy',np.c_[kr.P]); 
    koule=lambda g:g
    zl=b[2]-(b[2]-a[2])*.27 if True else 0
    q=c[:,2]<a[2]+(b[0]-a[0])*1.05; q&=~((c[:,2]>(a[2]+b[2])/2)&(c[:,1]<a[1]+(b[1]-a[1])*.20)); g=G(kr.P,kr.N,kr.U,kr.L,kr.C,kr.F,kr.I[q]).uklid(); g=usad(g,.212,.246,1.700,.036,0,.132); g.L[:]=5; g.F[:]=2; g.U=np.c_[np.arctan2(g.P[:,0],g.P[:,2]+.01)/6.2832*.0+.25+.24*np.abs(np.arctan2(g.P[:,0],g.P[:,2]+.01))/3.1416,.01+.24*np.clip((1.85-g.P[:,1])/.15,0,1)].astype(np.float32); dej('k_cepice',nahlavu(g),900,200)
    g=klob(HA+'beret_hat_e/beret lowpoly.fbx'); g=usad(g,.236,.268,1.700,.036,-2,.134); g.L[:]=4; g.F[:]=6; g.U=(g.P[:,[0,1]]*3+.5).astype(np.float32); dej('k_kozesina',nahlavu(g),726,200)
    g=klob(HA+'straw_hat/straw hat.fbx'); g=usad(g,.44,.47,1.712,.034,-2); g.L[:]=5; g.F[:]=0; g.U=np.c_[.51+(g.P[:,0]*1.1%.24),.01+(g.P[:,2]*1.1%.24)].astype(np.float32) if False else np.c_[.625+g.P[:,0]*.5,.125+g.P[:,2]*.5].astype(np.float32); dej('k_klobouk',nahlavu(g),1100,260)
    # sukně: krátká skládaná sukně z volné sady protažená ke kotníkům
    s=skin(TW+'mage/wardrobe.glb',['Mage_Plate_Royal_Skirt']); p=list(s['prim'].values())[0]; a,b=p.rozmer(); 
    for k,dn,ro,zu in (('sukne',.13,.25,.235),('tunika',.62,.196,.178)):
        g=p.kopie(); h=(b[1]-g.P[:,1])/(b[1]-a[1]); uhl=np.arctan2(g.P[:,0],g.P[:,2]); r=np.hypot(g.P[:,0],g.P[:,2]); 
        def f(P,h_=None):
            h=(b[1]-P[:,1])/(b[1]-a[1]); X_=P[:,0]/(.131+.062*h); Z_=P[:,2]/(.090+.044*h); u=np.arctan2(X_,Z_); y=1.02-(1.02-dn)*h; q_=np.clip(h,0,1)**.85; rx=.137+(ro-.137)*q_; rz=.118+(zu-.118)*q_; zv=1+(np.hypot(X_,Z_)-1)*np.clip(h*2.2,0,1); return np.c_[np.sin(u)*rx*zv,y,np.cos(u)*rz*zv+.004]
        g=g.ohni(f); g.L[:]=0; g.F[:]=1; u=np.arctan2(g.P[:,0],g.P[:,2]); g.U=np.c_[.27+.12*np.sin(u*2),.56+(1.02-g.P[:,1])*.10].astype(np.float32); W=np.zeros((len(g.P),18),np.float32); x,y=g.P[:,0],g.P[:,1]; hor=y>.86; wv=sm(0,.11,np.abs(x))*sm(.86,.60,y)*(.62 if k=='sukne' else .84); i=np.arange(len(x)); W[i,KOL]=np.where(hor,1-sm(.86,.94,y),1-wv); W[i,SUK]=np.where(hor,sm(.86,.94,y),0); no=np.where(y<.40,np.where(x<0,HOL,HOP),np.where(x<0,STL,STP)); W[i,no]+=np.where(hor,0,wv); g.W=W; dej(k,g,1500,260)
    # plášť a zástěra: látka praporu ohnutá kolem ramen, zástěra visí z pasu
    def prapor(): g=w('Banner_1_Cloth'); g=G(g.P,g.N,g.U,g.L,g.C,g.F,g.I[g.L[g.I[:,0]]==LAY.index('cloth')]).uklid(); return g
    from bpystuff import zjemni
    g=zjemni(prapor(),2); a,b=g.rozmer(); print('prapor',a,b,len(g.I))
    def plast(P):
        u=(P[:,0]-a[0])/(b[0]-a[0])-.5; q=(b[1]-P[:,1])/(b[1]-a[1]); hl=P[:,2]*1.6; tt=u*math.pi*(1.42-.18*q); X=[0,.045,.12,.45,1]; rx=np.interp(q,X,[.088,.18,.255,.29,.345]); rz=np.interp(q,X,[.078,.105,.150,.205,.29]); rx=rx+hl*q+.035*np.sin(u*21)*q*(.4+q*.6); rz=rz+hl*q+.035*np.sin(u*21)*q*(.4+q*.6); return np.c_[np.sin(tt)*rx,1.505-q*1.18-.03*np.cos(tt)*(1-q)*0,-np.cos(tt)*rz-.010]
    def obe(g): r=G(g.P-g.N*.004,-g.N,g.U,g.L,g.C,g.F,g.I[:,::-1].copy()); return spoj([g,r])
    c=g.ohni(plast); f_=np.cross(c.P[c.I[:,1]]-c.P[c.I[:,0]],c.P[c.I[:,2]]-c.P[c.I[:,0]]); ven=(f_*np.c_[c.P[c.I].mean(1)[:,0],np.zeros(len(c.I)),c.P[c.I].mean(1)[:,2]]).sum(); 
    if ven<0: c.I=c.I[:,::-1].copy()
    c=normaly(c); c.L[:]=0; c.F[:]=2; c.U=np.c_[.17+np.abs(np.arctan2(c.P[:,0],-c.P[:,2]))/3.2*.20,.45+(1.5-c.P[:,1])*.22].astype(np.float32); c=obe(c); W=np.zeros((len(c.P),18),np.float32); z_=sm(1.42,1.12,c.P[:,1]); W[:,TRUP]=1-z_; W[:,PLA]=z_; c.W=W; dej('plast',c,1400,300)
    def zast(P):
        u=(P[:,0]-a[0])/(b[0]-a[0])-.5; q=np.minimum((b[1]-P[:,1])/(b[1]-a[1]),.80)/.80; y=1.05-q*.56; x=u*(.26+.10*q); R=np.interp(q,[0,.25,.6,1],[.138,.170,.212,.245]); return np.c_[x,y,np.sqrt(np.maximum(R*R-(x*.80)**2,0))+.004+P[:,2]*.5]
    c=g.ohni(zast); f_=np.cross(c.P[c.I[:,1]]-c.P[c.I[:,0]],c.P[c.I[:,2]]-c.P[c.I[:,0]])
    if f_[:,2].sum()<0: c.I=c.I[:,::-1].copy()
    c=normaly(c); c.L[:]=0; c.F[:]=2; c.U=np.c_[.20+(c.P[:,0]+.2)*.4,.45+(1.05-c.P[:,1])*.35].astype(np.float32); c=obe(c); W=np.zeros((len(c.P),18),np.float32); x,y=c.P[:,0],c.P[:,1]; ww=sm(0,.11,np.abs(x))*sm(.90,.62,y)*.84; i=np.arange(len(x)); no=np.where(x<0,STL,STP); s_=sm(.90,.98,y); W[i,SUK]=s_; W[i,KOL]=(1-s_)*(1-ww); W[i,no]+=(1-s_)*ww; c.W=W; dej('zastera',c,700,160)
def uloz(cesta):
    H={}; Bf=[]; o=0
    def d(a):
        nonlocal o; b=a.tobytes(); b+=b'\0'*(-len(b)%4); Bf.append(b); r=o; o+=len(b); return r
    df=lambda x:np.diff(x,axis=0,prepend=np.zeros((1,)+x.shape[1:],x.dtype))
    for k,g in DILY.items():
        _,i=np.unique(g.I.reshape(-1),return_index=True); por=g.I.reshape(-1)[np.sort(i)]; inv=np.empty(len(g.P),np.int32); inv[por]=np.arange(len(por)); I=inv[g.I]; W=g.W[por]; g=G(*(a[por] for a in (g.P,g.N,g.U,g.L,g.C,g.F)),I)
        a,b=g.rozmer(); s=max((b-a).max(),.05,65535*.00025*.5); q=np.round((g.P-a)/s*4095).astype(np.uint16); U=np.round((g.U-g.U.min(0)*0)*2048).astype(np.int16); t=np.argsort(-W,1)[:,:2]; w1=np.take_along_axis(W,t,1); w2=w1[:,1]/np.maximum(w1.sum(1),1e-6); w2=np.round(w2*32)*2; n_=len(g.P); assert n_<32000
        H[k]={'n':n_,'t':len(I),'a':[round(float(x),4) for x in a],'s':float(s),'o':d(np.concatenate([df(q[:,i]) for i in range(3)]).astype(np.uint16)),'N':d(np.concatenate([np.round(g.N[:,i]*24).clip(-24,24).astype(np.int8)*5 for i in range(3)]).astype(np.int8)),'U':d(np.concatenate([df(U[:,i]) for i in range(2)]).astype(np.int16)),'L':d(g.L.astype(np.uint8)),'F':d(g.F.astype(np.uint8)),'W':d(np.concatenate([t[:,0].astype(np.uint8),np.where(w2>0,t[:,1],t[:,0]).astype(np.uint8),w2.astype(np.uint8)])),'I':d(df(I.reshape(-1).astype(np.int32)).astype(np.int16))}
    h=json.dumps(H,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); z=gzip.compress(struct.pack('<I',len(h))+h+b''.join(Bf),9,mtime=0); open(cesta,'wb').write(z); print('bin',len(z),sum(len(g.I) for g in DILY.values()))
def obrazek(cesta):
    V=[tex(MP+'T_Peasant_BaseColor.png'),tex(MP+'T_Ranger_BaseColor.png'),tex(UB+'T_Superhero_Male_Dark.png'),tex(UB+'T_Superhero_Female_Dark_BaseColor.png'),tex(UB+'T_Hair_1_BaseColor.png')*.5+tex(UB+'T_Hair_1_BaseColor.png').mean(2,keepdims=True)*.5]
    r=np.full((1024,1024,3),.55,np.float32); ok=Image.open(UB+'T_Eye_Brown.png').convert('RGB').resize((256,256)); r[:256,:256]=np.asarray(ok,np.float32)/255
    im=lambda f:np.asarray(Image.open(HA+'straw_hat/'+f).convert('RGB').resize((256,256),Image.LANCZOS),np.float32)/255
    for f in os.listdir(HA+'straw_hat'):
        if f.startswith('Fabric') and 'COLOR' in f: a=im(f).mean(2,keepdims=True); r[:256,256:512]=np.clip(a/a.mean()*.55,0,1)
        if f.startswith('Basket') and 'COLOR' in f: a=im(f); r[:256,512:768]=np.clip((a*.6+a.mean(2,keepdims=True)*.4)/a.mean()*.50*np.array([1.05,.98,.80]),0,1)
    V.append(r); out=[]
    AO=[MP+'T_Peasant_ORM.png',MP+'T_Ranger_ORM.png']
    for l,a in enumerate(V):
        a=a.copy(); m=MASKY[l]
        if l<2: a*=(.35+.65*tex(AO[l])[...,:1])
        if l<5:
            mm=np.asarray(Image.fromarray(m).filter(ImageFilter.MaxFilter(9))); m=np.where(m>0,m,mm)
            for F in range(1,8):
                q=m==F+1
                if q.sum()<50: continue
                c=a[q]; sede=c@np.array([.35,.45,.2]); st=c.mean(0) if F in(4,) else None
                if F==4: a[q]=np.clip(c/np.median(c,0)*.62,0,1)
                elif F in(5,): a[q]=np.clip(sede[:,None]/np.median(sede)*.55,0,1)
                elif F==6: a[q]=np.clip((c*.45+sede[:,None]*.55)/np.median(sede)*.40,0,1)
                else: a[q]=np.clip((c/np.maximum(np.median(c,0),.02)*.25+sede[:,None]/max(np.median(sede),.02)*.75)*.55,0,1)
        out.append(a)
    sh=np.zeros((2048,3072,3),np.float32)
    for i,a in enumerate(out): sh[i//3*1024:i//3*1024+1024,i%3*1024:i%3*1024+1024]=a
    Image.fromarray((sh*255).round().astype(np.uint8)).save(cesta+'.webp',quality=80,method=6); json.dump({'vrstvy':VR,'masky':[]},open(cesta+'.json','w')); print('webp',os.path.getsize(cesta+'.webp'))
if __name__=='__main__':
    udelej(); H=os.path.dirname(os.path.abspath(__file__))+'/../../modely/'; uloz(H+'lidi.bin'); obrazek(H+'lidi')
