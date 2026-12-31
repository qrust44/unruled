# Výtvory lidí: modely z mint.gg (CC0), zjednodušené, s barvami z textury a ztlumené. vt_<námět> je postavička k námětu, vy_<podoba> hotová věc.
#   python vytvory.py 0/4 & … ; python vytvory.py slozit
import sys,pickle,glob
from veci import *
from vystup import uloz
NAM={'ptak':'tawny-owl','more':'curling-ocean-wave','hvezdy':'orange-starfish','ticho':'praying-hands','ohen':'burning-campfire','kamen':'standing-menhir-stone','dest':'cumulus-cloud','vlk':'gray-wolf','kun':'bay-horse','ryba':'sardine-fish','strom':'ash-tree','kost':'wolf-skull','barva':'scallop-shell','vune':'bluebell-flowers','stin':'common-raven','vitr':'white-bird-feather','snih':'snowflake','mesic':'crescent-moon','kvet':'red-flower','houba':'brown-porcini-mushroom','vcela':'honey-bee','uzel':'trefoil-knot','zelezo':'blacksmith-anvil','jmeno':'fantasy-rune-stone','cislo':'white-six-sided-die','sen':'sleeping-curled-cat','stari':'dead-leafless-tree','tma':'bat','vyska':'snowy-mountain-peak','jeskyne':'rocky-cave-entrance','lod':'viking-longship','pisen':'medieval-lute','srdce':'red-heart-shape','had':'snake','liska':'red-fox','medved':'standing-brown-bear','jelen':'red-deer-stag','zajic':'european-brown-hare','ovce':'woolly-sheep','oko':'low-poly-human-eye','ruka':'cartoon-hand','domov':'cottage-house','cesta':'brown-leather-boot','kour':'clay-sculpture-bust','prach':'sand-hourglass','zvon':'brass-ship-bell','zub':'human-molar-tooth','maska':'kitsune-fox-mask','chleb':'crusty-bread-loaf','okno':'arched-window'}
VEC={'maska':'african-wooden-mask','obraz':'framed-painting','nahrdelnik':'pearl-necklace','amulet':'megalodon-tooth','hracka':'cloth-rag-doll','hrackaK':'wooden-rocking-horse','hrackaL':'wooden-toy-sailboat','vlajka':'medieval-banner-flag','prsten':'gold-signet-ring','koberec':'area-rug','kolac':'mince-pie','kniha':'leather-bound-journal','pribeh':'rolled-parchment-scroll','jidloT':'bowl-of-curry'}
TON={'nahrdelnik':'#8f9a9c','koberec':'#8c4f45'}
TRI={'koberec':90,'maska':900,'obraz':700,'amulet':900,'jelen':900,'vcela':900,'lod':900,'strom':800,'stari':800,'medved':800,'vlk':800,'kun':800,'liska':800,'ptak':800,'hrackaK':900}
OT={'tma':(0,55),'oko':(90,0)}  # natočení čelem k pohledu
def jeden(k,sl):
    try: g=mint(sl,TRI.get(k,560))
    except (KeyError,IndexError,StopIteration): g=nacti(VZ+'/mint/'+sl+'.glb').na('plaster',1.5); g.U*=0; g=svar(hladce(g)); _,iv=np.unique(np.round(g.P,4),axis=0,return_inverse=True); _,q=np.unique(np.sort(iv.reshape(-1)[g.I],1),axis=0,return_index=True); g.I=g.I[np.sort(q)]; g=g.uklid(); g=hladce(zjednodus(g,min(1,TRI.get(k,560)/len(g.I)))) if len(g.I)>90 else g
    if k in OT: g=g.t(ry=OT[k][0]).t(rx=OT[k][1])
    a,b=g.rozmer(); c=(a+b)/2; g=g.t(-c[0],-a[1],-c[2]).t(m=1/(b-a).max())
    if k in TON: g=g.natri(TON[k])
    _,iv=np.unique(np.round(g.P,3),axis=0,return_inverse=True); iv=iv.reshape(-1); s=np.zeros((iv.max()+1,3)); np.add.at(s,iv,g.C); g.C=(s/np.bincount(iv)[:,None])[iv].astype(np.float32); g.U=(g.P[:,[0,2]]*1.5).astype(np.float32); g=svar(g)
    l=g.C@np.array([.3,.59,.11],np.float32); g.C=np.clip((l[:,None]*.34+g.C*.66)*.9,.06,.86).astype(np.float32)
    return kouty(g,.25,.5,12,False)
if __name__=='__main__':
    V=[('vt_'+k,k,s) for k,s in NAM.items()]+[('vy_'+k,k,s) for k,s in VEC.items()]
    if sys.argv[1]=='slozit':
        P={}
        for f in sorted(glob.glob('out/vyt[0-9].pkl')): P.update(pickle.load(open(f,'rb')))
        assert len(P)==len(V),(len(P),len(V)); print(len(P),sum(len(g.I) for g in P.values()),uloz({k+'_0':P[k] for k,_,_ in V},os.path.dirname(os.path.abspath(__file__))+'/'+(sys.argv[2] if len(sys.argv)>2 else '../../modely/')+'vytvory.bin'))
    else:
        i,n_=map(int,sys.argv[1].split('/')); D={}
        for q,k,s in V[i::n_]:
            D[q]=jeden(k,s); print(q,len(D[q].I),[round(float(x),2) for x in np.ptp(D[q].P,axis=0)],flush=True)
        pickle.dump(D,open(f'out/vyt{i}.pkl','wb'))
