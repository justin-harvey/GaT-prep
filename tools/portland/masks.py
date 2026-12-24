import cv2,numpy as np
def mosaic(k,fill=255):
    M=np.full((2970,3600,3),fill,np.uint8)
    for j in range(3):
        for i in range(3):
            t=cv2.imread(f'src/{k}_{i}_{j}.jpg')
            if t is not None: M[j*990:j*990+990,i*1200:i*1200+1200]=t
    return M
if __name__=='__main__':
    T=mosaic('topo'); cv2.imwrite('topo.png',T)
    A=mosaic('air',0); A[0:990,2400:]=cv2.resize(A[990:1000,2500:2510],(1200,990)); cv2.imwrite('air.png',A)
    cv2.imwrite('road.png',mosaic('road',253))   # the north-east square is open water, so there is no picture of it
    # colours: water, buildings
    for p in [(2300,300),(1800,1700),(1700,1560),(3500,900)]: print(T[p[1],p[0]])
    B=T.astype(int); b,g,r=B[...,0],B[...,1],B[...,2]
    water=((abs(b-255)<12)&(abs(g-231)<12)&(abs(r-203)<14)).astype(np.uint8)*255
    bld=((b-r>8)&(b-r<34)&(abs(g-r)<8)&(b>215)&(r>195)&(r<226)).astype(np.uint8)*255
    cv2.imwrite('water0.png',water); cv2.imwrite('bld0.png',bld)
    print('water',water.mean()/255,'bld',bld.mean()/255)
