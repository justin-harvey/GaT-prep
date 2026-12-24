import cv2,numpy as np,json
R=cv2.imread('road.png').astype(int); H,W=R.shape[:2]
dark=(255-R.min(2)); m=(dark>70).astype(np.uint8)
red=((R[...,2]-R[...,0]>45)&(m>0)); black=((R.max(2)<95)&(m>0))   # highways are red, rails are black
sk=cv2.ximgproc.thinning(m*255)>0
P=set(map(tuple,np.argwhere(sk))); N8=[(-1,0),(1,0),(0,-1),(0,1),(-1,-1),(-1,1),(1,-1),(1,1)]
def nb(p):
    a=[(p[0]+d[0],p[1]+d[1]) for d in N8]; a=[q for q in a if q in P]
    # do not step across a corner when a straight step exists
    return [q for q in a if not(q[0]!=p[0] and q[1]!=p[1] and ((q[0],p[1]) in P or (p[0],q[1]) in P))]
deg={p:len(nb(p)) for p in P}; nodes={p for p in P if deg[p]!=2}
used=set(); L=[]
for n in nodes:
    for q in nb(n):
        if (n,q) in used: continue
        path=[n,q]; 
        while path[-1] not in nodes:
            c=[z for z in nb(path[-1]) if z!=path[-2]]
            if not c: break
            path.append(c[0])
            if len(path)>6000: break
        used.add((path[0],path[1])); used.add((path[-1],path[-2])); L.append(path)
out=[]
for p in L:
    if len(p)<4: continue
    a=np.array(p)[:,::-1]; rr=np.mean([red[y,x] for x,y in a]); bb=np.mean([R[max(0,y-1):y+2,max(0,x-1):x+2].min() <70 for x,y in a])
    s=cv2.approxPolyDP(a.astype(np.float32).reshape(-1,1,2),1.15,False)[:,0]
    out.append([2 if rr>.5 else 0,s.round().astype(int).tolist(),float(bb)])
print(len(out),'roads',sum(len(o[1]) for o in out),'points'); 
import collections; print(collections.Counter(round(o[2],1) for o in out if o[0]==0 and len(o[1])>2))
json.dump(out,open('roads.json','w'))
