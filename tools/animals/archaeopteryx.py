"""Archaeopteryx: about as big as a raven, 50 cm from nose to tail (Natural History Museum, London; Field Museum). Feathers and wings like a bird, but teeth, claws on the wings and a long bony tail. One study of a feather found it was black; the blue shine and the pale chest are guesses."""
from standing import *
def bf(X):
    x,y,z=X; q=-z; at=[.0,.05,.10,.15,.190,.200]; up=np.interp(q,at,[.074,.064,.048,.038,.024,.004]); lo=np.interp(q,at,[.066,.058,.044,.035,.022,.004]); w=np.interp(q,at,[.066,.056,.038,.028,.018,.004]); c=-.010-.06*np.clip(q-.04,0,1); h=np.where(y>c,up,lo); d=(L(x/w,(y-c)/h)-1)*np.minimum(w,h)*.75; d=smax(d,-z-.200,.008); d=smax(d,z+.005,.004); d=nostril(d,(abs(x),y,z),(.017,.010,-.168),(.0055,.0050,.009),.003); return groove(d,np.maximum(abs(y-c+.008+.004*np.sin(q*40)),z+.045),deep=.004,wide=.0014)
def bc(P,x,y,z): P.c[:]=hexc('#232838'); P.on('#4d4a5a',ss(-.09,-.15,z)); P.on('#9a8f92',ss(-.022,-.040,y+.06*z)*ss(-.05,-.10,z)*.8); P.on('#120f14',ss(.003,.0,ell((abs(x),y,z),(.017,.010,-.168),(.0055,.0050,.009)))); P.g[:]=.14
def paint(P,K,p,q,E,n): P.on('#2f3d5c',ss(.1,.9,n[:,1])*.55); P.on('#c9a27a',ss(.70,.60,p[1]+.35*(p[2]+.1))*ss(-.02,-.18,p[2])*.8); P.on('#7d8fb0',ss(1.9,1.4,L(*E.local(p))/E.r)*.8)
def extra(names,N):
    """claws on the wings, and a long bony tail with a feather on each side of every bone"""
    o=[]; w=np.zeros(N,F32); w[names.index('tail1')]=1
    for s,n in((1,'R'),(-1,'L')):
        for k in range(3): z=-.205+.020*k; o.append(tube([((s*(.092+.004*k),.600-.030*k,z+.03),.0085),((s*(.100+.004*k),.575-.032*k,z),.0065),((s*(.100+.004*k),.545-.034*k,z-.010),.002)],'#1b181d',names.index('fold'+n),N,seg=6,steps=5))
    q=[]; m=13
    for i in range(m):
        t=i/(m-1); at=(0,.415-.012*i*0,.20+.40*t)
        for s in(1,-1): q.append(feather((s*.004,at[1],at[2]),s*(34-20*t),.155+.075*t,.026,lambda k:'#1c202e' if k<.80 else '#d9c6a0',lambda k:'#3b4156' if k<.80 else '#d9c6a0',w,4,4,lift=-.0012*i,droop=.03))
    f=merge(q); o.append(tilt(f,(0,.415,.17),-14)); tl=tube([((0,.430,.10),.040),((0,.420,.22),.024),((0,.415,.40),.013),((0,.415,.60),.005)],'#232838',names.index('tail1'),N,seg=8,steps=10); o.append(tilt(tl,(0,.415,.17),-14)); return o
if __name__=='__main__':
    make('archaeopteryx',.44,[((0,.640,-.120),.098),((0,.560,-.020),.118),((0,.490,.080),.090),((0,.440,.160),.046)],(0,.850,-.235),.070,-4,
     [((0,.690,-.150),.09),((0,.780,-.200),.065)],[((0,.665,-.130),.092),((0,.740,-.180),.070),((0,.830,-.222),.060)],[((0,0,-.03),.02),((0,0,-.2),.01)],0,(.80,.24,-.34),('#d9a23a','#8a5a1c'),('#232838','#1c202e'),paint,bc,
     ((-.200,.680),(.200,.440),.200),lambda P,s,c:(P.on('#33456b',ss(-.2,.5,c)*.55)),
     dict(arm=(.17,.20,.14),sweep=(.02,-.02,.06),chord=(.25,.20,.10),prim=(9,.30,.050),sec=(10,.25,.050),cov=lambda u,c,top:'#2a3450',col=lambda k,q,t,top:'#1c202e' if top else '#3b4156'),
     dict(hip=(.060,.470,.010),heel=(.066,.220,.075),foot=(.066,.028,-.01),thigh=.058,shank=.0165,color='#8d7f5e',feathers='#232838',toes='x3',long=(.085,.105,.085),back=.06,spread=24),
     dict(r=.86,fit=.9,mid=.50,tailw=1,walk=dict(stride=.28,lift=.06),eat=[-.45,-.45],call=[.10,.45],bob=.05,face=[0,.85,-.30],zoom=.42,headr=.42),
     beakf=bf,level=18,lid='#6d7f9e',rim='#17141a',lens=.12,zoom=2.2,box=((-.24,.15,-.46),(.24,1.00,.36)),beakbox=((-.08,.74,-.47),(.08,.95,-.21)),beaktris=(1700,360),eyer=.21,yaw=-60,extra=extra)
