import cv2,numpy as np,json
# one big picture, 2 map pixels per dot, from the far map with the near map pasted in
OX,OY=-3113.5,-2456.2; S=7.989
T=cv2.imread('src/wide_topo.jpg'); D=cv2.imread('src/wide_dem.jpg',0)
b,g,r=[T[...,i].astype(int) for i in range(3)]
blue=((b-r>32)&(b>165)&(b-g>8)).astype(np.uint8)
blue=cv2.morphologyEx(blue,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
n,l,s,_=cv2.connectedComponentsWithStats(1-blue,connectivity=4)
for i in range(1,n):
    if s[i,4]<60: blue[l==i]=1
blue=cv2.morphologyEx(blue,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
low=(cv2.GaussianBlur(D,(0,0),1.2)<3).astype(np.uint8); low[:, :560]=0
blue|=cv2.morphologyEx(low,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
n,l,s,_=cv2.connectedComponentsWithStats(blue,connectivity=4)
k=max(range(1,n),key=lambda i:s[i,4]); wide=(l==k).astype(np.uint8)
# frame of the big picture, in map pixels
X0,Y0,X1,Y1=-3100,-2440,6460,5440; q=2
w,h=(X1-X0)//q,(Y1-Y0)//q
M=np.array([[q/S,0,(X0-OX)/S],[0,q/S,(Y0-OY)/S]],np.float32)
sea=(cv2.warpAffine((wide*255).astype(np.uint8),M,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderValue=0)>127).astype(np.uint8)
near=(cv2.imread('sea.png',0)>0).astype(np.uint8)
near=cv2.resize(near*255,(1800,1485),interpolation=cv2.INTER_AREA)
x,y=(0-X0)//q,(0-Y0)//q
pad=4; sea[y+pad:y+1485-pad,x+pad:x+1800-pad]=(near[pad:-pad,pad:-pad]>127)
# Tukey's Bridge and the far maps: the cove must meet the sea, small ponds go away
n,l,s,_=cv2.connectedComponentsWithStats(sea,connectivity=4)
for i in range(1,n):
    if s[i,4]<900: sea[l==i]=0
land=1-sea; n,l,s,_=cv2.connectedComponentsWithStats(land,connectivity=4)
for i in range(1,n):
    if s[i,4]<180: land[l==i]=0
land=cv2.copyMakeBorder(land,1,1,1,1,cv2.BORDER_REPLICATE)
cv2.imwrite('land.png',land*255)
cs,hi=cv2.findContours(cv2.copyMakeBorder(land,1,1,1,1,cv2.BORDER_CONSTANT,value=0),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
out=[];tot=0
for c,hh in zip(cs,hi[0]):
    p=c[:,0,:].astype(float)-2; P=np.stack([p[:,0]*q+X0+1,p[:,1]*q+Y0+1],1)
    if hh[3]>=0 and cv2.contourArea(c)<2500: continue
    # smooth, then drop points: fine near town, rough far away
    inn=(P[:,0]>-60)&(P[:,0]<3660)&(P[:,1]>-60)&(P[:,1]<3030)
    keep=[]; 
    a=cv2.approxPolyDP(P.astype(np.float32).reshape(-1,1,2),2.2,True)[:,0]
    i2=(a[:,0]>-60)&(a[:,0]<3660)&(a[:,1]>-60)&(a[:,1]<3030)
    # thin out the far parts
    res=[]; run=[]
    def flush():
        global run
        if len(run)>2: res.extend(cv2.approxPolyDP(np.array(run,np.float32).reshape(-1,1,2),14,False)[:,0].tolist())
        else: res.extend(run)
        run=[]
    for pt,near_ in zip(a.tolist(),i2):
        if near_: flush(); res.append(pt)
        else: run.append(pt)
    flush()
    if len(res)<3: continue
    out.append({'hole':bool(hh[3]>=0),'p':[[round(x),round(y)] for x,y in res]}); tot+=len(res)
print(len(out),'shapes',tot,'points',[ (len(o['p']),o['hole']) for o in out])
json.dump(out,open('coast.json','w'))
V=np.full(((Y1-Y0)//4,(X1-X0)//4,3),(255,220,180),np.uint8)
for o in out: cv2.fillPoly(V,[(np.array(o['p'])-[X0,Y0])//4],(200,235,235) if not o['hole'] else (255,220,180)); 
for o in out: cv2.polylines(V,[(np.array(o['p'])-[X0,Y0])//4],True,(60,60,60),1)
cv2.rectangle(V,((0-X0)//4,(0-Y0)//4),((3600-X0)//4,(2970-Y0)//4),(0,0,255),1)
cv2.imwrite('p5.png',cv2.resize(V[500:1700,1000:],None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
