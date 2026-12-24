"""Takes the pictures of the 11 playable animals in orbit-lab/icons, from their own 3D models.
Each animal gets a card picture (<key>.webp, see-through background) and a small round-cornered face (<key>.png) for the browser tab and the buttons.
Needs Playwright with Chromium, and Pillow:  python3 tools/animals/portraits.py"""
import base64,io,pathlib
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
LAB=pathlib.Path(__file__).resolve().parents[2]/'orbit-lab'; OUT=LAB/'icons'; OUT.mkdir(exist_ok=True)
# where the camera stands. h: around him (0 looks him in the face, 90 is his side), e: how high, tight: how much of the picture he fills. face: the same for the small picture of his head
LOOK=dict(whale=dict(h=62,e=-6,tight=.96,roll=.12,pit=.16,face=(44,0,.86)),deep=dict(h=66,e=4,tight=.96,pit=-.10,face=(46,4,.84)),flamingo=dict(h=58,e=6,tight=.90,face=(62,4,.74)),fox=dict(h=42,e=9,tight=.90,face=(26,5,.80)),penguin=dict(h=34,e=6,tight=.92,face=(38,4,.74)),elephant=dict(h=38,e=4,tight=.92,face=(24,2,.80)),sloth=dict(h=52,e=-8,tight=.86,face=(34,-4,.74)),gator=dict(h=48,e=13,tight=.98,face=(38,14,.84)),eagle=dict(h=38,e=4,tight=.92,face=(42,2,.80)),tern=dict(h=34,e=-14,tight=.97,fly=1,face=(88,3,.62)),guanaco=dict(h=40,e=5,tight=.92,face=(36,2,.72)))
JS="""async([key,look,W0,H0,small])=>{const T=THREE,W=SEAWORLD,A=ANIMALS.list.find(a=>a.key===key),U=W.kit.mat({}).uniforms,D=Math.PI/180;await W.smooth.load(A.id);const m=W.smooth.make(A.id,true),a={m,d:{move:look.fly?'fly':m.m.swim?'swim':'walk',style:look.fly?'':'whale'},st:look.fly?'fly':'idle',ph:look.fly?.12:.6,k:{},i:3,big:1,x:0,y:0,h:0,t:1,v:0,wing:look.fly?.15:0};
 const s={mode:'bay',x:0,y:-9,h:0,lat:0,lon:0,t:12*3600,wind:{from:0,kn:5}};W.smooth.force=0;for(let i=0;i<50;i++)W.smooth.pose(a,.02,.13,s);if(m.shade)m.shade.visible=false;m.root.rotation.set((look.pit||0),0,(look.roll||0),'YXZ');m.root.position.set(0,0,0);
 const G=window.__pg||(window.__pg=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}));G.setPixelRatio(1);G.setSize(W0,H0,false);G.setClearColor(0,0);const sc=new T.Scene();sc.add(m.root);
 sc.updateMatrixWorld(true);const box=new T.Box3(),v=new T.Vector3(),pts=[],hd=[];const q=m.lods[0],P=q.geometry.attributes.position,SI=q.geometry.attributes.skinIndex,SW=q.geometry.attributes.skinWeight,B=m.m.bones,isHead=i=>{for(;i>=0;i=B[i][1]){if(/^trunk/.test(B[i][0]))return false;if(B[i][0]==='head')return true}return false},H1=B.map((_,i)=>isHead(i));for(let i=0;i<P.count;i+=5){v.fromBufferAttribute(P,i);if(q.applyBoneTransform)q.applyBoneTransform(i,v);else q.boneTransform(i,v);v.applyMatrix4(q.matrixWorld);pts.push(v.clone());box.expandByPoint(v);let w=0;for(let k=0;k<4;k++)if(H1[SI.getComponent(i,k)])w+=SW.getComponent(i,k);if(w>.6)hd.push(v.clone())}if(small){pts.length=0;pts.push(...hd);box.makeEmpty();pts.forEach(p=>box.expandByPoint(p))}
 const c=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()).length(),cam=new T.PerspectiveCamera(22,W0/H0,.01,900),[h,e]=small?look.face:[look.h,look.e],dir=new T.Vector3(-Math.sin(h*D)*Math.cos(e*D),Math.sin(e*D),-Math.cos(h*D)*Math.cos(e*D));
 U.amb.value.setRGB(1.06,1.05,1.06);U.fogD.value=1e6;U.sun.value.set(dir.x*.55+.18,.72,dir.z*.55-.10).normalize();
 let d=size*3;cam.up.set(0,1,0);const put=()=>{cam.position.copy(c).addScaledVector(dir,d);cam.lookAt(c);cam.updateMatrixWorld(true);cam.updateProjectionMatrix()};
 for(let k=0;k<14;k++){put();let x0=9,x1=-9,y0=9,y1=-9;for(const p of pts){v.copy(p).project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}const w=Math.max((x1-x0)/2,(y1-y0)/2)/(small?look.face[2]:look.tight);const R=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0),Y=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,1),t=d*Math.tan(11*D);c.addScaledVector(R,(x0+x1)/2*t*W0/H0).addScaledVector(Y,(y0+y1)/2*t);d*=1+(w-1)*.8}
 G.render(sc,cam);return[G.domElement.toDataURL('image/png'),A.c]}"""
def shot(pg,key,w,h,small):
    u,c=pg.evaluate(JS,[key,LOOK[key],w*3,h*3,small]); return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA').resize((w,h),Image.LANCZOS),c
def face(im,c):
    n=im.size[0]; big=Image.new('RGBA',(n,n)); a,b=[tuple(int(q[i:i+2],16) for i in(1,3,5)) for q in c]
    for y in range(n): big.paste(tuple(round(a[i]+(b[i]-a[i])*(y/n)*.75) for i in range(3))+(255,),(0,y,n,y+1))
    big.alpha_composite(im); m=Image.new('L',(n*4,n*4)); ImageDraw.Draw(m).rounded_rectangle((0,0,n*4-1,n*4-1),n*4*.22,fill=255); big.putalpha(m.resize((n,n),Image.LANCZOS)); return big
if __name__=='__main__':
    with sync_playwright() as p:
        import os; b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--allow-file-access-from-files','--enable-unsafe-swiftshader'],executable_path=os.environ.get('CHROME') or None); pg=b.new_page(); pg.goto((LAB/'ocean.html').as_uri()); pg.wait_for_function('window.__sea&&__sea.ready',timeout=120000)
        for k in LOOK:
            im,c=shot(pg,k,480,320,False); im.save(OUT/f'{k}.webp',quality=86,method=6); f,_=shot(pg,k,128,128,True); face(f,c).save(OUT/f'{k}.png'); print(k,(OUT/f'{k}.webp').stat().st_size//1024,'KB',(OUT/f'{k}.png').stat().st_size//1024,'KB')
        b.close()
