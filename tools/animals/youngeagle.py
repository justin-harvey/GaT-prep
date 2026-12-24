"""The young bald eagle from Be the Bald Eagle: brown all over, with a dark beak. The white head comes in at about five years old (Cornell Lab, National Geographic). He isn't one of the 50 animals in the journal. See eagle.py."""
from eagle import *
if __name__=="__main__":
    make_eagle('youngeagle',.82,('#5a4030','#4a3426'),lambda P,K,p,q,E,n:(P.on('#6d5240',ss(.5,.95,np.sin(p[1]*70+4*np.sin(p[0]*40+p[2]*30)))*.5),K.on('#6d503a',ss(.5,.95,np.sin(p[1]*85+4*np.sin(p[0]*40+p[2]*30)))*.6),K.on('#b9a58c',ss(.80,.98,np.sin(p[1]*43+5*np.sin(p[0]*33)))*ss(.05,-.05,p[2])*.55)),
     lambda p,q,E:.748-p[1],'#6b6250','#2a2522',lambda P,s,c:(P.on('#6d503a',ss(.5,.95,np.sin(s*40+c*6)*np.sin(c*20+s*8))*.6),P.on('#2e211a',ss(.6,.9,s)*.7),P.on('#cbb89c',ss(.84,.97,np.sin(s*23+c*9))*.4)),
     lambda u,c,top:'#5a4232' if top else '#8a7460',lambda k,q,t,top:('#33241b' if k=='prim' else '#4a3424') if top else ('#c9b9a2' if k!='prim' else '#5a4a3c'),lambda q,t,top:'#4a3426' if t>.75 else '#8f7c68',bk=1.10,iris=('#6a4a2c','#3a2616'))
