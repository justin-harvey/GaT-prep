"""Two fishing eagles from one shape. Bald eagle: about 80 cm long, wings 2 m, brown with a white head and tail (Cornell Lab). African fish eagle: about 70 cm, with a white head and chest, a chestnut belly and black wings (Kruger National Park)."""
from standing import *
def make_eagle(name,scale,colors,paint,mark,cere,tip,foldcol,cov,col,tailcol,bk=1.,iris=('#e9cf6a','#b8962e'),thigh='#5a3f2c',lid='#efe9dc'):
    def bc(P,x,y,z): P.on(cere,np.ones(len(x))); P.on(tip,ss(-.125*bk-.02,-.150*bk-.02,z+.5*np.clip(y+.02,-1,0)) if tip!=cere else 0*x); P.on('#fff0b0',ss(.02,.035,y)*.3); P.g[:]=.36
    def bf(X):
        x,y,z=X; q=-z/bk; c=np.interp(q,[.05,.12,.165,.195],[.0,.004,-.016,-.060]); up=np.interp(q,[.05,.09,.14,.18,.197],[.050,.049,.040,.027,.004]); lo=np.interp(q,[.05,.12,.165,.180,.197],[.046,.034,.028,.022,.006]); w=np.interp(q,[.05,.10,.15,.185,.197],[.043,.036,.024,.012,.004]); h=np.where(y>c,up,lo)
        d=(L(x/w,(y-c)/h)-1)*np.minimum(w,h)*.75; d=smax(d,-z-.200*bk,.005); d=smax(d,z+.055,.004); hook=chain((x*1.2,y,z),[((0,-.010,-.165*bk),.022),((0,-.040,-.188*bk),.0135),((0,-.066,-.186*bk),.0040)],.008); return groove(smin(d,hook,.008),np.maximum(abs(y+.016),-z-.150*bk),deep=.004,wide=.0012)
    make(name,scale,[((0,.660,-.030),.142),((0,.520,.015),.162),((0,.385,.085),.120),((0,.270,.150),.050)],(0,.868,-.062),.086,-2,
     [((0,.740,-.045),.11),((0,.815,-.052),.08)],[((0,.700,-.035),.125),((0,.785,-.050),.092),((0,.860,-.058),.080)],
     [((0,0,-.03),.02),((0,0,-.2),.01)],0,(.70,.20,-.44),iris,colors,paint,bc,((-.115,.715),(.215,.235),.250),foldcol,
     dict(arm=(.27,.33,.19),sweep=(-.01,-.04,.07),chord=(.34,.28,.13),prim=(8,.44,.066),sec=(13,.28,.060),cov=cov,col=col,slots=1.),
     dict(hip=(.072,.385,.020),heel=(.080,.150,.045),foot=(.080,.034,-.005),thigh=.080,shank=.0230,color='#f0b93a',feathers=thigh,toes='x3',long=(.080,.095,.080),back=.06,spread=26,claw='#1f1a1c'),
     dict(r=.62,mid=.50,walk=dict(stride=.24,lift=.06),eat=[-.4,-.4],call=[.10,.55],bob=.03,face=[0,.865,-.12],zoom=.58),tail=dict(base=(0,.285,.140),deg=62,n=9,long=.27,wide=.046,spread=22,col=tailcol),mark=mark,beakf=bf,level=52,lid=lid,rim='#2b2118',open_=(.34,.46),lens=.14,zoom=2.1,box=((-.28,.12,-.32),(.28,1.02,.34)),beakbox=((-.06,.74,-.31),(.06,.96,-.10)),beaktris=(1400,320),eyer=.185,yaw=-58,skull=(.90,.88,1.16))
