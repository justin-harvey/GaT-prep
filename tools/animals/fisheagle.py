"""The African fish eagle. See eagle.py."""
from eagle import *
if __name__=="__main__":
    make_eagle('fisheagle',.70,('#fbf9f4','#8a3f22'),lambda P,K,p,q,E,n:(P.on('#f0c95a',ss(3.0,2.2,L(*E.local(p))/E.r)*ss(.25,-.2,q[2])*ss(-.7,-.4,q[1])*.9),P.on('#f0c95a',ss(-.70,-.95,q[2])*ss(.55,.2,q[1])*ss(-.75,-.5,q[1])),K.on('#6e2f1a',ss(.45,.25,p[1])*.6),K.on('#a4532e',ss(.4,.95,np.sin(p[1]*80+3*np.sin(p[0]*40)))*.4)),
     lambda p,q,E:np.maximum(.545+.02*np.sin(p[0]*46)-p[1]+.0*p[2],.720-p[1]-.9*(.075-p[2])),'#f0c95a','#2a272c',lambda P,s,c:(P.on('#231f24',ss(.24,.34,s-.12*c)),P.on('#a4532e',ss(.2,.05,s)*.5)),
     lambda u,c,top:'#8a3f22' if (c<.45 and u<.7) else '#231f24',lambda k,q,t,top:'#231f24' if top else '#3c353a',lambda q,t,top:'#fbf9f4',iris=('#6a4424','#352010'),thigh='#7c3820',lid='#e8c765')
