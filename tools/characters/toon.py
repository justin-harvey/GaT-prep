"""Turns the toon passes into the comic ink versions."""
import OpenEXR,json,numpy as np,cv2,sys
def load(c):
    e=OpenEXR.File(f'{c}_P.exr'); D={}
    for p in e.parts:
        for k,v in p.channels.items(): D[k.replace('ViewLayer.','')]=v.pixels
    return D,json.load(open(f'{c}_mid.json'))
H=lambda h:np.array([int(h[i:i+2],16) for i in(4,2,0)],np.float32)
# lit, shadow, highlight(None = matte)
PAL=dict(waffle=('FFC64D','D9801F',None),blue=('2F80ED','1A4FB8','8CC0FF'),glove=('F5404E','B31B2C','FFA9A5'),red=('F5404E','B31B2C','FFA9A5'),cape=('E63946','A31B30',None),
 syrup=('8B4A16','5A2A0A','E9A866'),butter=('FFE066','F0B62E','FFF7CC'),eyewhite=('FFFFFF','C9DDF5',None),black=('111111','111111',None),iris=('8B4A16','5A2A0A',None),
 limb=('F2A93B','CC7420',None),mouth=('6B1020','6B1020',None),tongue=('FF7A7A','E2505C',None),gold=('FFD93D','E69A12','FFF6C0'),glint=('FFFFFF','FFFFFF',None),lip=('111111','111111',None),
 cheek=('FF9A5C','FF9A5C',None),white=('FFFFFF','C9DDF5',None),steel=('D3DDEC','93A4C0','FFFFFF'),steel2=('8FA0BC','5F6F8C','DCE6F5'),glass=('1D2B3A','142030',None),dark=('3A3F4C','22262E',None),
 rubber=('3A3D46','1E2026',None),cyan=('5CE1E6','5CE1E6',None),glowy=('FFD93D','F2A81C','FFF6C0'),green=('2BD07F','179A58','C9FFE2'),redb=('FF4B57','C62232','FFC4C0'))
def ink(mask,r):
    r=int(round(r)); return cv2.dilate(mask.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))>0
def toon(c,halftone=True,out=None,ink_scale=None):   # ink_scale: bolder lines for pictures shown small
    D,M=load(c); inv={v:k for k,v in M.items()}
    a=D['Combined'][...,3]; mid=np.rint(D['Material Index.X']).astype(int); oid=np.rint(D['Object Index.X']).astype(int); z=D['Depth.Z']; z=np.where(z>50,50,z)
    N=np.dstack([D['Normal.X'],D['Normal.Y'],D['Normal.Z']]); N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-6
    l=D['Diffuse Direct'][...,:3].mean(2); l=cv2.GaussianBlur(np.clip(l,0,1.5).astype(np.float32),(0,0),3)
    h,w=l.shape; S=ink_scale or h/2200
    img=np.zeros((h,w,3),np.float32); solid=a>.5
    yy,xx=np.mgrid[0:h,0:w]; p=15*S; u=(xx+yy)/1.41421; v=(xx-yy)/1.41421
    dot=np.hypot((u%p)-p/2,(v%p)-p/2)/p
    Hv=np.array([-.36,-.78,.50]); Hv/=np.linalg.norm(Hv); spec=cv2.GaussianBlur((N@Hv).astype(np.float32),(0,0),2.5)
    R=np.array([.80,.05,.25]); R/=np.linalg.norm(R); rim=(N@R)>.90
    lo,hi=.24,.52
    l=np.where(mid==M.get('cape',-9),l*1.0+.24,l)
    for i,k in inv.items():
        m=mid==i
        if not m.any(): continue
        A,B,C=PAL[k]; A,B=H(A),H(B)
        img[m]=A
        if k=='waffle':
            g=cv2.GaussianBlur((D['Diffuse Color'][...,1]*(D['Combined'][...,3]>.5)).astype(np.float32),(0,0),4); img[m&(g<.385)]=H('EFA035')
        flat=k in('cyan','glint','black','mouth','lip','cheek')
        if flat: continue
        if halftone:
            r=np.clip((hi-l)/(hi-lo),0,1)*.62; img[m&(dot<r)]=B
        img[m&(l<(lo if halftone else .36))]=B
        if k in('blue','glove','red','steel','cape','gold') : 
            q=m&(l<lo)&rim; img[q]=B*.35+A*.65
        if C: img[m&(spec>(.982 if k!='syrup' else .965))]=H(C)
    # edges
    def df(x): 
        g=np.zeros((h,w),x.dtype); g[:-2]=np.maximum(g[:-2],abs(x[2:]-x[:-2])); g[:,:-2]=np.maximum(g[:,:-2],abs(x[:,2:]-x[:,:-2])); return g
    zed=df(z.astype(np.float32))
    nd=np.zeros((h,w),np.float32); nd[:-3]=1-(N[3:]*N[:-3]).sum(2); nd[:,:-3]=np.maximum(nd[:,:-3],1-(N[:,3:]*N[:,:-3]).sum(2))
    me=df(mid)>0; oe=(df(oid)>0)&(zed>.10)
    soft=np.isin(mid,[M.get(k,-9) for k in('cheek','cyan','glint','iris','black','tongue')]); soft=ink(soft,11)
    glint=ink(mid==M.get('glint',-9),6)
    sil=(solid.astype(np.uint8)-cv2.erode(solid.astype(np.uint8),np.ones((3,3),np.uint8)))>0
    crease=(nd>.42)&solid&~soft
    if c=='waffle': crease|=(nd>.30)&(mid==M['waffle'])
    lz=cv2.GaussianBlur(z.astype(np.float32),(0,0),3*S)-cv2.GaussianBlur(z.astype(np.float32),(0,0),10*S)
    gl=cv2.erode((mid==M.get('glove',-9)).astype(np.uint8),np.ones((21,21),np.uint8))>0
    crease|=gl&(lz>.0016)
    n,lab,st,_=cv2.connectedComponentsWithStats(crease.astype(np.uint8),connectivity=8); crease=crease&(st[lab,4]>60*S*S*4)
    K=ink(crease,2.2*S)|ink((me&solid&~soft)|(oe&solid),5*S)|ink((zed>.35)&solid,7*S)
    ck=mid==M.get('cheek',-9)
    if ck.any(): K&=~(ink(cv2.resize(ck.astype(np.uint8),(w,h))>0,30)&np.isin(mid,[M['cheek'],M['waffle']]))
    K&=~glint
    brown=(mid==M.get('waffle',-9))&~ink((me&solid)|(oe&solid)|((zed>.35)&solid),6*S); img[K&solid&~brown]=H('111111'); img[K&solid&brown]=H('B5651D')
    out_sil=ink(sil,13*S); al=(solid|out_sil); img[out_sil]=H('111111')
    # a thin shine is kept off the outline
    res=np.dstack([img,al*255.]).astype(np.uint8)
    pm=res.astype(np.float32); pm[...,:3]*=pm[...,3:]/255; sm=cv2.resize(pm,(w//2,h//2),interpolation=cv2.INTER_AREA); sm[...,:3]/=np.maximum(sm[...,3:]/255,1e-3)
    cv2.imwrite(out or f'{c}_toon.png',np.clip(sm,0,255).astype(np.uint8)); return
if __name__=='__main__':
    for c in('waffle','gizmo'): toon(c)
    o=[]
    for c in('waffle','gizmo'):
        q=cv2.imread(c+'_toon.png',-1).astype(np.float32); al=q[...,3:]/255; o.append(q[...,:3]*al+np.array([237,128,47.])*(1-al))
    cv2.imwrite('p.png',np.hstack(o).astype(np.uint8))
