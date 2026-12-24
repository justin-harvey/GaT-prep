import cv2,numpy as np,json,math
from masks import mosaic
T=cv2.imread('topo.png'); A=cv2.imread('air.png'); R=cv2.imread('road.png')
H,W=T.shape[:2]
b,g,r=[T[...,i].astype(int) for i in range(3)]
# 1. take the words and thin brown lines off the map
text=((T.min(2)<176)&~((b-r>25))).astype(np.uint8); tan=((r-b>9)&(T.min(2)<243)).astype(np.uint8)
kill=cv2.dilate(text|tan,np.ones((3,3),np.uint8))
C=cv2.inpaint(T,kill*255,3,cv2.INPAINT_TELEA); cv2.imwrite('clean.png',C)
b,g,r=[C[...,i].astype(int) for i in range(3)]
water=((abs(b-255)<16)&(abs(g-231)<16)&(abs(r-203)<20)).astype(np.uint8)
blue=((b-r>45)&(b>170)).astype(np.uint8)          # water and the blue lines around it
sea=water|blue
# words and dashes on the water
n,l,s,_=cv2.connectedComponentsWithStats(1-sea,connectivity=4)
for i in range(1,n):
    if s[i,4]<1100: sea[l==i]=1
n,l,s,_=cv2.connectedComponentsWithStats(sea,connectivity=4)
big=np.zeros_like(sea)
for i in range(1,n):
    if s[i,4]>2500: big[l==i]=1
sea=big
sea=cv2.morphologyEx(sea,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
cv2.imwrite('sea.png',sea*255); print('sea',sea.mean())
# 2. how much each spot looks like a building, 0 to 1
f=np.clip(((b-r)-5)/11.,0,1)*np.clip((238-r)/12.,0,1)*(r>180)*(sea==0)*((b-r)<40)
f=f.astype(np.float32); np.save('bf.npy',f); np.save('kill.npy',kill); print('bld',(f>.5).mean())
