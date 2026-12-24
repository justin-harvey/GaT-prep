"""The South American sea lion from Be the Penguin, stretched out for swimming: about 2.4 m long, tawny brown, with a thick neck, a blunt nose and long front flippers. He pulls himself through the water with the front pair and steers with the back pair (Animal Diversity Web)."""
from swimmer import *
PROF=[(-1.0,.022,.014,.013),(-.985,.024,.043,.038),(-.94,.030,.064,.056),(-.88,.044,.080,.076),(-.80,.052,.098,.100),(-.70,.040,.108,.118),(-.56,.018,.138,.156),(-.36,.0,.188,.202),(-.14,-.004,.196,.204),(.10,.0,.166,.172),(.32,.0,.122,.124),(.52,.0,.080,.080),(.66,.0,.054,.048),(.75,.0,.034,.026),(.79,.0,.012,.010)]
mouth=lambda p:p[1]-np.interp(p[2],[-1,-.93,-.86,-.80],[.000,-.004,.006,.022])
def shape(d,p):
    m=mir(p); d=smin(d,ell(m,(.032,.006,-.955),(.034,.030,.036)),.018); d=smin(d,cap(m,(.092,.090,-.755),(.120,.074,-.715),.011,.005),.010)
    d=smax(d,-(L(m[0]-.015,m[1]-.040,m[2]+.998)-.0085),.004); return groove(d,np.maximum(abs(mouth(p)),(p[2]+.835)*.5),deep=.005,wide=.0030)
def hind(p): return plate(mir(p),(.030,.0,.69),unit((.24,-.02,1)),unit((1,0,-.24)),rounded([(-.05,-.034),(.08,-.044),(.20,-.060),(.305,-.070),(.325,-.010),(.300,.055),(.18,.052),(.06,.040),(-.05,.030)]),.013)
def paint(P,K,p,n,E):
    x,y,z=p; P.on('#c89a63',ss(-.35,-.75,z)*.75); P.on('#a87544',ss(.1,.6,z)*.5); P.on('#dcb887',ss(-.02,-.16,y)*.45); P.on('#6f4a2c',ss(.17,.30,abs(x))*.9); P.on('#6f4a2c',ss(.70,.80,z)*.9); P.on('#7a5636',ss(-.90,-.97,z)*.7); P.on('#2a1a14',ss(.030,.020,L(x*.8,y-.040,z+1.0))); P.on('#8f6238',ss(.35,.9,noise((x,y,z*.6),17,1.))*.25)
if __name__=="__main__":
    swimmer('sealion',dict(prof=PROF,eye=(.076,.078,-.862,.0165),colors=('#b98a55','#b98a55'),lid='#a47848',paint=paint,shape=shape,gloss=.42,headz=-.60,
     fins=[(hind,.030)],flip=flipper((.150,-.085,-.300),(.86,-.30,.46),(0,-.15,1),[(-.04,-.075),(.08,-.085),(.22,-.062),(.36,-.010),(.455,.070),(.400,.100),(.26,.098),(.11,.095),(-.04,.070)],.019),fk=.05,joints=(.16,.42,.66),
     meta=dict(beat=4.2,wave=.09,row=.55,open=.5),least=(.0065,.018),look=.5),2.4)
