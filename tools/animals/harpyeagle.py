"""The harpy eagle from Be the Sloth. She isn't one of the 50 animals in the journal. About 1 m long, with a gray head, a black band across the chest, a white belly and huge yellow feet (Peregrine Fund). The game adds the feathers that stand up on her head. See eagle.py."""
from eagle import *
if __name__=="__main__":
    make_eagle('harpyeagle',1.0,('#a9abb2','#2c2d34'),lambda P,K,p,q,E,n:(P.on('#8b8d95',ss(.80,.74,p[1])*.6),K.on('#f1efea',ss(.035,-.030,p[2]-.10*(.7-p[1]))*ss(.685,.655,p[1]+.012*np.sin(p[0]*60))),K.on('#43454e',ss(.4,.95,np.sin(p[1]*70+3*np.sin(p[0]*40)))*ss(.0,.05,p[2])*.6)),
     lambda p,q,E:.765+.016*np.sin(p[0]*50)-p[1],'#4b4c54','#1f2026',lambda P,s,c:(P.on('#1c1d23',ss(.24,.34,s-.12*c)),P.on('#5a5c66',ss(.5,.95,np.sin(s*40+c*6)*np.sin(c*20+s*8))*.5)),
     lambda u,c,top:'#2c2d34' if top else '#e9e7e2',lambda k,q,t,top:('#1f2026' if int(t*7)%2 else '#4a4c55') if top else ('#d9d7d2' if int(t*7)%2 else '#5a5c64'),lambda q,t,top:'#1f2026' if int(t*5)%2 else '#8d8f98',bk=1.05,iris=('#8a8072','#4a4038'),thigh='#e4e1da',lid='#8b8d95')
