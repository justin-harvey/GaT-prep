import cv2,numpy as np,json
sea=(cv2.imread('sea.png',0)>0).astype(np.uint8)
d=cv2.imread('src/dem.jpg',0).astype(np.float32)*60/255     # metres, 3 map pixels a dot
d=cv2.GaussianBlur(d,(0,0),1.6)
# near grid: every 20 map pixels
G=20; w,h=3600//G+1,2970//G+1
gx,gy=np.meshgrid(np.arange(w)*G,np.arange(h)*G)
near=cv2.remap(d,(gx/3.).astype(np.float32),(gy/3.).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
D=cv2.imread('src/wide_dem.jpg',0).astype(np.float32)*60/255; D=cv2.GaussianBlur(D,(0,0),4)
F=80; X0,Y0,X1,Y1=-3080,-2440,6440,5400; w2,h2=(X1-X0)//F+1,(Y1-Y0)//F+1
gx,gy=np.meshgrid(np.arange(w2)*F+X0,np.arange(h2)*F+Y0)
far=cv2.remap(D,((gx+3113.5)/7.989).astype(np.float32),((gy+2456.2)/7.989).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
np.save('near.npy',near); np.save('far.npy',far); print(near.shape,near.max(),far.shape,far.max())
# what covers the ground, from the photo: trees, grass, sand
A=cv2.imread('air.png'); hsv=cv2.cvtColor(A,cv2.COLOR_BGR2HSV); b,g,r=[A[...,i].astype(int) for i in range(3)]
gr=(2*g-r-b); v=A.max(2)
tree=((gr>6)&(v<112)).astype(np.float32); lawn=((gr>12)&(v>=100)).astype(np.float32)
land=1-sea
t=cv2.GaussianBlur(tree,(0,0),2.2)*land; L=cv2.GaussianBlur(lawn,(0,0),3)*land
np.save('tree.npy',t); np.save('lawn.npy',L)
V=A.copy()//2; V[...,1]=np.clip(V[...,1]+(t>.55)*110,0,255); V[...,2]=np.clip(V[...,2]+(L>.5)*110,0,255)
cv2.imwrite('p6.png',cv2.resize(V,(1500,1238),interpolation=cv2.INTER_AREA))
print('tree',(t>.55).mean(),'lawn',(L>.5).mean())
