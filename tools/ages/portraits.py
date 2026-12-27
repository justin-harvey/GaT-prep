"""Takes the pictures of the animals of the World Time Machine (orbit-lab/icons/ages) from their own 3D models, see-through all around.
Needs Playwright with Chromium, and Pillow:  python3 tools/ages/portraits.py"""
import base64,io,pathlib,sys
from PIL import Image
from playwright.sync_api import sync_playwright
LAB=pathlib.Path(__file__).resolve().parents[2]/'orbit-lab'; OUT=LAB/'icons/ages'; OUT.mkdir(parents=True,exist_ok=True)
# turn: around him (0 is his face, 90 his side). up: how high the camera is. bones: which part to show. act: what he's doing
LOOK=dict(brachiosaurus=(52,6,['head','neck4','neck3']),stegosaurus=(58,8,None),archaeopteryx=(50,6,None),trex=(44,4,['head','neck2','jaw']),triceratops=(34,6,['head','neck']),eohippus=(48,6,None),ambulocetus=(46,10,None),woollymammoth=(40,5,None),groundsloth=(46,6,None),plesiosaur=(62,16,None),giantpenguin=(44,4,['head','neck','chest']),sheep=(42,5,['head','neck2','neck']),muskox=(42,5,None),guanaco=(46,5,None),puffin=(46,5,None))
PAGE='<!DOCTYPE html><body>'+''.join(f'<script src="{(LAB/f).as_uri()}"></script>' for f in('three.min.js','ocean-sim.js','ocean-world.js','ocean-smooth.js'))
JS="""async([id,turn,up,part])=>{const W=SEAWORLD,T=THREE,D=Math.PI/180;if(!window.K0){await W.init(document.createElement('canvas'),()=>{});W.smooth.init(Object.assign({T},W.kit));window.K0=1}W.smooth.add({[id]:1});await W.smooth.load(id);const m=W.smooth.make(id,true),a={m,d:{move:id==='plesiosaur'?'swim':'walk',actT:3.6,act:'headup'},st:'idle',x:0,y:0,h:0,t:0,i:3,fear:0,k:{},ph:1.2,big:1};W.smooth.force=0;for(let i=0;i<40;i++)W.smooth.pose(a,.02,.13,{mode:'bay',x:0,y:-60});m.blink=3;
 const U=W.kit.mat({}).uniforms;U.amb.value.setRGB(1.06,1.05,1.06);U.fogD.value=1e6;const G=window.G0||(window.G0=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}));G.outputColorSpace=T.LinearSRGBColorSpace;const w=720,h=540;G.setPixelRatio(1);G.setSize(w,h,false);G.setClearColor(0,0);const sc=new T.Scene();sc.add(m.root);sc.updateMatrixWorld(true);
 const q=m.lods[0],P=q.geometry.attributes.position,SI=q.geometry.attributes.skinIndex,SW=q.geometry.attributes.skinWeight,B=m.m.bones,on=part&&new Set(part.map(n=>m.m.ix[n])),pts=[],v=new T.Vector3();if(on)B.forEach((b,i)=>{if(on.has(b[1])&&/lid|jaw|ear|trunk/.test(b[0]))on.add(i)});
 for(let i=0;i<P.count;i+=2){if(on&&!on.has(SI.getX(i)))continue;v.fromBufferAttribute(P,i);q.applyBoneTransform(i,v);v.applyMatrix4(q.matrixWorld);pts.push(v.clone())}
 const box=new T.Box3().setFromPoints(pts),c=box.getCenter(new T.Vector3()),S=box.getSize(new T.Vector3()).length(),cam=new T.PerspectiveCamera(20,w/h,.01,900),dir=new T.Vector3(Math.sin(turn*D)*Math.cos(up*D),Math.sin(up*D),-Math.cos(turn*D)*Math.cos(up*D));U.sun.value.set(dir.x*.55-.25,.72,dir.z*.6).normalize();let d=S*3;
 for(let k=0;k<16;k++){cam.position.copy(c).addScaledVector(dir,d);cam.lookAt(c);cam.updateMatrixWorld(true);cam.updateProjectionMatrix();let x0=9,x1=-9,y0=9,y1=-9;for(const p of pts){v.copy(p).project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}const s=Math.max((x1-x0)/2,(y1-y0)/2)/.94;d*=s;const R=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0),Up=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,1),t=Math.tan(10*D)*d;c.addScaledVector(R,(x0+x1)/2*t*w/h).addScaledVector(Up,(y0+y1)/2*t)}
 G.render(sc,cam);return G.domElement.toDataURL('image/png')}"""
if __name__=='__main__':
    tmp=OUT/'_page.html'; tmp.write_text(PAGE)
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--allow-file-access-from-files','--enable-unsafe-swiftshader']); pg=b.new_page(); pg.goto(tmp.as_uri())
        for k in sys.argv[1:] or LOOK:
            u=pg.evaluate(JS,[k,*LOOK[k]]); im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA').resize((240,180),Image.LANCZOS); im.save(OUT/f'{k}.webp',quality=88,method=6); print(k,(OUT/f'{k}.webp').stat().st_size//1024,'KB')
        b.close()
    tmp.unlink()
