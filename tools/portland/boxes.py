import cv2,numpy as np,math,json
f=np.load('bf.npy'); sea=(cv2.imread('sea.png',0)>0).astype(np.uint8); R=cv2.imread('road.png')
H,W=sea.shape
near=cv2.dilate(sea,np.ones((5,5),np.uint8)); f=f*(near==0)
# tidy: close little holes left by words
m=(f>.42).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
kill=np.load('kill.npy'); m5=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))); add=((m5>0)&(m==0)&(kill>0)&(cv2.blur((f>.42).astype(np.float32),(9,9))>.45)); m[add]=1; f=np.where(add,.9,f)
line=(255-R.min(2)>60).astype(np.uint8)
# direction of the closest street
red=(R[...,2].astype(int)-R[...,0]>40)&(line>0)
gray=(line>0)
gx=cv2.Sobel(cv2.GaussianBlur(line.astype(np.float32),(0,0),1.6),cv2.CV_32F,1,0); gy=cv2.Sobel(cv2.GaussianBlur(line.astype(np.float32),(0,0),1.6),cv2.CV_32F,0,1)
# structure tensor with a wide window, 4-fold angle
a4=np.arctan2(gy,gx)*4; mag=gx*gx+gy*gy
c4=cv2.GaussianBlur(mag*np.cos(a4),(0,0),22); s4=cv2.GaussianBlur(mag*np.sin(a4),(0,0),22); street=np.degrees(np.arctan2(s4,c4))/4  # -45..45
n,l,s,ce=cv2.connectedComponentsWithStats(m,connectivity=4)
out=[]; UP=3
def rects(mask,ang):
    # turn the shape so its walls are straight, then take out the biggest boxes one by one
    h,w=mask.shape; M=cv2.getRotationMatrix2D((w/2,h/2),ang,1); d=int(math.hypot(h,w))+4; M[0,2]+=d/2-w/2; M[1,2]+=d/2-h/2
    r=(cv2.warpAffine(mask*255,M,(d,d),flags=cv2.INTER_LINEAR)>127).astype(np.uint8); tot=r.sum(); inv=cv2.invertAffineTransform(M); res=[]; left=tot
    while left>max(tot*.13,60*UP*UP/9) and len(res)<9:
        # largest rectangle of ones
        hgt=np.zeros(d+1,int); best=(0,0,0,0,0)
        for y in range(d):
            hgt[:d]=np.where(r[y]>0,hgt[:d]+1,0); st=[]
            for x in range(d+1):
                q=x
                while st and st[-1][1]>=hgt[x]:
                    q,hh=st.pop(); ar=hh*(x-q)
                    if ar>best[0]: best=(ar,q,y-hh+1,x-q,hh)
                st.append((q,hgt[x]))
        ar,x,y,ww,hh=best
        if ar<max(20*UP*UP,tot*.05): break
        res.append((x+ww/2,y+hh/2,ww,hh)); r[y:y+hh,x:x+ww]=0; left=r.sum()
    return [(inv@np.array([x,y,1]),ww,hh) for x,y,ww,hh in res]
for i in range(1,n):
    x,y,w,h,a=s[i]
    if a<9 or x<2 or y<2 or x+w>W-2 or y+h>H-2: continue
    if a/(w*h)<.12: continue   # thin lines
    cx,cy=ce[i]; pad=3; x0,y0,x1,y1=x-pad,y-pad,x+w+pad,y+h+pad; x0=max(0,x0);y0=max(0,y0)
    sub=np.where((l[y0:y1,x0:x1]==i)|(l[y0:y1,x0:x1]==0),f[y0:y1,x0:x1],0).astype(np.float32); sub=np.maximum(sub*1.0,(l[y0:y1,x0:x1]==i)*.55)*(cv2.dilate((l[y0:y1,x0:x1]==i).astype(np.uint8),np.ones((3,3),np.uint8)))
    big=(cv2.resize(sub,None,fx=UP,fy=UP,interpolation=cv2.INTER_CUBIC)>.45).astype(np.uint8)
    q=np.argwhere(big)[:,::-1].astype(np.float32)
    if len(q)<20: continue
    (rx,ry),(rw,rh),ang=cv2.minAreaRect(q); st=street[min(H-1,int(cy)),min(W-1,int(cx))]
    d=((ang-st+45)%90)-45
    if a<70 or abs(d)<14: ang=st if (a<70 or abs(d)<7) else ang
    # box in that direction
    t=math.radians(ang); p=q@np.array([[math.cos(t),-math.sin(t)],[math.sin(t),math.cos(t)]]); lo,hi=p.min(0),p.max(0); ww,hh=hi-lo+1; fill=len(q)/(ww*hh)
    if a<70 or fill>.72:
        mid=(lo+hi)/2; k=math.sqrt(min(1,fill*1.12)) if a>=70 else math.sqrt(min(1,max(.6,fill*1.06)))
        cxx=mid[0]*math.cos(t)-mid[1]*math.sin(t); cyy=mid[0]*math.sin(t)+mid[1]*math.cos(t)
        out.append([x0+(cxx+.5)/UP,y0+(cyy+.5)/UP,ww/UP*k,hh/UP*k,ang,a,i])
    else:
        L=[(px,py,ww/UP,hh/UP) for (px,py),ww,hh in rects(big,ang)]; K=[q for q in L if min(q[2],q[3])>=4.5] or sorted(L,key=lambda q:-q[2]*q[3])[:1]
        for px,py,ww,hh in K: out.append([x0+px/UP,y0+py/UP,ww,hh,ang,a,i])
print(len(out),'boxes from',len(set(o[6] for o in out)),'buildings')
out=[[o[0],o[1],o[2]+1.1,o[3]+1.1]+o[4:] for o in out]
json.dump([[round(float(v),2) for v in o] for o in out],open('boxes.json','w'))
