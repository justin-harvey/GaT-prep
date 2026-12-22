"""Turns the pix passes into 72 x 72 base sprites."""
import numpy as np,cv2
from toon import load,H
G=72
RAMP=dict( # lit, base, shade, deep  (4 tones each)
 waffle='FFDC7A F5B53F DE8C2B A85A1C',blue='7DB8FF 2F80ED 1D55BD 143A85',glove='FF8A80 E63946 B0233A 7A1530',red='FF8A80 E63946 B0233A 7A1530',cape='F2525C D42F40 A01F36 6E142B',
 syrup='C97B3A 8B4A16 67330E 45210A',butter='FFF6C2 FFE066 F2BC3A C98A1E',limb='FFC861 E89C34 C4741F 8F4E17',gold='FFF3A8 FFD93D E39A1A A86612',white='FFFFFF F1F4FA C2D0E6 8D9DBC',
 steel='F4F8FF C3CFE2 92A3C2 647597',steel2='C9D5E8 8D9DBC 647597 465473',glass='2B4257 1D2B3A 1D2B3A 142030',dark='5A6172 3A3F4C 272B36 191C24',rubber='565C6B 353945 23262F 16181E',
 glowy='FFF6C2 FFD93D F2A81C C27A12',green='B6FFD6 2BD07F 179A58 0E6A3C',redb='FFC0BC FF4B57 C62232 8A1524',cyan='5CE1E6 5CE1E6 5CE1E6 5CE1E6')
FALL=dict(eyewhite='blue',black='blue',iris='blue',glint='blue',mouth='waffle',tongue='waffle',lip='waffle',cheek='waffle')
INK=(0x17,0x11,0x11)[::-1]; INK=np.array([0x17,0x11,0x11],np.float32)
def base(c):
    import OpenEXR,json
    e=OpenEXR.File(f'{c}_pix.exr'); D={k.replace('ViewLayer.',''):v.pixels for p in e.parts for k,v in p.channels.items()}; M=json.load(open(f'{c}_mid.json')); inv={v:k for k,v in M.items()}
    s=20; cell=lambda a:a.reshape(G,s,G,s).transpose(0,2,1,3).reshape(G,G,-1)
    al=cell((D['Combined'][...,3]>.5).astype(float)).mean(2); mid=cell(np.rint(D['Material Index.X']).astype(int)); oid=cell(np.rint(D['Object Index.X']).astype(int)); z=cell(np.minimum(D['Depth.Z'],50)); l=cell(np.clip(D['Diffuse Direct'][...,:3].mean(2),0,1.5)); dc=cell(D['Diffuse Color'][...,1])
    mm=np.full((G,G),'',object); L=np.zeros((G,G)); Z=np.full((G,G),50.); O=np.zeros((G,G),int); DC=np.zeros((G,G))
    for y in range(G):
        for x in range(G):
            if al[y,x]<.5: continue
            v=mid[y,x]; v=v[v>0]; k=np.bincount(v).argmax(); sel=mid[y,x]==k; mm[y,x]=inv[k]; L[y,x]=l[y,x][sel].mean(); Z[y,x]=np.median(z[y,x][sel]); O[y,x]=np.bincount(oid[y,x][sel]).argmax(); DC[y,x]=dc[y,x][sel].mean()
    return mm,L,Z,O,DC
def shade(mm,L,Z,O,DC,c):
    im=np.zeros((G,G,4),np.float32)
    for y in range(G):
        for x in range(G):
            k=mm[y,x]
            if not k: continue
            k=FALL.get(k,k); r=RAMP[k].split(); l=L[y,x]+(.22 if k=='cape' else 0)
            t=0 if l>.86 else 1 if l>.46 else 2 if l>.16 else 3
            if k=='blue' and mm[y,x]!='blue': t=1
            im[y,x,:3]=H(r[t]); im[y,x,3]=255
    # inner lines: where the depth jumps, the farther pixel turns deep
    S=mm!=''
    I=im.copy()
    for y in range(G):
        for x in range(G):
            if not S[y,x]: continue
            for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
                q,p=y+dy,x+dx
                if 0<=q<G and 0<=p<G and S[q,p] and Z[y,x]-Z[q,p]>.13 and mm[y,x]!=mm[q,p]:
                    I[y,x,:3]=INK if Z[y,x]-Z[q,p]>.3 else H(RAMP[FALL.get(mm[y,x],mm[y,x])].split()[3])
    out=I.copy()
    for y in range(G):
        for x in range(G):
            if S[y,x]: continue
            if any(0<=y+a<G and 0<=x+b<G and S[y+a,x+b] for a,b in((0,1),(0,-1),(1,0),(-1,0))): out[y,x,:3]=INK; out[y,x,3]=255
    return out
def stamp(im,x0,y0,rows,pal):
    for j,r in enumerate(rows):
        for i,ch in enumerate(r):
            if ch in pal: im[y0+j,x0+i,:3]=INK if pal[ch]=='ink' else H(pal[ch]); im[y0+j,x0+i,3]=255
