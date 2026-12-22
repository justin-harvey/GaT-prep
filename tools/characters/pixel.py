"""Hand-pixelled faces and hands on the base sprites, plus the 8 idle frames."""
from pixel_base import *
def rowfix(r,n): assert len(r)==n,(r,len(r)); return r
def put(im,x,y,h): im[y,x,:3]=INK if h=='K' else H(h); im[y,x,3]=255
def waf():
    im=shade(*base('waffle'),'waffle')
    P=dict(S='8B4A16',D='5A2A0A',H='C97B3A',w='F5B53F',d='DE8C2B',K='ink')
    R=["SHHSSSSSSHHHHSSSSSSSSSSSSSDD","SSHSSSSSSSSSSSSSSSSSSSSSSSDD","SSSSSDDSSSSSSSSDDSSSSSSSSSDD","SSSSDwwDSSSSSDwwwDSSSDDSSSSD","SSHSDwddDSHSSDwddwDSDwdDSHSD","SSHSDwddwDSSDwwddwwDwwdDSHSD","SSSSDwwwwwDDwwwwwwwwwwwDSSSD","SSSS....................SSSD","DSSD....................DSSD",".DD......................DD."]
    B=dict(l='7DB8FF',b='2F80ED',s='1D55BD',n='143A85')
    for y in range(27,36):
        for x in range(22,50): put(im,x,y,B['l'] if y==27 else B['n'] if y==35 else B['s'] if x>=48 or y==34 else B['b'])
    for x in range(34,38): put(im,x,35,'F5B53F')
    for x in(33,38): put(im,x,35,B['n'])
    for x in range(34,38): put(im,x,34,B['n'])
    stamp(im,22,20,[rowfix(r,28) for r in R],P)
    # face
    for y in range(36,46):
        for x in range(28,45): put(im,x,y,'F5B53F')
    for x in range(24,48): put(im,x,36,'DE8C2B')
    E=dict(w='FFFFFF',s='C2D0E6',K='ink',I='8B4A16',G='FFFFFF')
    eye=[".wwww.","wwwwww","wwGKKw","wwKKKw","wwIKKs",".sIIs."]
    stamp(im,28,29,eye,E); stamp(im,38,29,eye,E)
    for x,y in((28,28),(28,27),(29,27),(29,26),(30,26),(31,26),(32,26),(30,25),(31,25),(32,25),(33,26)): 
        put(im,x,y,'K'); put(im,71-x,y,'K')
    stamp(im,30,38,["KKKKKKKKKKKK","KwwwwwwwwwwK",".KwwwwwwwwK.",".KMMMMMMMMK.","..KMTTTTMK..","...KKKKKK..."],dict(K='ink',w='FFFFFF',M='7A1026',T='FF7A7A'))
    for x in(26,27,28,43,44,45):
        for y in(38,39): put(im,x,y,'FF8F5C')
    # fists
    gl=dict(l='FF8A80',R='E63946',d='8E1B30',s='B0233A')
    stamp(im,11,18,["lldlldlR","RRdRRdRR","RRdRRdRs","RsdRsdss","RdsRRRRl","ssRRRllR"],gl)
    stamp(im,47,43,["..RRl...",".RRRdRR.","lRRdRRs.","RRdRRdRs","RdRRdRRs",".RRdRRs.","..RRRss.","...ss..."],gl)
    return im
def giz():
    im=shade(*base('gizmo'),'gizmo'); g='1D2B3A'
    for y in range(20,31):
        for x in range(27,45): put(im,x,y,g)
    for x in range(27,45): put(im,x,20,'2B4257')
    eye=[".CC.","WWCC","WCCC","CCCC","CCCc",".cc."]; E=dict(C='5CE1E6',W='FFFFFF',c='2FB4C8')
    stamp(im,29,21,eye,E); stamp(im,39,21,eye,E); stamp(im,33,27,["C....C",".CCCC."],E)
    for y in range(42,49):
        for x in range(28,44): put(im,x,y,'F4F8FF' if y==42 else '92A3C2' if y==48 else 'C3CFE2')
    stamp(im,29,43,[".KK...KK...KK.","KlLKsKhGKsKpRK".replace('s','.'),"KLLK.KGGK.KRRK","KyyK.KggK.KrrK",".KK...KK...KK."],dict(K='ink',l='FFF6C2',L='FFD93D',y='E39A1A',h='B6FFD6',G='2BD07F',g='179A58',p='FFC0BC',R='FF4B57',r='C62232'))
    for y in(50,51):
        for x in range(31,41): put(im,x,y,'2F80ED')
    for x in(32,34,37,39):
        for y in(50,51): put(im,x,y,'143A85')
    for y in range(9,14):
        for x in(35,36): put(im,x,y,'C3CFE2' if y%2 else '647597')
    for y in(59,61,63):
        for x0 in(27,41):
            for x in range(x0,x0+4): put(im,x,y,'565C6B')
    for x,y in((26,17),(45,17),(26,33),(45,33)): put(im,x,y,'647597')
    return im
def drop(im,cut):   # upper body dips one pixel
    o=im.copy(); o[1:cut+1]=im[:cut]; o[0]=0; return o
def frames(im,c):
    F=[]
    for f in range(8):
        a=im.copy(); blink=f==5
        if c=='waffle':
            if blink:
                for x0 in(28,38):
                    for y in range(29,35):
                        for x in range(x0,x0+6):
                            if y>29 or a[y,x,:3].min()>150: put(a,x,y,'2F80ED' if y!=32 else 'K')
            if f in(2,3,6,7): 
                a=drop(a,55)
            if f in(1,2,5,6):  # cape tail flicks
                t=a[40:64,55:].copy(); a[40:64,55:]=0; a[39:63,55:]=np.where(t[...,3:]>0,t,a[39:63,55:])
        else:
            if blink:
                for x0 in(29,39):
                    for y in range(21,27):
                        for x in range(x0,x0+4): put(a,x,y,'1D2B3A' if y!=24 else '5CE1E6')
            if f in(0,1,4,5):
                for y in range(72):
                    for x in range(30,42):
                        if a[y,x,3]==0 and 3.2<np.hypot(x-35.5,y-6)<5.3 and y<11 and (x+y)%2==0: a[y,x]=[0x5C,0xEC,0xFF,255]
            if f in(2,3,6,7): a=drop(a,53)
        F.append(a.astype(np.uint8))
    return F
if __name__=='__main__':
    o=[]
    for c,fn in(('waffle',waf),('gizmo',giz)):
        F=frames(fn(),c); cv2.imwrite(f'{c}_px1.png',F[0]); 
        cv2.imwrite(f'{c}_strip.png',cv2.resize(np.hstack(F),None,fx=6,fy=6,interpolation=0)); cv2.imwrite(f'{c}_px8.png',cv2.resize(F[0],None,fx=8,fy=8,interpolation=0))
        for i in(0,5,2):
            a=F[i].astype(np.float32); al=a[...,3:]/255; o.append(cv2.resize((a[...,:3]*al+H('2F80ED')*(1-al)).astype(np.uint8),None,fx=9,fy=9,interpolation=0))
    cv2.imwrite('px.png',np.vstack([np.hstack([o[0],o[3]]),np.hstack([cv2.resize(np.hstack([o[1],o[2]]),None,fx=.5,fy=.5),cv2.resize(np.hstack([o[4],o[5]]),None,fx=.5,fy=.5)])]))
