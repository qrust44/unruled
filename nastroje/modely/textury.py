# Vrstvy textur světa (512) a lidí (1024): zklidnění barev, příprava na barvení, masky listů.
import sys; sys.path.insert(0,sys.path[0]); from kit import *; from PIL import Image,ImageFilter; import io
Image.MAX_IMAGE_PIXELS=None; TH=VZ+'/thatch/'; S5=512
def ob(p,s=S5): return np.asarray(Image.open(p).convert('RGBA').resize((s,s),Image.LANCZOS),np.float32)/255
lum=lambda a:(a[...,:3]@np.array([.3,.59,.11],np.float32))[...,None]
def ton(a,sat=.7,m=None,k=1.,tint=(1,1,1)):
    l=lum(a); c=l+(a[...,:3]-l)*sat
    if k!=1: c=np.clip((c-l.mean())*k+l.mean(),0,1)
    if m: c=c*m/max(l.mean(),.01)
    return np.clip(c*np.array(tint,np.float32),0,1)
def sede(a,m=.7,k=1.): return np.repeat(ton(a,0,m,k),3,2) if False else ton(a,0,m,k)
f={'wood':lambda:ton(ob(V+'T_WoodTrim_BaseColor.png'),.62,.42),'plaster':lambda:ton(ob(V+'T_Plaster_BaseColor.png'),.55,.74,1.5),'stone':lambda:ton(ob(V+'T_UnevenBrick_BaseColor.png'),.5,.50,1.25),'brick':lambda:ton(ob(V+'T_Brick_BaseColor.png'),.45,.50,1.2),'rocktrim':lambda:ton(ob(V+'T_RockTrim_BaseColor.png'),.4,.50,1.1),'tiles':lambda:ton(ob(V+'T_RoundTiles_BaseColor.png'),0,.74,1.35),
 'furniture':lambda:ton(ob(Pr+'T_Trim_Furniture_BaseColor.png'),.65,.44),'metal':lambda:ton(ob(Pr+'T_Trim_Metal_BaseColor.png'),.5,.42),'props':lambda:ton(ob(Pr+'T_Trim_Props_BaseColor.png'),.7),'cloth':lambda:ton(ob(Pr+'T_Trim_Cloth_BaseColor.png'),.6),'ornament':lambda:ton(ob(V+'T_MetalOrnaments_BaseColor.png'),.5,.42),
 'bark':lambda:ton(ob(N+'Bark_NormalTree.png'),.5,.34),'birch':lambda:ton(ob(N+'Bark_BirchTree.png'),.5,.66),'dead':lambda:ton(ob(N+'Bark_DeadTree.png'),.6,.33),'pine':lambda:ton(ob(N+'Bark_PineTree.png'),.55,.27),'rocks':lambda:ton(ob(N+'Rocks_Diffuse.png'),.55,.46),'pathrocks':lambda:ton(ob(N+'PathRocks_Diffuse.png'),.5,.44),'mushrooms':lambda:ton(ob(N+'Mushrooms.png'),.7),'grass':lambda:np.repeat(np.repeat(np.linspace(1.,.42,512)[:,None,None],512,1),3,2),
 'thatch':lambda:ton(ob(TH+'ThatchedRoof001A/1K-JPG/ThatchedRoof001A_1K-JPG_Color.jpg'),.9,.60,2.1,(1.06,.98,.80)),'moss':lambda:ton(ob(TH+'ThatchedRoof002B/1K-JPG/ThatchedRoof002B_1K-JPG_Color.jpg'),.75,.36,1.3)}
mas={'m_pine':'Leaf_Pine','m_birch':'Leaves_Birch','m_round':'Leaves_CherryBlossom','m_oval':'Leaves_NormalTree','m_small':'Leaves_TallThick','vine':None,'leaves':'Leaves','flowers':'Flowers'}
def vyplet(rgb,a):
    """Barvu listů roztáhne pod průhlednost, ať kolem nich není tmavý lem."""
    o=rgb*a; w=a.copy()
    for r in (2,4,8,16,40):
        bl=lambda q:np.stack([np.asarray(Image.fromarray((q[...,i]*255).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)),np.float32)/255 for i in range(q.shape[2])],2); O=bl(o); W=bl(w); n=O/np.maximum(W,.004); o=np.where(w>.5,o,np.where(W>.01,n,o)); w=np.maximum(w,(W>.01)*1.)
    return o
if __name__=='__main__':
    out=sys.argv[1]; bunky=[]; M=[]
    for l in LAY:
        if l in mas:
            a=ob((N+mas[l]+'.png') if mas[l] else V+'T_VineLeaf_png.png'); A=a[...,3:4]; c=vyplet(ton(a,.72)*.9,A) if l in('leaves','flowers') else np.ones((512,512,3),np.float32)*.95; bunky.append(c); M.append((l,A[...,0]))
        elif l.startswith('atlas'):
            v=int(l[5:])-1; c=np.full((512,512,3),.5,np.float32)
            if os.path.exists(out+'/atlas.npy'):
                D=np.load(out+'/atlas.npy',allow_pickle=True)
                for j,d in enumerate(D[v*16:v*16+16]): c[j//4*128:j//4*128+128,j%4*128:j%4*128+128]=ton(np.asarray(Image.open(io.BytesIO(d)).convert('RGBA').resize((128,128),Image.LANCZOS),np.float32)/255,.7)
            bunky.append(c)
        else: bunky.append(f[l]())
    n_=len(bunky); W=4; R=(n_+len(M)+W-1)//W; sh=np.zeros((R*512,W*512,3),np.float32)
    for i,b in enumerate(bunky+[np.repeat(a[...,None],3,2) for _,a in M]): sh[i//W*512:i//W*512+512,i%W*512:i%W*512+512]=b
    Image.fromarray((sh*255).round().astype(np.uint8)).save(out+'/svet.webp',quality=80,method=6); json.dump({'vrstvy':LAY,'masky':[LAY.index(l) for l,_ in M]},open(out+'/svet.json','w')); print(os.path.getsize(out+'/svet.webp'),R)
