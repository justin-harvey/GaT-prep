"""The narwhal: a male 4.7 m long without his tusk, speckled gray, with a round head, no back fin and a twisted tusk that can be 2.5 m or more (NOAA Fisheries)."""
from swimmer import *
PROF=[(-1.0,-.012,.030,.034),(-.985,-.010,.062,.066),(-.94,-.006,.092,.098),(-.85,.0,.118,.126),(-.72,.002,.134,.146),(-.55,.0,.152,.166),(-.30,.0,.170,.184),(-.05,.002,.168,.180),(.18,.006,.142,.156),(.40,.012,.100,.114),(.60,.016,.060,.076),(.78,.018,.030,.046),(.90,.018,.018,.030),(.985,.018,.012,.014)]
def mark(p,E):                                                                    # dark speckles, crowded on the back and head, rare on the belly
    x,y,z=p; n=noise(p,70,1.)+.5*noise(p,118,2.); return np.maximum((n-np.interp(y,[-.16,-.05,.06,.14],[1.25,.62,.02,-.75])-.35*ss(-.7,-.95,z)*0+.8*ss(-.80,-.95,z)*ss(-.06,.03,y))*.011,line(y-np.interp(z,[-1,-.92,-.86],[-.052,-.046,-.026]),z+.865,.0036))
def paint(P,K,p,n,E): x,y,z=p; P.on('#aeb4c2',ss(-.02,.14,y)*.8); K.on('#474d60',ss(.02,.15,y)*.7); P.on('#6a7186',ss(.17,.26,abs(x))*.9); K.on('#474d60',ss(.17,.26,abs(x))); P.on('#7b8196',ss(.80,.95,z)*.8)
def tusk(names,N,F):
    h=names.index('head'); a,b=np.array([-.030,-.030,-.955]),np.array([-.052,.055,-2.05]); o=[]
    for seg,n in((14,96),(7,24)):
        V=[];Nn=[];C=[]; u=(b-a)/np.linalg.norm(b-a); s=np.cross(u,[0,1,0]); s/=np.linalg.norm(s); w=np.cross(s,u)
        for i in range(n+1):
            t=i/n; r=.0205*(1-t)**.72+.0012
            for j in range(seg): q=j/seg*2*np.pi; g=np.cos(2*(q+t*2*np.pi*11)); r1=r*(1+.13*g); d=s*np.cos(q)+w*np.sin(q); V.append(a+(b-a)*t+d*r1); Nn.append(d); c=hexc('#f5ecd4')*(.80+.20*(g>-.2)); C.append([*(c if t<.94 else hexc('#fffaf0')),.35])
        T=[]
        for i in range(n):
            for j in range(seg): A=i*seg+j; B=i*seg+(j+1)%seg; T+=[[A,B,A+seg],[B,B+seg,A+seg]]
        W=np.zeros((len(V),N),F32); W[:,h]=1; m=mesh(V,Nn,C,W,T); k=np.cross(m['v'][m['t'][:,1]]-m['v'][m['t'][:,0]],m['v'][m['t'][:,2]]-m['v'][m['t'][:,0]]); o.append(m if (k*m['n'][m['t'][:,0]]).sum()>0 else dict(m,t=m['t'][:,::-1]))
    return [tuple(o)]
if __name__=="__main__":
    swimmer('narwhal',dict(prof=PROF,eye=(.118,-.014,-.835,.0110),colors=('#e9ebf0','#5d6479'),lid='#8a90a2',paint=paint,mark=mark,extra=tusk,
     bumps=[(lambda p:ell(p,(0,.040,-.900),(.080,.082,.080)),.04)],fins=[(fin([(-.05,.10),(.08,.183),(.20,.182),(.36,.140),(.44,.08),(.1,.06)],.016),.04),(flukes([(0,.86),(.09,.885),(.19,.935),(.245,.985),(.235,1.035),(.150,1.075),(.060,1.070),(.012,1.035),(0,1.025)],.016),.025)],
     flip=flipper((.128,-.100,-.520),(.80,-.42,.36),(0,-.1,1),[(-.02,-.048),(.06,-.055),(.140,-.042),(.195,.0),(.190,.050),(.120,.068),(.050,.056),(-.02,.042)],.016),meta=dict(beat=3,wave=.075),tris=(9000,2200),least=(.0065,.075)),4.7)
