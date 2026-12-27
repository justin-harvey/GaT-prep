"""Makes orbit-lab/ages-pieces.js: three puzzle pieces (Africa, South America, North America) that really fit together, for the World Time Machine.
  python3 tools/ages/pieces.py <folder with the unzipped PaleoDEM .nc files>
The shapes come from today's map in the PALEOMAP PaleoDEMs (Scotese & Wright 2018, CC BY 4.0). Each piece ends at the edge of its shallow sea (900 m deep), because that's where they fit best
(Bullard, Everett & Smith, 1965). They are turned back around their real turning points: South America 57 degrees around 44N 30.6W (Bullard), North America 75.6 degrees around 67N 12W (Klitgord & Schouten, 1986)."""
import sys,glob,json,pathlib
import numpy as np,cv2,netCDF4 as nc
from scipy.ndimage import zoom
OUT=pathlib.Path(__file__).resolve().parents[2]/'orbit-lab/ages-pieces.js'; Z=np.array(nc.Dataset(glob.glob(f'{sys.argv[1]}/Map*_0Ma.nc')[0]).variables['z'][:],float)[::-1]
K=6; H=zoom(Z,K,order=3); h,w=H.shape; lon=lambda i:i/(w-1)*360-180; lat=lambda j:90-j/(h-1)*180
xyz=lambda lo,la:np.stack([np.cos(np.radians(la))*np.cos(np.radians(lo)),np.cos(np.radians(la))*np.sin(np.radians(lo)),np.sin(np.radians(la))],-1)
def spin(p,pole,deg):
    k=xyz(*pole);a=np.radians(deg);return p*np.cos(a)+np.cross(k,p)*np.sin(a)+np.outer(p@k,k)*(1-np.cos(a))
C=(-14,8);c0=xyz(*C);e=np.array([-np.sin(np.radians(C[0])),np.cos(np.radians(C[0])),0]);n=np.cross(c0,e)
def flat(p): k=np.sqrt(2/(1+p@c0))*100; return np.stack([p@e*k,-(p@n)*k],-1)
# each piece: a rough fence around it, and how it turns. [lon, lat]
FENCE=dict(africa=[[-30,38],[-5.6,35.95],[11.3,37.6],[11.5,34.5],[24,32.8],[32.4,31.6],[32.5,29.9],[36,24],[40,16],[43.2,12.6],[53,14],[56,0],[52,-28],[30,-42],[10,-40],[-30,0]],
 south=[[-77.3,8.6],[-77.9,7.2],[-90,6],[-90,-58],[-52,-58],[-28,-30],[-28,8],[-58,13],[-72,14]],north=[[-91.5,18.8],[-94.5,14],[-100,8],[-125,25],[-150,50],[-168,52],[-168.6,72],[-140,76],[-60,84],[-62,81],[-73,78.2],[-75,74],[-60,67],[-57,60],[-42,55],[-40,42],[-70,24],[-79.6,24.2],[-84,23.6],[-90,23.2],[-91.5,20.5]])
TURN=dict(africa=None,south=((-30.6,44.),57.),north=((-12.,66.95),75.55)); out={}
def ring(level,name,eps):
    m=(H>level).astype(np.uint8);f=np.zeros_like(m);q=np.array([[(a+180)/360*(w-1),(90-b)/180*(h-1)] for a,b in FENCE[name]],np.int32);cv2.fillPoly(f,[q],1);m&=f
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cs=sorted(cs,key=cv2.contourArea,reverse=True);o=[]
    for c in cs[:1 if level<-300 else 7]:
        if cv2.contourArea(c)<260: continue
        c=c[:,0].astype(float);s=9;c=np.stack([np.convolve(np.r_[c[-s:,i],c[:,i],c[:s,i]],np.hanning(7)[1:-1]/np.hanning(7).sum(),'same')[s:-s] for i in(0,1)],-1);p=xyz(lon(c[:,0]),lat(c[:,1]))
        if TURN[name]: p=spin(p,*TURN[name])
        a=cv2.approxPolyDP(flat(p).astype(np.float32)[:,None],eps,True)[:,0];o.append('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in a)+'Z')
    return ''.join(o)
def dot(name,q):
    p=xyz(np.array([q[0]]),np.array([q[1]]));p=spin(p,*TURN[name]) if TURN[name] else p;return [round(float(v),1) for v in flat(p)[0]]
for k in FENCE: out[k]=dict(edge=ring(-900,k,.35),land=ring(0,k,.28))
out['dots']=dict(maine=dot('north',(-69.3,44.6)),mesoS=[dot('south',q) for q in((-52,-26),(-56,-30))],mesoA=[dot('africa',q) for q in((18,-26),(22,-31))])
if __name__=='__main__':
    OUT.write_text('// Three puzzle pieces that really fit, for the World Time Machine. Made by tools/ages/pieces.py from today\'s map (Scotese & Wright 2018, CC BY 4.0).\nwindow.AGEPIECES='+json.dumps(out,separators=(',',':'))+';\n'); print(OUT.stat().st_size//1024,'KB',out['dots'])
