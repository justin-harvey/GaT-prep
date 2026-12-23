"""What the three seals and the walrus share: a heavy body lying on the ground, a chest and neck that lift, a round head, two front flippers and two back ones.
Sculpted about 2 units long, facing -z, then grown to true size."""
from swimmer import *
def seal(name,o,scale):
    """o: body and neck (balls from the tail to the head), head=(center, size, nose down degrees), eye, bones chest/neck/neck2, front and hind flippers, and colors"""
    at,hr,pit=o['head']; HD=Head(at,pit); ex_,ey_,ez_,er=o['eye']; E=Eye(HD.out((ex_*hr,ey_*hr,ez_*hr)),er,yaw=-42,pitch=0,roll=o.get('roll',5),up=.34,low=.44); W=o.get('wide',1.); f,h=o['front'],o['hind']
    fr=[lambda p,g=g:g['F'](p) for g in f['parts']]; hi=[lambda p,g=g:g['F'](p) for g in h]
    def F0(p):
        x,y,z=p; d=chain((x/W,y,z),o['body'],o.get('melt',.10)); q=HD(p); d=smin(d,o['skull'](q),hr*.45); d=smax(d,.004-y,.05)
        if 'arm' in f: d=smin(d,chain(mir(p),f['arm'],.03),.05)
        for g in fr: d=smin(d,g(p),.035)
        for g in hi: d=smin(d,g(p),.030)
        return o['shape'](d,p,q) if 'shape' in o else d
    seat(E,F0,.42); F=lambda p:E.carve(F0(p),p,1.12); s=lambda q,k:(k*q[0],q[1],q[2]); b=o['body']; J=o['joints']; g=f['parts'][0]; tip=np.array(g['at'])+g['u']*g['long']*.9
    B=[bone('hips',None,(0,b[2][0][1],b[2][0][2]),[(b[1][0],b[2][0],b[1][1]*.7),(b[2][0],J['chest'],b[2][1]*.8)])]; nk=[k for k in('neck','neck2') if k in J]; P=[J['chest']]+[J[k] for k in nk]+[HD.at]; up='hips'
    for i,k in enumerate(['chest']+nk): B.append(bone(k,up,P[i],[(tuple(np.array(P[i])*.75+np.array(P[i+1])*.25),tuple(np.array(P[i])*.2+np.array(P[i+1])*.8),o['thick'][i])])); up=k
    B+=[bone('head',up,HD.at if 'hj' not in o else o['hj'],[(HD.out((0,0,0)),HD.out((0,0,-hr)),hr*.8)]),bone('lidR','head',E.c,OFF),bone('lidL','head',(-E.c[0],*E.c[1:]),OFF),bone('tail1','hips',b[1][0],[(b[0][0],tuple(np.array(h[0]['at'])*[0,1,1]+h[0]['u']*[0,1,1]*h[0]['long']),b[0][1]*.8)])]
    a0=f['arm'][0][0] if 'arm' in f else g['at']; a1=f['arm'][-1][0] if 'arm' in f else tuple(np.array(g['at'])+g['u']*g['long']*.3)
    for n,k in(('R',1),('L',-1)): B.append(bone('flip'+n,'hips',s(a0,k),[(s(a1,k),s(tuple(tip),k),.03)]+([(s(tuple(np.array(a0)*.5+np.array(a1)*.5),k),s(a1,k),.04)] if 'arm' in f else []),k))
    names=[q['name'] for q in B]; N=len(names); hd=names.index('head')
    def paint(v,n):
        p=tuple(v.T.astype(float)); P=Paint(len(v),o['colors'][0]); K=Paint(len(v),o['colors'][1]); P.g[:]=o.get('gloss',.22); o['paint'](P,K,p,tuple(c/hr for c in HD(p)),n,E); near=ss(1.8,1.3,L(*E.local(p))/E.r); P.lit=np.clip(.6*near,0,1); P.ink=K.c; return P
    mk=(lambda v:(lambda p:o['mark'](p,tuple(c/hr for c in HD(p)),E)*1.)(tuple(np.asarray(v,float).T))) if 'mark' in o else None
    ex=[E.ball(o.get('iris',('#3e2a1c','#1c100a')),'#1c0f09','#050303','#2a1c16',hd,N,lids(names),o['lid'],o.get('rim','#17130f'))]+E.rim(F,o.get('rim','#17130f'),hd,N,wide=.18,tear=.1)
    for w in o.get('whiskers',()):                                                   # a, b: root and tip in the head's own frame, in head sizes
        for k in(1,-1): a_,b_,r_,c_=w; q=lambda c:s(HD.out(tuple(hr*e for e in c)),k); ex.append(cone(q(a_),q(b_),r_,c_,hd,N,seg=4))
    ex+=o['extra'](names,N,HD) if 'extra' in o else []
    M=dict(kind='sea',lid=E.hinge(),eye=E.c[1],face=[0,E.c[1],E.c[2]-hr*.5],zoom=o.get('look',.55),walk=dict(stride=.3,lift=.05),**o['meta'])
    build(name,[dict(F=F,tris=o.get('tris',(8500,2000)))],paint,B,*o['box'],Lens(HD.at,hr*1.9,o.get('zoom',1.9)),M,ex,res=o.get('res',.0110),size=1.,mark=mk,stiff=lambda p:ss(hr*1.55,hr*.9,L(p[0],p[1]-HD.at[1],p[2]-HD.at[2])),scale=scale,least=o.get('least',(.008,.025)),most=(.12,.22))
