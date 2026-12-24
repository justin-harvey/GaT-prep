"""The fluffy gray eaglets from Be the Bald Eagle, a few weeks old. They aren't among the 50 animals in the journal. The game makes their heads bigger and their wings smaller. See eagle.py."""
from eagle import *
if __name__=="__main__":
    make_eagle('eaglet',.42,('#c9c4bc','#a49d94'),lambda P,K,p,q,E,n:(P.on('#e2ded6',ss(.4,.95,np.sin(p[1]*60+4*np.sin(p[0]*40+p[2]*30)))*.6),K.on('#bdb6ac',ss(.3,.95,np.sin(p[1]*66+4*np.sin(p[0]*50+p[2]*40)))*.7)),
     lambda p,q,E:.70-p[1],'#5a5550','#2a2826',lambda P,s,c:(P.on('#b5ada2',ss(.3,.95,np.sin(s*30+c*6)*np.sin(c*20+s*8))*.6),P.on('#5a4a3e',ss(.72,.95,s)*.6)),
     lambda u,c,top:'#a49d94',lambda k,q,t,top:'#8d857b',lambda q,t,top:'#a49d94',bk=.95,iris=('#4a3a2c','#2a1c12'),thigh='#b5ada2')
