"""The bald eagle. See eagle.py."""
from eagle import *
if __name__=="__main__":
    make_eagle('baldeagle',.84,('#fbf9f4','#553c2a'),lambda P,K,p,q,E,n:(P.on('#ece7dc',ss(.80,.72,p[1])*.5),K.on('#6d503a',ss(.5,.95,np.sin(p[1]*85+4*np.sin(p[0]*40+p[2]*30)))*.55),K.on('#3f2b1e',ss(.4,.2,p[1])*.4)),
     lambda p,q,E:.748+.030*np.sin(np.arctan2(p[0],-p[2])*9)*.35-p[1]+.10*p[2]*0,'#f5bd33','#f5bd33',lambda P,s,c:(P.on('#6d503a',ss(.5,.95,np.sin(s*40+c*6)*np.sin(c*20+s*8))*ss(.6,.45,s)*.6),P.on('#33241b',ss(.6,.9,s)*.7)),
     lambda u,c,top:'#553c2a',lambda k,q,t,top:('#33241b' if k=='prim' else '#4a3424') if top else '#6b5546',lambda q,t,top:'#fbf9f4',bk=1.12,iris=('#e2b93c','#9a7420'))
