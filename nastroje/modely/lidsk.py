# Načte postavu s kostrou (glTF): body, normály, textura a plné váhy ke kostem.
import json,struct,os,numpy as np
from urllib.parse import unquote
from kit import G,CT,NC
def skin(p,jen=None):
    b=open(p,'rb').read(); d=os.path.dirname(p); BIN=None
    if b[:4]==b'glTF': n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); BIN=b[28+n:]
    else: g=json.loads(b)
    bf=[BIN if 'uri' not in q else open(os.path.join(d,unquote(q['uri'])),'rb').read() for q in g['buffers']]
    def acc(i):
        a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; t=CT[a['componentType']]; c=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0); sz=np.dtype(t).itemsize*c; B=bf[v['buffer']]
        r=np.stack([np.frombuffer(B,t,c,o+k*st) for k in range(a['count'])]) if st and st!=sz else np.frombuffer(B,t,c*a['count'],o).reshape(-1,c)
        if a.get('normalized'): r=r.astype(np.float32)/np.iinfo(t).max
        return r
    s=g['skins'][0]; jm=[g['nodes'][j]['name'] for j in s['joints']]; IB=acc(s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); J={k:np.linalg.inv(m.astype(np.float64)) for k,m in zip(jm,IB)}
    prim={}
    for n in g['nodes']:
        if 'mesh' not in n or (jen and n.get('name') not in jen and g['meshes'][n['mesh']].get('name') not in jen): continue
        for k,q in enumerate(g['meshes'][n['mesh']]['primitives']):
            A=q['attributes']; P=acc(A['POSITION']).astype(np.float32); c=len(P); m=g['materials'][q['material']] if 'material' in q else {}
            r=G(P,acc(A['NORMAL']).astype(np.float32),acc(A['TEXCOORD_0']).astype(np.float32) if 'TEXCOORD_0' in A else np.zeros((c,2),np.float32),np.zeros(c,np.int16),np.ones((c,3),np.float32),np.zeros(c,np.uint8),acc(q['indices']).reshape(-1,3).astype(np.int32))
            W=np.zeros((c,len(jm)),np.float32); jj=acc(A['JOINTS_0']); ww=acc(A['WEIGHTS_0'])
            for i in range(4): np.add.at(W,(np.arange(c),jj[:,i].astype(int)),ww[:,i])
            r.W=W/np.maximum(W.sum(1,keepdims=True),1e-6); r.mat=m.get('name'); prim[(n.get('name') or '')+(f':{k}' if k else '')]=r
    return {'J':J,'jm':jm,'prim':prim}
