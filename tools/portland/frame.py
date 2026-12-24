import math
R=6378137.0; r=2.388657133911758
def merc(lon,lat): return R*math.radians(lon),R*math.log(math.tan(math.pi/4+math.radians(lat)/2))
def geo(x,y): return math.degrees(x/R),math.degrees(2*math.atan(math.exp(y/R))-math.pi/2)
# snap to the zoom 16 pixel grid
O=math.pi*R
x0,y1=merc(-70.2843,43.6807); X0=round((x0+O)/r); Y0=round((O-y1)/r)
NX,NY=3,3
def box(i,j,w=1200,h=990,k=1):
    a=(X0+i*w*k)*r-O; b=O-(Y0+j*h*k)*r; return a,b-h*k*r,a+w*k*r,b
if __name__=='__main__':
    for j in range(NY):
        for i in range(NX):
            print(i,j,','.join('%.4f'%v for v in box(i,j)))
    print('all',','.join('%.4f'%v for v in box(0,0,k=3)))
    b=box(0,0,k=3); print(geo(b[0],b[1]),geo(b[2],b[3]))
