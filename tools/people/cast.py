"""Everybody in the Time Machine. python3 tools/people/cast.py [name ...]  makes orbit-lab/people/<name>.js

Wabanaki clothes long ago (before trade with Europe) follow a 2015 guide for teachers and the Hudson Museum (see README.md):
deer and moose hide, a long dress with leggings for women, a tunic, breechcloth and leggings for men, painted with ochre. No
glass beads, silver or wool yet. Feather headdresses were for chiefs. The headbands, hair and children's clothes are guesses.
"""
from person import *
SKIN=dict(warm=('#b3764e','#a04f3a','#9c4a3c'),deep=('#a4683f','#92442f','#8a3f33'),fair=('#e9b48f','#dc7f62','#c96a5c'),tan=('#dca57c','#cc6d50','#b95a4b'),dark=('#7d4f36','#6b3324','#6a2f2a'))
HAIR='#241a1c'
def face(b,crowd,lips,brow=None):
    """the lips and the eyebrows. Nobody can see them in a crowd"""
    if crowd: return []
    x,y,z=b.H.at; w=.13*b.hs; bx=((-w,y-w,z-w*1.5),(w,y+w,z+w*.4)); o=[dict(F=b.lips,paint=[cloth(c) for c in lips],tris=(260,10),many=1,bones=['head'],box=bx,res=.0024)]
    if brow: o.append(dict(F=lambda p:b.brows(p,.0040 if b.w else .0050),paint=[hair(q) for q in ([brow] if isinstance(brow,str) else brow)],tris=(200,14),many=1,bones=['head'],box=bx,res=.0028))
    return o
def hair(c,shine='#5a4038'): return tint(c,(shine,lambda p,n:ss(.2,.9,n[:,1])*.30,.25))
def cloth(c,*l,shade=.10): return tint(c,('#000000',lambda p,n:ss(.0,-1.,n[:,1])*shade),*l)
def hide(c,b,bands=(),dots=()):
    """soft hide with bands painted on. bands: (from, to, color) in height above the ground"""
    def f(p,n):
        x,y,z=b.T(p); P=Paint(len(x),c); P.on('#000000',ss(0,-1,n[:,1])*.10); P.on('#f3dcb4',(np.sin(x*31+y*17)*np.sin(z*27-y*23)*.5+.5)*.10); a=np.arctan2(x,z)
        for lo,hi,k in bands: P.on(k,ss(lo-.003,lo+.003,y)*ss(hi+.003,hi-.003,y))
        for y0,w,k,m in dots: P.on(k,ss(.10,-.10,abs(((a*m/np.pi)%1)-.5)*2-1+abs(y-y0)/w))         # a row of little diamonds
        P.g[:]=.03; return P
    return f
OCHRE,RED,CREAM,BROWN='#a83c26','#b5402c','#f0dfba','#4a2c1c'
def lower(b): return (-.62,-.01,-.75),(.62,1.0,.62)
def wabanaki_woman(name='wabanaki-woman',crowd=False,**k):
    q=dict(woman=True,armR=((.205,1.140,.020),(.150,1.055,-.190),(-.75,.10,-.55),(0,1,-.2)),armL=((-.225,1.125,.015),(-.185,1.010,-.185),(.75,.05,-.55),(0,1,-.2))); q.update(k); b=Body(**q); o=(.010,.030)
    dress=lambda p:smin(smax(b.shirt(p,.020,r=(.064,.066,.066),to=.46),-(b.T(p)[1]-.0),.01),b.skirt(p,.20,-.52,(.140,.112),(.232,.205),.045,7,fringe=.030),.05)
    belt=lambda p:(lambda x,y,z:smax((L(x/.146,z/.118)-1)*.118,abs(y-.150)-.020,.006))(*b.T(p))
    sash=lambda p:smin(belt(p),cap(b.T(p),(.045,.150,-.122),(.060,-.040,-.168),.010,.013),.01)
    hr=lambda p:np.minimum(smin(b.scalp(p,top=.070,low=-.055,back=-.10,part=.0005,wave=.0012),braid(b,p,1),.012),smin(b.scalp(p,top=.070,low=-.055,back=-.10,part=.0005,wave=.0012),braid(b,p,-1),.012))
    legg=lambda p:b.legs(p,(.080,.058,.060,.044)); moc=lambda p:b.shoe(p,.075,.043,.158)
    ties=lambda p:np.minimum(*[(lambda e:cap(p,e,(e[0],e[1]-.022,e[2]-.001),.0185))(tail(b,k)) for k in(1,-1)])
    P1,P2=(OCHRE,'#33404f',RED),(CREAM,OCHRE,'#3a2a22'); bd=lambda *a,**q:b.band(dress,*a,**q); top=dict(tris=(700,0),many=1,bones=['chest','hips','arm'],res=.0062)
    bands=[] if crowd else [dict(F=lambda p:np.minimum(bd(-.480,-.448)(p),bd(.402,.424)(p)),paint=[cloth(c) for c in P1],**{**top,'tris':(1500,60)}),dict(F=lambda p:np.minimum(bd(-.432,-.376,teeth=1,n=11)(p),bd(.364,.392,teeth=1,n=11)(p)),paint=[cloth(c) for c in P2],**{**top,'tris':(1500,40)})]
    parts=[dict(F=b.head,paint=[skinned(b,SKIN[s]) for s in('warm','deep','warm')],tris=(4200,230),fine=1,bones=['head','neck','chest'],box=((-.17,1.30,-.24),(.17,1.90,.22)),res=.0060),
     dict(F=hr,paint=[hair(HAIR),hair('#2a1f20'),hair('#8d8a8c','#d5d2d2')],tris=(2000,150),bones=['head','chest'],box=((-.22,1.05,-.32),(.22,1.95,.25)),res=.0062),
     dict(F=lambda p:b.hands(p,True),paint=[tint(SKIN[s][0],(SKIN[s][1],.12)) for s in('warm','deep','warm')],tris=(1300,90),many=1,bones=['fore','hand','arm'],res=.0064),
     dict(F=dress,paint=[hide(a,b) for a in('#c79a66','#b98452','#d3ab78')],tris=(3000,200),bones=['chest','hips','arm','thigh'],res=.0085),
     dict(F=sash,paint=[cloth(OCHRE),cloth('#3a4657'),cloth('#6e3a22')],tris=(500,40),bones=['hips'],res=.0065),
     dict(F=ties,paint=[cloth(RED),cloth(CREAM),cloth(OCHRE)],tris=(160,16),many=1,bones=['chest'],box=((-.2,1.0,-.35),(.2,1.45,.1)),res=.0045),
     dict(F=legg,paint=[cloth('#b07f4e',(OCHRE,lambda p,n:ss(.012,.006,abs(p[1]-.20)))),cloth('#a06d42'),cloth('#bb9060')],tris=(700,70),many=1,bones=['shin','thigh','foot'],box=lower(b),res=.0085),
     dict(F=moc,paint=[cloth('#8f5f38',(CREAM,lambda p,n:ss(.010,.005,abs(p[1]-.105)))),cloth('#7c5030'),cloth('#97683f')],tris=(700,60),many=1,bones=['foot','shin'],box=((-.62,-.01,-.75),(.62,.22,.62)),res=.0065)]+bands+face(b,crowd,('#9c4a3c','#8a3f33','#94504a'),'#241a1c')
    return person(name,b,parts,3,crowd=crowd)
def tail(b,k,y=.265): return tuple(b.T.out((k*.082,y,-.128)))
def braid(b,p,k):
    a=[b.H.out((k*.074*b.hs,-.030*b.hs,.040*b.hs)),b.H.out((k*.078*b.hs,-.095*b.hs,.010*b.hs)),b.T.out((k*.090,.455,-.070)),b.T.out((k*.088,.380,-.118)),tail(b,k),b.T.out((k*.078,.200,-.126))]; r=[.018,.021,.0205,.0195,.0165,.006]
    return chain(p,[(tuple(c),q) for c,q in zip(a,r)],.01)-.0036*np.sin(p[1]*150+k*p[0]*60)
def fisherman(name='fisherman',crowd=False,**k):
    """he sits on a crate and mends a net, like the man on an old postcard of the point"""
    q=dict(hip=.560,back=.02,lean=9,nod=10,wide=1.06,armR=((.265,.850,-.060),(.075,.790,-.285),(-.72,.10,-.55),(-.1,1,-.1)),armL=((-.265,.850,-.045),(-.085,.745,-.265),(.80,.0,-.50),(.1,1,-.1)),legR=((.150,.520,-.415),(.150,.095,-.390),(.16,0,-1)),legL=((-.150,.520,-.415),(-.170,.095,-.455),(-.20,0,-1))); q.update(k); b=Body(**q); h=lambda p:b.h(p)
    coat=lambda p:smax(smin(smin(b.shirt(p,.034,r=(.080,.070,.056)),(lambda t:smax(ell(t,(0,.02,-.01),(.196,.150,.165)),-.085-t[1],.02))(b.T(p)),.05),collar(p),.012),-np.maximum(abs(b.T(p)[0])-.0022,-.150-b.T(p)[2]*1.),.003)
    collar=lambda p:(lambda x,y,z:smax(smax((L(x/.092,(z-.012)/.086)-1)*.086,.445-y,.01),y-.535-.25*z,.01))(*b.T(p))
    cap0=lambda p:(lambda x,y,z:b.hs*smin(smax(ell((x,y-.25*(z+.0)*-.20,z),(0,.080,.018),(.112,.062,.124)),.050-y-.10*(z+.05)*-1,.012),ell((x,y+.25*(z+.10)*-1,z),(0,.066,-.112),(.066,.010,.045)),.008))(*h(p))
    beard=lambda p:(lambda x,y,z:b.hs*smax(smax(smin(ell((abs(x),y,z),(0,-.062,-.038),(.076,.066,.079)),ell((x,y,z),(0,-.105,-.066),(.046,.045,.036)),.02)-.0028*np.sin(x*150+y*40)*np.sin(y*120),y+.018-.55*abs(x),.006),-ell((x,y-7*x*x,z),(0,-.0585,-.110),(.024,.0085,.03)),.004))(*h(p))
    stache=lambda p:(lambda x,y,z:b.hs*chain((abs(x),y,z),[((.004,-.0410,-.1085),.0085),((.021,-.0455,-.1005),.0082),((.036,-.057,-.088),.0040)],.006))(*h(p))
    fuzz=lambda p:np.minimum(beard(p),stache(p)); back=lambda p:b.scalp(p,out=-.004,top=.05,low=-.028,back=-.075)
    boots=lambda p:b.shoe(p,.265,.054,.185,shaft=.068); buttons=lambda p:np.minimum.reduce([ell((abs(b.T(p)[0]-.004),b.T(p)[1],b.T(p)[2]),(.036,y,z),(.0115,.0115,.007)) for y,z in((.375,-.128),(.270,-.140),(.165,-.138))])
    parts=[dict(F=b.head,paint=[skinned(b,('#dda07a','#c9644a','#b0584a'))],tris=(4200,240),fine=1,bones=['head','neck','chest'],box=((-.17,.92,-.36),(.17,1.60,.22)),res=.0060),
     dict(F=fuzz,paint=[hair('#b9b3ab','#efebe4'),hair('#5f4636','#8f7258')],tris=(1300,70),many=1,bones=['head'],box=((-.16,.95,-.36),(.16,1.55,.16)),res=.0050),
     dict(F=back,paint=[hair('#a39d96','#e2ded8'),hair('#523b2d','#7f6350')],tris=(600,50),bones=['head'],box=((-.16,.95,-.30),(.16,1.60,.22)),res=.0065),
     dict(F=cap0,paint=[cloth('#39404e',('#7d8596',lambda p,n:.10*(np.sin(p[0]*190)*np.sin(p[2]*190)>.1))),cloth('#5a4a3c')],tris=(900,90),bones=['head'],box=((-.20,1.0,-.42),(.20,1.70,.24)),res=.0062),
     dict(F=lambda p:b.hands(p),paint=[tint('#d8976f',('#c0644a',.18))],tris=(1300,90),many=1,bones=['hand','fore'],res=.0064),
     dict(F=coat,paint=[cloth('#26324a',shade=.18),cloth('#3b4a41',shade=.18)],tris=(3000,200),bones=['chest','hips','arm','fore'],res=.0080),
     dict(F=buttons,paint=[tint('#c9a24a',('#fff0b0',.2,.7))],tris=(260,18),many=1,bones=['chest','hips'],res=.0045),
     dict(F=lambda p:b.pants(p,(.096,.078,.070),t=.016),paint=[cloth('#5d5142',shade=.14),cloth('#4c4f58')],tris=(1300,110),bones=['hips','thigh','shin'],res=.0085),
     dict(F=boots,paint=[tint('#2a2421',('#6b5d52',.12,.45))],tris=(1000,80),many=1,bones=['foot','shin'],box=((-.62,-.01,-.75),(.62,.42,.62)),res=.0075)]+face(b,crowd,('#b0584a',),('#aaa49c','#523b2d'))
    return person(name,b,parts,2,eye=('#4d6f8c','#27445c'),crowd=crowd,mid=.7)
def wabanaki_man(name='wabanaki-man',crowd=False,child=False,**k):
    """a hide tunic, a breechcloth and leggings. child: smaller, with a bigger head"""
    q=dict(wide=1.0,armR=((.225,1.135,.010),(.205,1.000,-.235),(-.15,.18,-1),(-1,.2,0)),armL=((-.235,1.140,.045),(-.250,.895,-.030),(0,-1,-.12),(.3,0,-1))) if not child else dict(hip=.86,hs=1.56,wide=.98,child=True,armR=((.225,1.090,.015),(.170,1.020,-.180),(-.6,.35,-.6),(0,1,-.2)),armL=((-.230,1.080,.045),(-.245,.860,-.030),(0,-1,-.12),(.3,0,-1)),legR=((.092,.470,-.02),(.098,.085,.02),(.18,0,-1)),legL=((-.092,.470,-.02),(-.098,.085,.02),(-.18,0,-1)))
    q.update(k); b=Body(**q); f=.72 if child else 1
    tunic=lambda p:smin(smax(b.shirt(p,.022,r=(.070,.066,.060),to=.92),-b.T(p)[1],.01),b.skirt(p,.20,-.200,(.150,.116),(.196,.158),.03,6,fringe=.022),.05)
    belt=lambda p:(lambda x,y,z:smax((L(x/.158,z/.124)-1)*.124,abs(y-.120)-.017,.006))(*b.T(p))
    def flap(p): x,y,z=b.T(p); w=.082+.02*(-y); q=lambda s:smax(smax(abs(z-s*(.134+.05*ss(-.1,-.45,y)))-.008,abs(x)-w,.006),abs(y+.27)-.165-.012*np.sin(x*120),.006); return np.minimum(q(-1),q(1))
    hr=lambda p:smin(b.scalp(p,top=.070,low=-.055,back=-.10,part=.0005,wave=.0014),b.fall(p,.36 if child else .30,.086 if child else .092),.02)
    head=lambda p:(lambda x,y,z:b.hs*smax((L(x/.0945,(z-.020)/.1125)-1)*.10,abs(y-.062-.16*(z-.02))-.0075,.003))(*b.h(p)); legg=lambda p:b.pants(p,(.084,.066,.054)); moc=lambda p:b.shoe(p,.075,.045,.165)
    bd=lambda *a,**q:b.band(tunic,*a,**q); PT=dict(many=1,bones=['chest','hips','arm','fore'],res=.0062); K=('warm','deep','warm')
    bands=[] if crowd else [dict(F=lambda p:np.minimum(bd(-.172,-.146)(p),bd(.402,.424)(p)),paint=[cloth(c) for c in(OCHRE,'#33404f',CREAM)],tris=(1300,50),**PT),dict(F=lambda p:np.minimum(bd(-.130,-.082,teeth=1,n=9)(p),bd(.360,.390,teeth=1,n=11)(p)),paint=[cloth(c) for c in(CREAM,OCHRE,OCHRE)],tris=(1300,40),**PT)]
    parts=[dict(F=b.head,paint=[skinned(b,SKIN[s]) for s in K],tris=(4200,230),fine=1,bones=['head','neck','chest'],box=((-.21,1.20,-.32),(.21,2.05,.30)),res=.0060),
     dict(F=hr,paint=[hair(HAIR),hair('#2a1f20'),hair('#7f7b7e','#cfcccc')],tris=(1900,140),bones=['head','chest'],box=((-.22,1.05,-.32),(.22,2.0,.32)),res=.0064),
     dict(F=head,paint=[cloth(OCHRE),cloth(CREAM),cloth('#33404f')],tris=(420,40),bones=['head'],box=((-.2,1.4,-.3),(.2,1.95,.3)),res=.0045),
     dict(F=b.hands,paint=[tint(SKIN[s][0],(SKIN[s][1],.12)) for s in K],tris=(1300,90),many=1,bones=['fore','hand'],res=.0064),
     dict(F=tunic,paint=[hide(a,b) for a in('#b98452','#cfa571','#a8754a')],tris=(3000,200),bones=['chest','hips','arm','fore'],res=.0085),
     dict(F=belt,paint=[cloth('#6e3a22'),cloth(OCHRE),cloth('#3a2a22')],tris=(420,36),bones=['hips'],res=.0065),
     dict(F=flap,paint=[cloth('#8f5f38'),cloth('#7d3a2a'),cloth('#33404f')],tris=(420,40),many=1,bones=['hips'],res=.0065),
     dict(F=legg,paint=[cloth('#b07f4e'),cloth('#97683f'),cloth('#bb9060')],tris=(1200,100),bones=['hips','thigh','shin'],res=.0085),
     dict(F=moc,paint=[cloth('#7c5030'),cloth('#8f5f38'),cloth('#6b4428')],tris=(700,60),many=1,bones=['foot','shin'],box=((-.62,-.01,-.75),(.62,.22,.62)),res=.0065)]+bands+face(b,crowd,('#9c4a3c','#8a3f33','#94504a'),'#241a1c')
    return person(name,b,parts,3,crowd=crowd,scale=.66 if child else 1.)
def clam_digger(name='clam-digger'):
    """she kneels in the wet sand and digs with a stick"""
    b=Body(hip=.400,back=.16,lean=34,nod=2,woman=True,armR=((.215,.560,-.130),(.085,.520,-.365),(-.5,-.25,-.8),(-.2,1,0)),armL=((-.225,.530,-.100),(-.020,.400,-.400),(.6,-.25,-.7),(.2,1,0)),legR=((.150,.075,-.190),(.120,.070,.250),(0,-.12,1)),legL=((-.150,.075,-.190),(-.120,.070,.250),(0,-.12,1)))
    up=lambda p:smax(b.shirt(p,.020,r=(.064,.066,.066),to=.46),-(b.T(p)[1]-.0),.01)
    def dress(p):
        d=smin(up(p),ell(b.T(p),(0,.02,.0),(.190,.170,.165)),.06)
        for h,(K,A,_) in zip(b.hp,b.leg): d=smin(d,cap(p,tuple(h),tuple(K+V3(0,.045,-.02)),.115,.105),.05)
        d=smin(d,ell(p,(0,.060,.03),(.265,.105,.300)),.06); d=smin(d,cap(p,(-.13,.085,-.13),(.13,.085,-.13),.115),.06); a=np.arctan2(p[0],p[2]-.03); return smax(d+.005*np.sin(a*17)*ss(.25,.05,p[1]),.012-p[1],.01)
    hr=lambda p:np.minimum(smin(b.scalp(p,top=.070,low=-.055,back=-.10,part=.0005,wave=.0012),braid(b,p,1),.012),smin(b.scalp(p,top=.070,low=-.055,back=-.10,part=.0005,wave=.0012),braid(b,p,-1),.012)); belt=lambda p:(lambda x,y,z:smax((L(x/.150,z/.122)-1)*.12,abs(y-.165)-.018,.006))(*b.T(p))
    bd=lambda *a,**q:b.band(up,*a,**q); top=dict(many=1,bones=['chest','arm'],res=.0062)
    parts=[dict(F=b.head,paint=[skinned(b,SKIN['warm'])],tris=(4000,230),fine=1,bones=['head','neck','chest'],box=((-.19,.68,-.66),(.19,1.35,.05)),res=.0060),dict(F=hr,paint=[hair(HAIR)],tris=(1800,150),bones=['head','chest'],box=((-.22,.40,-.66),(.22,1.40,.10)),res=.0062),
     dict(F=lambda p:b.hands(p,True),paint=[tint(SKIN['warm'][0],(SKIN['warm'][1],.12))],tris=(1300,90),many=1,bones=['fore','hand','arm'],res=.0064),dict(F=dress,paint=[hide('#c79a66',b)],tris=(3000,200),bones=['hips','chest','arm'],res=.0085),
     dict(F=belt,paint=[cloth(OCHRE)],tris=(420,36),bones=['hips'],res=.0065),dict(F=lambda p:np.minimum(bd(.402,.424)(p),bd(.364,.392,teeth=1,n=11)(p)),paint=[cloth(OCHRE)],tris=(1100,40),**top),
     dict(F=lambda p:b.shoe(p,.05,.043,.150,flat=False),paint=[cloth('#7c5030')],tris=(500,50),many=1,bones=['foot'],res=.0070),dict(F=lambda p:chain(p,[((.100,.640,-.350),.017),((-.030,.340,-.425),.019),((-.130,.030,-.500),.012)],.01),paint=[cloth('#8f6a48')],tris=(260,24),bones=['fore'],box=((-.3,0,-.7),(.3,.8,-.2)),res=.0065)]+face(b,False,('#9c4a3c',),'#241a1c')
    return person(name,b,parts,1,mid=.55,r=.8)
def hat_flat(b):
    return lambda p:(lambda x,y,z:b.hs*smin(smax(ell((x,y+.12*(z-.0),z),(0,.078,.012),(.108,.050,.122)),.046-y+.12*(z+.05),.012),ell((x,y+.30*(z+.10),z),(0,.058,-.112),(.064,.009,.042)),.008))(*b.h(p))
def hat_round(b,h=.115,r=.175,flat=False,curl=.16):
    """a hat with a brim. flat: a straw boater"""
    def f(p): x,y,z=b.h(p); z=z-.018; e=L(x/.92,z); c=smax((L(x/.098,z/.112)-1)*.10,abs(y-.055-h/2)-h/2,.022 if not flat else .008); c=c if flat else c+.010*np.exp(-(x/.022)**2)*ss(.05,.13,y); br=smax(abs(y-.058-(0 if flat else curl*np.clip(e-.10,0,1)*(abs(x)/.17)))-.0055,e-r,.005); return b.hs*smin(c,br,.010)
    return f
def ribbon_on(b,lo=.064,hi=.088): return lambda p:(lambda x,y,z:b.hs*smax((L(x/.1005,(z-.018)/.1145)-1)*.10,abs(y-(lo+hi)/2)-(hi-lo)/2,.002))(*b.h(p))
def townsman(name='townsman',crowd=False,kind='suit',**k):
    """1890s to 1920s. kind: suit, boy, soldier"""
    boy=kind=='boy'; sol=kind=='soldier'; q=dict(armR=((.240,1.140,.040),(.255,.895,-.020),(0,-1,-.12),(-.3,0,-1)),armL=((-.245,1.145,.030),(-.205,1.010,-.200),(.5,.0,-.8),(0,1,0)))
    if boy: q=dict(hip=.86,hs=1.54,wide=.98,child=True)
    if crowd: q=dict(hs=1.12)
    q.update(k); b=Body(**q); hem=-.170 if not sol else -.200
    coat=lambda p:smin(smax(b.shirt(p,.026,r=(.074,.064,.052),to=.96),-b.T(p)[1],.01),b.skirt(p,.20,hem,(.156,.122),(.200,.172),.010,4),.05); open_=lambda p:(lambda x,y,z:np.maximum(abs(x)-np.clip(.046+.0*y+.17*(y-.33),.0,.07),z+.03))(*b.T(p)); jacket=lambda p:smax(coat(p),-open_(p),.004) if not sol else coat(p)
    shirt=lambda p:smin(smax(b.torso(p)-.014,.20-b.T(p)[1],.01),(lambda x,y,z:smax((L(x/.066,(z-.010)/.064)-1)*.064,abs(y-.500-.10*z)-.018,.006))(*b.T(p)),.006); tie=lambda p:(lambda x,y,z:smax(smax(b.torso(p)-.022,abs(x)-.013-.05*np.clip(.46-y,0,.2),.003),abs(y-.36)-.115,.004))(*b.T(p))
    legs=(lambda p:b.pants(p,(.092,.078,.066),end=.62,t=.014,flare=.004)) if boy else (lambda p:b.pants(p,(.090,.072,.060),t=.014,flare=.004))
    COAT=['#4a5568','#6b4a35','#3c4a42'] if not boy else ['#8a4a3a','#4a5f78','#5f6b4a']; PANT=['#3d4658','#4f3c30','#4a4a4f']; HAT=['#4a4038','#3a3d47','#6b5a45']; HR=['#3a2a22','#7a4f30','#2a2324']; SK=['fair','tan','dark']
    if sol: COAT=['#2f4f8c','#a08f62','#6b7a4a']; PANT=['#dfe3e8','#a08f62','#6b7a4a']; HAT=['#232b3d','#8f7f55','#59683f']
    if crowd and kind=='suit': COAT=['#5a6478','#8a6a4c','#e6dcc2','#39465a']; PANT=['#3d4658','#5a4636','#e6dcc2','#2f3542']; HAT=['#e6cf94']*4; HR=HR+['#5a3a26']; SK=SK+['fair']
    kepi=lambda p:(lambda x,y,z:b.hs*smin(smax((L(x/(.100-.10*(y-.06)),(z-.012)/(.110-.12*(y-.06)))-1)*.10,abs(y-.092)-.042,.008),ell((x,y+.35*(z+.10),z),(0,.052,-.110),(.066,.008,.040)),.006))(*b.h(p))
    hat=hat_flat(b) if boy else kepi if sol else hat_round(b,.062,.165,True) if crowd else hat_round(b); C=lambda l:[cloth(c,shade=.14) for c in l]
    parts=[dict(F=b.head,paint=[skinned(b,SKIN[s]) for s in SK],tris=(4000,80 if crowd else 230),fine=1,bones=['head','neck','chest'],box=((-.21,1.20,-.32),(.21,2.05,.30)),res=.0060),
     dict(F=lambda p:b.scalp(p,out=-.003,top=.060,low=-.022,back=-.062),paint=[hair(c) for c in HR],tris=(800,40 if crowd else 60),bones=['head'],box=((-.2,1.3,-.3),(.2,2.0,.3)),res=.0065),
     dict(F=hat,paint=C(HAT),tris=(1300,60 if crowd else 110),bones=['head'],box=((-.32,1.4,-.40),(.32,2.05,.36)),res=.0060),dict(F=b.hands,paint=[tint(SKIN[s][0]) for s in SK],tris=(1300,24 if crowd else 90),many=1,bones=['fore','hand'],res=.0064),
     dict(F=jacket,paint=C(COAT),tris=(2600,110 if crowd else 190),bones=['chest','hips','arm','fore'],res=.0080),dict(F=legs,paint=C(PANT),tris=(1200,60 if crowd else 100),bones=['hips','thigh','shin'],res=.0085),dict(F=lambda p:b.shoe(p,.062 if not boy else .11,.044,.180),paint=[tint('#2c2422',('#6b5d52',.10,.6))],tris=(700,24 if crowd else 60),many=1,bones=['foot','shin'],box=((-.62,-.01,-.75),(.62,.3,.62)),res=.0065)]
    if not sol: parts+=[dict(F=shirt,paint=C(['#f4f1ea','#e9e2d0','#dfe6ee']),tris=(800,24 if crowd else 60),bones=['chest'],res=.0070)]+([] if crowd or boy else [dict(F=tie,paint=C(['#8a2f2f','#2f4f6b','#3f5f4a']),tris=(260,20),bones=['chest'],res=.0045)])
    elif crowd: parts+=[dict(F=lambda p:(lambda x,y,z:smax((L(x/.166,z/.130)-1)*.130,abs(y-.105)-.022,.006))(*b.T(p)),paint=C(['#f4f1ea','#6b5a3a','#59563a']),tris=(60,24),bones=['hips'],res=.0065)]
    if not boy and not sol and not crowd: parts.append(dict(F=ribbon_on(b),paint=C(['#23202a','#2a2420','#3a2f2a']),tris=(220,24),bones=['head'],box=((-.2,1.5,-.3),(.2,2.0,.3)),res=.0045))
    if boy: parts.append(dict(F=lambda p:np.minimum.reduce([smax(q,.52-.0-p[1],.004) if 0 else q for q in [smax(b.legs(p,(.060,.056,.052,.038)),p[1]-.60,.01)]]),paint=C(['#5a5560','#4a4038','#3d4658']),tris=(600,40),many=1,bones=['shin','thigh'],box=((-.62,-.01,-.75),(.62,.8,.62)),res=.0080))
    return person(name,b,parts+face(b,False,('#c06a5c','#a8564a','#6b3a32'),['#3a2a22','#6b4630','#2a2324']),len(COAT),eye=('#6b5a3a','#46391f'),scale=.68 if boy else 1.) if not crowd else (person(name,b,parts,len(COAT),crowd=True))
def townswoman(name='townswoman',crowd=False,**k):
    """up close: a 1920s coat, a cloche hat and a handbag. crowd: a long skirt and a straw hat from the 1890s"""
    q=dict(woman=True,armR=((.225,1.140,.040),(.240,.895,-.025),(0,-1,-.12),(-.3,0,-1)),armL=((-.230,1.125,.020),(-.150,1.045,-.185),(.75,.12,-.5),(0,1,0)))
    if crowd: q=dict(woman=True,hs=1.12)
    q.update(k); b=Body(**q)
    coat=(lambda p:smin(smax(b.shirt(p,.022,r=(.068,.058,.048),to=.97,puff=.012 if crowd else 0.),-b.T(p)[1],.01),b.skirt(p,.20,-.880,(.124,.104),(.270,.250),.05,8) if crowd else b.skirt(p,.22,-.470,(.150,.120),(.176,.158),.018,5),.04))
    top=lambda p:smax(b.shirt(p,.024,r=(.069,.059,.049),to=.97,puff=.012),.150-b.T(p)[1],.004)
    fur=lambda p:(lambda x,y,z:(np.sqrt((L(x/1.12,z-.004)-.086)**2+(y-.478-.36*z)**2)-.034)+.0022*np.sin(x*140+z*90)*np.sin(y*150-z*70))(*b.T(p))
    cloche=lambda p:(lambda x,y,z:b.hs*smin(smax(ell((x,y,z),(0,.030,.018),(.1025,.118,.1190)),.020+.42*(z+.03)*-1*0-.02*ss(0,.1,z)*0-y-.25*z,.006),smax(abs(L(x/.104,(z-.016)/.121)-1)*.10-.010-.05*np.clip(.05-y,0,.1),abs(y+.0-.020+.25*z)-.012,.006),.008))(*b.h(p))
    HR=['#4a2f22','#8a5a34','#241c1e']; SK=['fair','tan','dark']; COAT=['#9c3f4a','#3f6b7a','#5b4a7a']
    if crowd: COAT=['#5f7f9c','#a4553f','#f0ead8','#6b7f5a']; TOP=['#f4f1ea','#f0d9a0','#e9a3b0','#f4f1ea']; HR=HR+['#6b4326']; SK=SK+['fair']
    hairF=(lambda p:np.minimum(b.scalp(p,out=.004,top=.062,low=-.052,back=-.075),b.onhead(p,(0,-.045,.110),(0,-.050,.112),.036))) if crowd else (lambda p:b.scalp(p,out=.002,top=.050,low=-.072,back=-.080)); C=lambda l:[cloth(c,shade=.14) for c in l]
    parts=[dict(F=b.head,paint=[skinned(b,SKIN[s]) for s in SK],tris=(4000,80 if crowd else 230),fine=1,bones=['head','neck','chest'],box=((-.21,1.20,-.32),(.21,2.05,.30)),res=.0060),dict(F=hairF,paint=[hair(c) for c in HR],tris=(900,44 if crowd else 60),many=1,bones=['head'],box=((-.2,1.3,-.3),(.2,2.0,.3)),res=.0065),
     dict(F=hat_round(b,.060,.190,True) if crowd else cloche,paint=C(['#e9d7a0']*4 if crowd else ['#6e2a34','#274a58','#d9c9a8']),tris=(1200,60 if crowd else 100),bones=['head'],box=((-.32,1.4,-.40),(.32,2.05,.36)),res=.0060),dict(F=b.hands,paint=[tint(SKIN[s][0]) for s in SK],tris=(1300,24 if crowd else 90),many=1,bones=['fore','hand'],res=.0064),dict(F=coat,paint=C(COAT),tris=(2700,120 if crowd else 200),bones=['chest','hips','arm','fore'],res=.0080)]
    if crowd: parts.append(dict(F=top,paint=C(TOP),tris=(500,90),bones=['chest','arm','fore'],res=.0080))
    else: parts+=[dict(F=fur,paint=[tint(c,('#ffffff',lambda p,n:ss(.2,1,n[:,1])*.25)) for c in('#4a3428','#b9b0a8','#3a2c2a')],tris=(900,50),bones=['chest'],res=.0070),dict(F=ribbon_on(b,.030,.050) if 0 else (lambda p:(lambda x,y,z:b.hs*smax((L(x/.1050,(z-.018)/.1220)-1)*.10,abs(y+.25*z-.046)-.010,.002))(*b.h(p))),paint=C(['#f0d9a0','#f4f1ea','#a4322f']),tris=(240,24),bones=['head'],box=((-.2,1.4,-.3),(.2,2.0,.3)),res=.0045),
      dict(F=lambda p:b.legs(p,(.066,.050,.050,.031)),paint=C(['#e3b994','#d9ae8c','#7a5442']),tris=(700,60),many=1,bones=['shin','thigh','foot'],box=((-.62,-.01,-.75),(.62,.62,.62)),res=.0080),dict(F=lambda p:b.shoe(p,.030,.038,.165),paint=[tint('#2c2422',('#6b5d52',.10,.7))],tris=(600,50),many=1,bones=['foot','shin'],box=((-.62,-.01,-.75),(.62,.3,.62)),res=.0060),
      dict(F=lambda p:(lambda x,y,z:np.minimum(smax(smax(abs(x)-.022,abs(y)-.060,.012),abs(z)-.085,.012),np.sqrt((L(y-.060,z*1.25)-.075)**2+x*x)-.0055))(p[0]+.165,p[1]-.895,p[2]+.150),paint=[tint(c,('#ffffff',.06,.5)) for c in('#3a2420','#7a4a30','#23202a')],tris=(500,36),bones=['foreL'],res=.0050)]
    return person(name,b,parts,len(COAT),crowd=crowd,eye=('#5a7a5a','#2f4a35')) if crowd else person(name,b,parts+face(b,False,('#b83a48','#a8404a','#7a2a30'),['#4a2f22','#7a4f30','#241c1e']),len(COAT),eye=('#5a7a5a','#2f4a35'))
def today(name,woman=False,pack=False):
    """people at the beach and at the college now, only for crowds"""
    b=Body(woman=woman,hs=1.12); tee=lambda p:smin(smax(b.shirt(p,.018,r=(.066,.066,.06),to=.30),-b.T(p)[1],.01),b.skirt(p,.18,-.110,(.142,.112),(.166,.134),0),.05); K=['fair','dark','tan','deep']; HR=['#c99a52','#241c1e','#5a3a26','#2a1f20']; C=lambda l:[cloth(c,shade=.12) for c in l]
    hr=(lambda p:np.minimum(b.scalp(p,top=.066,low=-.05,back=-.08),b.onhead(p,(0,.030,.120),(0,-.090,.140),.030,.016))) if woman else (lambda p:b.scalp(p,top=.066,low=-.015,back=-.06))
    parts=[dict(F=b.head,paint=[skinned(b,SKIN[s]) for s in K],tris=(1,80),fine=1,bones=['head'],box=((-.21,1.20,-.32),(.21,2.05,.30)),res=.0060),dict(F=hr,paint=[hair(c) for c in HR],tris=(1,56),many=1,bones=['head'],box=((-.2,1.3,-.3),(.2,2.0,.3)),res=.0065),dict(F=lambda p:np.minimum(b.hands(p,True),np.minimum(b.sleeve(p,0,(.050,.040,.028)),b.sleeve(p,1,(.050,.040,.028)))),paint=[tint(SKIN[s][0]) for s in K],tris=(1,70),many=1,bones=['fore'],res=.0080),
     dict(F=tee,paint=C(['#e63946','#2F80ED','#ffd23f','#3f9f57']),tris=(1,100),bones=['chest'],res=.0085),dict(F=lambda p:b.pants(p,(.092,.080,.066),end=0 if pack else .94,t=.012),paint=C(['#3d5a80']*4 if pack else ['#2f3f5f','#e6dcc2','#5fc3e4','#33415e']),tris=(1,60),bones=['hips'],res=.0085),dict(F=lambda p:b.shoe(p,.05,.046,.170),paint=C(['#f4f1ea']),tris=(1,24),many=1,bones=['foot'],box=((-.62,-.01,-.75),(.62,.3,.62)),res=.0070)]
    if pack: parts.append(dict(F=lambda p:(lambda x,y,z:ell((x,y,z),(0,.300,.165),(.125,.190,.075)))(*b.T(p)),paint=C(['#22314f','#c8283a','#3f9f57','#8f5fb4']),tris=(1,40),bones=['chest'],res=.0085))
    else: parts.append(dict(F=lambda p:smax(b.legs(p,(.066,.052,.050,.034)),p[1]-.60,.01),paint=[tint(SKIN[s][0]) for s in K],tris=(1,40),many=1,bones=['shin'],box=((-.62,-.01,-.75),(.62,.8,.62)),res=.0080))
    return person(name,b,parts,4,crowd=True)
def kid(name='kid'):
    """a child of about seven today, 1.2 m tall, who waves. He or she stands next to the animals of long ago to show how big they were (World Time Machine)"""
    b=Body(hip=.86,hs=1.54,wide=.98,child=True,armR=((.330,1.215,-.030),(.375,1.450,-.070),(.05,1,-.10),(-1,.1,.1)),armL=((-.235,1.120,.030),(-.255,.900,-.030),(0,-1,-.12),(.3,0,-1))); K=['tan','fair','deep']; HR=['#3a261c','#8a5a34','#1f181a']; C=lambda l:[cloth(c,shade=.12) for c in l]
    tee=lambda p:smin(smax(b.shirt(p,.020,r=(.066,.066,.062),to=.34),-b.T(p)[1],.01),b.skirt(p,.18,-.110,(.160,.134),(.190,.162),0),.05)
    parts=[dict(F=b.head,paint=[skinned(b,SKIN[s]) for s in K],tris=(4000,230),fine=1,bones=['head','neck','chest'],box=((-.21,1.20,-.32),(.21,2.05,.30)),res=.0060),dict(F=lambda p:b.scalp(p,out=.006,top=.062,low=-.020,back=-.066),paint=[hair(c) for c in HR],tris=(1000,60),many=1,bones=['head'],box=((-.2,1.3,-.3),(.2,2.05,.3)),res=.0065),
     dict(F=lambda p:np.minimum(b.hands(p),np.minimum(b.sleeve(p,0,(.050,.042,.030)),b.sleeve(p,1,(.050,.042,.030)))),paint=[tint(SKIN[s][0]) for s in K],tris=(1900,160),many=1,bones=['arm','fore','hand'],res=.0064),dict(F=tee,paint=C(['#e63946','#2F80ED','#ffd23f']),tris=(1700,150),bones=['chest','hips','arm'],res=.0080),
     dict(F=lambda p:b.pants(p,(.096,.084,.070),end=.62,t=.014,flare=.004),paint=C(['#33415e','#c9a86a','#3f7f57']),tris=(1000,90),bones=['hips','thigh'],res=.0085),dict(F=lambda p:smax(b.legs(p,(.062,.054,.050,.036)),p[1]-.62,.01),paint=[tint(SKIN[s][0]) for s in K],tris=(700,50),many=1,bones=['shin','thigh'],box=((-.62,-.01,-.75),(.62,.8,.62)),res=.0080),
     dict(F=lambda p:b.shoe(p,.060,.048,.180),paint=[tint('#f4f1ea',('#ffffff',.06,.4))]*3,tris=(700,60),many=1,bones=['foot','shin'],box=((-.62,-.01,-.75),(.62,.3,.62)),res=.0065)]
    return person(name,b,parts+face(b,False,('#b8625a','#c0665c','#7a3a34'),['#3a261c','#6b4630','#1f181a']),3,eye=('#5a3a22','#3a2414'),scale=.70)
def villager(name,kind):
    """people of long ago, for the World Time Machine. kind: woman or man (the first farms and the first cities, in plain wraps of hide or linen), sailor (the Pacific, in a cloth beaten from bark). Their clothes, hair and colors are guesses"""
    w=kind=='woman'; s=kind=='sailor'
    b=Body(woman=True,armR=((.235,1.125,.020),(.150,1.020,-.215),(-.65,.05,-.6),(0,1,-.2)),armL=((-.240,1.130,.030),(-.170,1.010,-.205),(.65,.05,-.6),(0,1,-.2))) if w else Body(wide=1.03,armR=((.262,1.160,-.010),(.300,1.040,-.250),(-.05,.25,-1),(-1,.2,0)),armL=((-.250,1.135,.045),(-.262,.890,-.030),(0,-1,-.12),(.3,0,-1)))
    K=('tan','warm','deep') if not s else ('warm','deep','tan'); HR=('#2a1c1a','#231a1c','#3a2620'); C=lambda l:[cloth(c,shade=.16) for c in l]
    wrap=(lambda p:smin(smax(smax(b.torso(p)-.018,-(b.T(p)[1]-.0),.01),b.T(p)[1]-.385-.42*b.T(p)[0]*1.,.008),b.skirt(p,.20,-.66,(.142,.116),(.215,.190),.035,8),.05)) if w else (lambda p:b.skirt(p,.135,-.36 if not s else -.30,(.156,.122),(.196,.168),.045,9))
    belt=lambda p:(lambda x,y,z:smax((L(x/(.146 if w else .164),z/(.120 if w else .130))-1)*.12,abs(y-(.165 if w else .105))-.018,.006))(*b.T(p))
    hr=(lambda p:np.minimum(b.scalp(p,out=.004,top=.068,low=-.055,back=-.10),b.onhead(p,(0,.030,.120),(0,-.02,.135),.040,.034))) if w else (lambda p:b.scalp(p,out=.004,top=.064,low=-.030,back=-.075)) if not s else (lambda p:np.minimum(b.scalp(p,out=.004,top=.066,low=-.04,back=-.08),b.onhead(p,(0,.105,.045),(0,.115,.050),.036)))
    beard=lambda p:(lambda x,y,z:b.hs*smax(smax(smin(ell((abs(x),y,z),(0,-.060,-.036),(.075,.064,.078)),ell((x,y,z),(0,-.095,-.066),(.040,.034,.032)),.02)-.0020*np.sin(x*150+y*40)*np.sin(y*120),y+.020-.55*abs(x),.006),-ell((x,y-7*x*x,z),(0,-.0585,-.110),(.024,.0085,.03)),.004))(*b.h(p))
    skin=lambda p:smin(np.minimum(b.hands(p,True),np.minimum(b.sleeve(p,0,(.060,.047,.030)),b.sleeve(p,1,(.060,.047,.030)))),b.torso(p),.03); leg=lambda p:np.minimum(b.legs(p,(.078,.058,.060,.042)),b.shoe(p,.055,.040,.170,flat=True))
    band=lambda p:b.band(wrap,-.60 if w else -.31 if not s else -.25,-.56 if w else -.27 if not s else -.13,teeth=1 if s else 0,n=9 if s else 20)(p)
    parts=[dict(F=b.head,paint=[skinned(b,SKIN[k]) for k in K],tris=(4000,220),fine=1,bones=['head','neck','chest'],box=((-.21,1.20,-.32),(.21,2.05,.30)),res=.0060),dict(F=hr,paint=[hair(c) for c in HR],tris=(1300,80),many=1,bones=['head'],box=((-.2,1.3,-.3),(.2,2.05,.3)),res=.0064),
     dict(F=skin,paint=[tint(SKIN[k][0],(SKIN[k][1],.12),('#000000',lambda p,n:ss(0,-1,n[:,1])*.10)) for k in K],tris=(3000,220),many=1,bones=['arm','fore','hand','chest'],res=.0072),dict(F=wrap,paint=C(('#e8dcc0','#d9b98a','#c98a5a') if not s else ('#c98a4a','#e0c391','#a8603a')),tris=(2300,170),bones=['hips','thigh','chest'] if w else ['hips','thigh'],res=.0082),
     dict(F=belt,paint=C(('#a8452f','#5a4636','#3f5f6b') if not s else ('#5a2f22',)*3),tris=(420,36),bones=['hips'],res=.0065),dict(F=band,paint=C(('#a8452f','#8a4a2a','#e8dcc0') if not s else ('#4a2a20','#7a3a26','#f0dfba')),tris=(1100,40),many=1,bones=['hips'],res=.0062),dict(F=leg,paint=[tint(SKIN[k][0],(SKIN[k][1],.12)) for k in K],tris=(1500,110),many=1,bones=['shin','thigh','foot'],box=lower(b),res=.0080)]
    if kind=='man': parts.append(dict(F=beard,paint=[hair(c) for c in HR],tris=(900,50),many=1,bones=['head'],box=((-.16,1.35,-.30),(.16,1.75,.16)),res=.0052))
    return person(name,b,parts+face(b,False,('#a8554a','#9c4a3c','#8a3f33'),'#241a1c'),3)
def crowd(name='crowd'):
    """light copies for people far away: a few hundred triangles each, all in one file"""
    o={}; two=lambda a:base64.b64encode(np.asarray(a,'<i2').tobytes()).decode(); one=lambda a:base64.b64encode(np.asarray(a).astype(np.int8 if a.min()<0 else np.uint8).tobytes()).decode()
    for n,m in dict(lady=townswoman(crowd=True),gent=townsman(crowd=True),soldier=townsman(crowd=True,kind='soldier'),beach=today('beach'),beachlady=today('beachlady',True),student=today('student',True,True),wabanaki=wabanaki_woman(crowd=True),wabanakiman=wabanaki_man(crowd=True)).items():
        o[n]=dict(v=two(np.round(m['v']*8000)),n=one(np.round(m['n']*127)),t=two(m['t']),c=[one(np.round(np.clip(c[:,:3]**.96,0,1)*255)) for c in m['c']]); print(n,len(m['t']),'triangles')
    f=os.path.join(OUT,'crowd.js'); open(f,'w').write('// People far away. Made by tools/people/cast.py.\nwindow.CROWDS='+json.dumps(o,separators=(',',':'))+';\n'); print('crowd',os.path.getsize(f)//1024,'KB')
STAND=dict(hip=.92,back=0.,lean=7,nod=12,legR=((.130,.500,-.040),(.165,.085,.010),(.35,0,-1)),legL=((-.130,.500,-.020),(-.165,.085,.040),(-.35,0,-1)),armR=((.265,1.130,-.080),(.130,1.090,-.330),(-.35,.10,-1),(-.1,1,0)),armL=((-.265,1.130,-.060),(-.110,1.010,-.310),(.35,.10,-1),(.1,1,0)))
CAST={'wabanaki-woman':wabanaki_woman,'wabanaki-man':wabanaki_man,'wabanaki-child':lambda:wabanaki_man('wabanaki-child',child=True),'clam-digger':clam_digger,'fisherman':fisherman,'fisherman-hauling':lambda:fisherman('fisherman-hauling',**STAND),'townsman':townsman,'townswoman':townswoman,'townsboy':lambda:townsman('townsboy',kind='boy'),'kid':kid,'villager-woman':lambda:villager('villager-woman','woman'),'villager-man':lambda:villager('villager-man','man'),'sailor':lambda:villager('sailor','sailor'),'crowd':crowd}
if __name__=='__main__':
    for n in sys.argv[1:] or CAST: CAST[n]()
