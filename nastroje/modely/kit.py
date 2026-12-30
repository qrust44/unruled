# Skládačka: načte stažené modely (glTF/GLB), poskládá je do celků, dopočítá stínování v koutech a uloží je pro hru.
import json,struct,os,math,sys
import numpy as np
VZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','vzory')
V=VZ+'/meo/Medieval Village MegaKit[Standard]/glTF/'; Pr=VZ+'/srpg/assets/models/props_kit/'; Pr2=VZ+'/sendit/assets/props/fantasy_props_megakit/'; N=VZ+'/tilak/quaternius/stylized-nature-megakit/glTF/'; TW=VZ+'/tw/'
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
# obrázky ve vrstvách textury světa; název obrázku -> vrstva
LAY=['wood','plaster','stone','brick','rocktrim','tiles','furniture','metal','props','cloth','bark','birch','dead','pine','rocks','flowers','leaves','mushrooms','m_pine','m_birch','m_round','m_oval','m_small','vine','ornament','pathrocks','thatch','moss','grass','atlas1','atlas2','atlas3']
IMG={'T_WoodTrim_BaseColor':'wood','T_Plaster_BaseColor':'plaster','T_UnevenBrick_BaseColor':'stone','T_Brick_BaseColor':'brick','T_RedBrick_BaseColor':'brick','T_RockTrim_BaseColor':'rocktrim','T_RoundTiles_BaseColor':'tiles','T_Trim_Furniture_BaseColor':'furniture','T_Trim_Metal_BaseColor':'metal','T_Trim_Props_BaseColor':'props','T_Trim_Cloth_BaseColor':'cloth','Bark_NormalTree':'bark','Bark_BirchTree':'birch','Bark_DeadTree':'dead','Bark_TwistedTree':'dead','Bark_PineTree':'pine','Rocks_Diffuse':'rocks','Flowers':'flowers','Leaves':'leaves','Mushrooms':'mushrooms','Leaf_Pine':'m_pine','Leaf_Pine_C':'m_pine','Leaves_Birch':'m_birch','Leaves_Birch_C':'m_birch','Leaves_CherryBlossom':'m_round','Leaves_CherryBlossom_C':'m_round','Leaves_GiantPine':'m_round','Leaves_GiantPine_C':'m_round','Leaves_NormalTree':'m_oval','Leaves_NormalTree_C':'m_oval','Leaves_TallThick':'m_small','Leaves_TallThick_C':'m_small','Leaves_TwistedTree':'m_small','Leaves_TwistedTree_C':'m_small','T_VineLeaf_png':'vine','T_VineLeaf':'vine','T_MetalOrnaments_BaseColor':'ornament','PathRocks_Diffuse':'pathrocks','Grass':'grass'}
ATL={}  # (soubor, obrázek) -> (vrstva, buňka) pro obrázky cizích věcí
OBR=[]  # co do atlasu patří: (cesta nebo bytes)
def hexc(h):
    if not isinstance(h,str): return np.array(h,np.float32)
    n=int(h[1:],16); return np.array([(n>>16)/255,(n>>8&255)/255,(n&255)/255],np.float32)
class G:
    """Kus geometrie: P body, N normály, U textura, L vrstva (-1 bez textury), C barva, F příznak, I trojúhelníky, J díl (materiál)."""
    def __init__(s,P,N,U,L,C,F,I): s.P,s.N,s.U,s.L,s.C,s.F,s.I=P,N,U,L,C,F,I
    def kopie(s): return G(*(a.copy() for a in (s.P,s.N,s.U,s.L,s.C,s.F,s.I)))
    def m(s,M):
        g=s.kopie(); g.P=(g.P@M[:3,:3].T+M[:3,3]).astype(np.float32); K=np.linalg.inv(M[:3,:3]); n=g.N@K; g.N=(n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)).astype(np.float32)
        if np.linalg.det(M[:3,:3])<0: g.I=g.I[:,::-1].copy()
        return g
    def t(s,x=0,y=0,z=0,ry=0,rx=0,rz=0,m=1): return s.m(mat(x,y,z,ry,rx,rz,m))
    def barva(s,c,vrstva=None):
        g=s.kopie(); c=hexc(c) if isinstance(c,str) else np.array(c,np.float32); q=np.ones(len(g.P),bool) if vrstva is None else np.isin(g.L,[LAY.index(v) for v in ([vrstva] if isinstance(vrstva,str) else vrstva)]); g.C[q]*=c; return g
    def natri(s,c,vrstva=None):
        g=s.kopie(); q=np.ones(len(g.P),bool) if vrstva is None else np.isin(g.L,[LAY.index(v) for v in ([vrstva] if isinstance(vrstva,str) else vrstva)]); g.C[q]=hexc(c) if isinstance(c,str) else c; return g
    def na(s,vrstva,meritko=None,osa=None,c=None):
        """Přetáhne celý díl jinou texturou; souřadnice z tvaru (krabicově)."""
        g=s.kopie(); g.L[:]=LAY.index(vrstva)
        if meritko: g.U=krabice(g.P,g.N,meritko)
        if c is not None: g.C[:]=hexc(c) if isinstance(c,str) else c
        return g
    def priz(s,f,vrstva=None):
        g=s.kopie(); q=np.ones(len(g.P),bool) if vrstva is None else np.isin(g.L,[LAY.index(v) for v in ([vrstva] if isinstance(vrstva,str) else vrstva)]); g.F[q]=f; return g
    def bez(s,q): # vyhodí trojúhelníky, kde q(střed) platí
        c=s.P[s.I].mean(1); k=~q(c); g=s.kopie(); g.I=g.I[k]; return g.uklid()
    def uklid(s):
        u,inv=np.unique(s.I,return_inverse=True); return G(s.P[u],s.N[u],s.U[u],s.L[u],s.C[u],s.F[u],inv.reshape(-1,3).astype(np.int32))
    def rozmer(s): return s.P.min(0),s.P.max(0)
    def ohni(s,f): # f(P)->P, normály se přepočítají jen pootočením přes diference
        g=s.kopie(); e=1e-3; P=g.P.astype(np.float64); n=g.N; a=np.where(np.abs(n[:,1:2])<.9,[[0,1,0]],[[1,0,0]]); u=np.cross(a,n); u/=np.linalg.norm(u,axis=1,keepdims=True)+1e-9; v=np.cross(n,u)
        q=f(P); du=f(P+u*e)-q; dv=f(P+v*e)-q; k=np.cross(du,dv); g.P=q.astype(np.float32); g.N=(k/(np.linalg.norm(k,axis=1,keepdims=True)+1e-12)).astype(np.float32); return g
def krabice(P,N,m):
    a=np.abs(N); U=np.empty((len(P),2),np.float32); ax=a.argmax(1)
    for k,(i,j) in enumerate(((2,1),(0,2),(0,1))): q=ax==k; U[q,0]=P[q,i]*m; U[q,1]=-P[q,j]*m
    return U
def rot(ry=0,rx=0,rz=0):
    a,b,c=(math.radians(v) for v in (ry,rx,rz)); Y=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]]); X=np.array([[1,0,0],[0,math.cos(b),-math.sin(b)],[0,math.sin(b),math.cos(b)]]); Z=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]]); return Y@X@Z
def mat(x=0,y=0,z=0,ry=0,rx=0,rz=0,m=1):
    M=np.eye(4); M[:3,:3]=rot(ry,rx,rz)@np.diag(m if isinstance(m,(list,tuple)) else [m]*3); M[:3,3]=[x,y,z]; return M
def spoj(L):
    L=[g for g in L if g is not None and len(g.I)]; o=0; I=[]
    for g in L: I.append(g.I+o); o+=len(g.P)
    return G(*(np.concatenate([getattr(g,k) for g in L]) for k in 'PNULCF'),np.concatenate(I))
_K={}
def nacti(p,jen=None,syrove=False):
    """Soubor glTF/GLB jako jeden kus. jen: názvy sítí, které se mají vzít."""
    kl=(p,tuple(jen) if jen else None)
    if kl in _K: return _K[kl].kopie()
    b=open(p,'rb').read(); d=os.path.dirname(p); BIN=None
    if b[:4]==b'glTF': n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); BIN=b[28+n:]
    else: g=json.loads(b)
    bf=[]
    for q in g['buffers']:
        if 'uri' not in q: bf.append(BIN)
        elif q['uri'].startswith('data:'):
            import base64; bf.append(base64.b64decode(q['uri'].split(',',1)[1]))
        else:
            from urllib.parse import unquote
            bf.append(open(os.path.join(d,unquote(q['uri'])),'rb').read())
    def acc(i):
        a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; t=CT[a['componentType']]; c=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0); sz=np.dtype(t).itemsize*c; B=bf[v['buffer']]
        if st and st!=sz: r=np.stack([np.frombuffer(B,t,c,o+k*st) for k in range(a['count'])])
        else: r=np.frombuffer(B,t,c*a['count'],o).reshape(-1,c)
        r=r.astype(np.float32) if t==np.float32 else r
        if a.get('normalized'): r=r.astype(np.float32)/np.iinfo(t).max
        return r
    out=[]; imn=[]
    for i,q in enumerate(g.get('images',[])):
        u=q.get('uri'); imn.append(os.path.splitext(os.path.basename(u))[0].replace('%20',' ') if u and not u.startswith('data:') else (q.get('name') or f'img{i}'))
    def uzel(i,M):
        n=g['nodes'][i]
        if 'matrix' in n: L=np.array(n['matrix']).reshape(4,4).T
        else:
            L=np.eye(4); x,y,z,w=n.get('rotation',[0,0,0,1]); R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]); L[:3,:3]=R@np.diag(n.get('scale',[1,1,1])); L[:3,3]=n.get('translation',[0,0,0])
        W=M@L
        if 'mesh' in n and (not jen or g['meshes'][n['mesh']].get('name') in jen or n.get('name') in jen):
            for pr in g['meshes'][n['mesh']]['primitives']:
                A=pr['attributes']; P=acc(A['POSITION']).astype(np.float32).copy(); c=len(P); I=(acc(pr['indices']) if 'indices' in pr else np.arange(c)).reshape(-1,3).astype(np.int32)
                Nn=acc(A['NORMAL']).astype(np.float32).copy() if 'NORMAL' in A else np.zeros((c,3),np.float32); U=acc(A['TEXCOORD_0']).astype(np.float32).copy() if 'TEXCOORD_0' in A else np.zeros((c,2),np.float32)
                C=np.ones((c,3),np.float32); Lr=np.full(c,-1,np.int16); m=g['materials'][pr['material']] if 'material' in pr else {}; pb=m.get('pbrMetallicRoughness',{}); f=np.array(pb.get('baseColorFactor',[1,1,1,1])[:3],np.float32)
                if 'KHR_materials_pbrSpecularGlossiness' in m.get('extensions',{}): pb={'baseColorTexture':m['extensions']['KHR_materials_pbrSpecularGlossiness'].get('diffuseTexture')} if m['extensions']['KHR_materials_pbrSpecularGlossiness'].get('diffuseTexture') else pb
                T=pb.get('baseColorTexture')
                if T:
                    tx=g['textures'][T['index']]; si=tx.get('source'); si=si if si is not None else next(iter(tx['extensions'].values()))['source']; nm=imn[si]; nm=nm[:-4] if nm.endswith('.png') else nm; tr=T.get('extensions',{}).get('KHR_texture_transform')
                    if tr: U=U*np.array(tr.get('scale',[1,1]),np.float32)+np.array(tr.get('offset',[0,0]),np.float32)
                    if nm in IMG: Lr[:]=LAY.index(IMG[nm])
                    else: # cizí obrázek do atlasu
                        k=(p,si)
                        if k not in ATL:
                            q=g['images'][si]; dat=open(os.path.join(d,q['uri']),'rb').read() if 'uri' in q else bf[g['bufferViews'][q['bufferView']]['buffer']][g['bufferViews'][q['bufferView']].get('byteOffset',0):][:g['bufferViews'][q['bufferView']]['byteLength']]; ATL[k]=len(OBR); OBR.append(dat)
                        c0=ATL[k]; v,b_=divmod(c0,16); Lr[:]=LAY.index('atlas1')+v; u=np.clip(U-np.floor(U.min(0)),0,1) if (np.ptp(U,axis=0)<=1.02).all() else U%1; U=((u*.96+.02+[b_%4,b_//4])/4).astype(np.float32)
                    C[:]=np.power(f,1/2.2)
                else: C[:]=np.power(f,1/2.2)
                if m.get('emissiveFactor') and max(m['emissiveFactor'])>.2: Fl=np.full(c,4,np.uint8)
                else: Fl=np.zeros(c,np.uint8)
                q=G(P,Nn,U,Lr,C,Fl,I)
                if 'NORMAL' not in A: q=normaly(q)
                out.append(q.m(W) if 'skin' not in n else q)
        for k in n.get('children',[]): uzel(k,W)
    for i in g['scenes'][g.get('scene',0)]['nodes']: uzel(i,np.eye(4))
    r=spoj(out); _K[kl]=r; return r.kopie()
def normaly(g):
    f=np.cross(g.P[g.I[:,1]]-g.P[g.I[:,0]],g.P[g.I[:,2]]-g.P[g.I[:,0]]); g.N=np.zeros_like(g.P)
    for k in range(3): np.add.at(g.N,g.I[:,k],f)
    g.N/=np.linalg.norm(g.N,axis=1,keepdims=True)+1e-9; return g
# ---- vesnické díly, věci a příroda jedním písmenem
def v(n): return nacti(V+n+'.gltf')
def w(n):
    for d in (Pr,Pr2):
        if os.path.exists(d+n+'.gltf') and os.path.getsize(d+n+'.gltf') and os.path.exists(d+n+'.bin'): return nacti(d+n+'.gltf')
    raise FileNotFoundError(n)
def n(x): return nacti(N+x+'.gltf')
def tw(x,jen=None): return nacti(TW+x+'.glb',jen)
def nasad(g,x=0,y=0,z=0,ry=0,m=1,vys=None,sir=None,**k):
    """Postaví věc na zem doprostřed místa x, z; vys/sir dorovná výšku nebo šířku."""
    a,b=g.rozmer(); c=(a+b)/2
    if vys: m=vys/(b[1]-a[1])
    if sir: m=sir/max(b[0]-a[0],b[2]-a[2])
    return g.t(-c[0],-a[1],-c[2]).t(x,y,z,ry=ry,m=m,**k)
def zjednodus(g,pomer,chyba=.02):
    """Ubere trojúhelníky (Blender Decimate); švy textur a barvy se drží."""
    import bpy
    if len(g.I)*pomer<8: return g
    me=bpy.data.meshes.new('z'); u,inv=np.unique(np.round(np.concatenate([g.P,g.L[:,None],g.F[:,None]],1),4),axis=0,return_inverse=True); I=inv.reshape(-1)[g.I]; dob=(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2]); I=I[dob]; Io=g.I[dob]
    me.from_pydata(u[:,:3].tolist(),[],I.tolist()); 
    if len(me.polygons)!=len(I): me.validate(); return g
    uv=me.uv_layers.new(name='u'); uv.data.foreach_set('uv',g.U[Io.reshape(-1)].reshape(-1)); at=me.color_attributes.new('c','FLOAT_COLOR','CORNER'); C=np.concatenate([g.C[Io.reshape(-1)],np.ones((len(Io)*3,1))],1); at.data.foreach_set('color',C.reshape(-1).astype(np.float32)); l2=me.color_attributes.new('q','FLOAT_COLOR','CORNER'); Q=np.stack([g.L[Io.reshape(-1)],g.F[Io.reshape(-1)],np.zeros(len(Io)*3),np.ones(len(Io)*3)],1); l2.data.foreach_set('color',Q.reshape(-1).astype(np.float32)); me.normals_split_custom_set(g.N[Io.reshape(-1)].tolist())
    ob=bpy.data.objects.new('z',me); bpy.context.scene.collection.objects.link(ob); md=ob.modifiers.new('d','DECIMATE'); md.ratio=pomer; md.use_collapse_triangulate=True; dg=bpy.context.evaluated_depsgraph_get(); e=ob.evaluated_get(dg).to_mesh(); e.calc_loop_triangles(); nl=len(e.loops)
    vi=np.empty(nl,np.int32); e.loops.foreach_get('vertex_index',vi); P=np.empty(len(e.vertices)*3,np.float32); e.vertices.foreach_get('co',P); P=P.reshape(-1,3)[vi]; U=np.empty(nl*2,np.float32); e.uv_layers[0].data.foreach_get('uv',U); C=np.empty(nl*4,np.float32); e.color_attributes['c'].data.foreach_get('color',C); Q=np.empty(nl*4,np.float32); e.color_attributes['q'].data.foreach_get('color',Q); Nn=np.empty(nl*3,np.float32); e.corner_normals.foreach_get('vector',Nn); T=np.empty(len(e.loop_triangles)*3,np.int32); e.loop_triangles.foreach_get('loops',T); Q=Q.reshape(-1,4)
    r=G(P,Nn.reshape(-1,3),U.reshape(-1,2),np.round(Q[:,0]).astype(np.int16),C.reshape(-1,4)[:,:3],np.round(Q[:,1]).astype(np.uint8),T.reshape(-1,3)); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); return svar(r)
def svar(g):
    k=np.concatenate([np.round(g.P,3),np.round(g.N,1),np.round(g.U,3),g.L[:,None],np.round(g.C,2),g.F[:,None]],1); _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); I=inv.reshape(-1)[g.I]; I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]; return G(g.P[i],g.N[i],g.U[i],g.L[i],g.C[i],g.F[i],I.astype(np.int32)).uklid()
def kouty(g,dosah=1.1,sila=.62,n_=20,zem=True,det=0):
    """Stín v koutech a u země do barvy bodů."""
    import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector
    bv=BVHTree.FromPolygons(g.P.tolist(),g.I.tolist()); rs=np.random.RandomState(3); d=rs.normal(size=(n_,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); o=np.zeros(len(g.P),np.float32); list_=np.isin(g.L,[LAY.index(x) for x in ('m_pine','m_birch','m_round','m_oval','m_small','vine')])
    kl=np.round(np.concatenate([g.P,g.N],1),2); _,i1,inv=np.unique(kl,axis=0,return_index=True,return_inverse=True); A=np.zeros(len(i1),np.float32)
    for j,i in enumerate(i1):
        p=g.P[i]; nn=g.N[i]; s=0
        for k in d:
            q=k if k@nn>0 else -k; q=q+nn*.35; q=q/np.linalg.norm(q); O=p+nn*.02; h=bv.ray_cast(Vector(O.tolist()),Vector(q.tolist()),dosah)
            if h[0] is not None: s+=1-h[3]/dosah
            elif zem and q[1]<-.05 and O[1]>=0 and O[1]/-q[1]<dosah: s+=(1-O[1]/-q[1]/dosah)*.8
        A[j]=s/n_
    o=A[inv.reshape(-1)]; g=g.kopie(); g.C*=(1-np.clip(o*1.35,0,1)*sila)[:,None]; return g
