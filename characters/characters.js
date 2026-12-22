/* Captain Waffle & Gizmo, live in 3D, for any Brain Blasters game.
 *
 *   <script src="../characters/characters.js"></script>
 *   BrainCharacters.show(element)          both heroes in a page element: drag to spin, tap to say hi
 *   BrainCharacters.load('gizmo')          one hero to add to your own three.js scene
 *
 * Classic script on purpose: it also works offline, from a folder (file://), and loads nothing from the internet.
 * See README.md in this folder.
 */
(function(){
'use strict';
const HERE=new URL('.',document.currentScript.src).href;
const CAST={
  waffle:{file:'captain-waffle',name:'Captain Waffle',yaw:.16},
  gizmo:{file:'gizmo',name:'Gizmo',yaw:-.22}
};
const scripts={};
const script=src=>scripts[src]||(scripts[src]=new Promise((ok,no)=>{
  const s=document.createElement('script');s.src=src;s.onload=ok;
  s.onerror=()=>{delete scripts[src];s.remove();no(new Error('Could not load '+src));};
  document.head.appendChild(s);
}));
// three.js is shared with Orbit Lab. A page that already has a global THREE keeps its own.
let three=null;
const engine=()=>three||(three=(async()=>{
  if(!window.THREE) await script(new URL('../orbit-lab/three.min.js',HERE).href);
  await script(HERE+'vendor/three-addons.js');
  return window.THREE;
})().catch(e=>{three=null;throw e;}));

/* One hero: {id, name, object, animations, play(name, {once}), update(seconds)}.
   About 4.2 units tall, standing on y = -2, facing +z. Each call returns a separate copy. */
const bytes={};
async function load(id){
  const c=CAST[id];if(!c) throw new Error('No character called '+id);
  const THREE=await engine();
  if(!bytes[id]){
    await script(HERE+'models/'+c.file+'.js');
    bytes[id]=Uint8Array.from(atob(window.BRAIN_MODELS[c.file]),x=>x.charCodeAt(0)).buffer;
    delete window.BRAIN_MODELS[c.file];
  }
  const g=await new window.BRAIN_THREE_ADDONS.GLTFLoader().parseAsync(bytes[id].slice(0),'');
  g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.material.envMapIntensity=/steel|gold/.test(o.material.name)?.95:.5;}});
  const object=new THREE.Group();object.name=c.name;object.add(g.scene);
  const mixer=new THREE.AnimationMixer(g.scene),acts={};
  g.animations.forEach(a=>acts[a.name]=mixer.clipAction(a));
  let now=null;
  function play(name,opt){
    const a=acts[name];if(!a) return;
    const once=!!(opt&&opt.once);
    a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once;a.setEffectiveWeight(1);
    if(now&&now!==a){now.fadeOut(.2);a.fadeIn(.2);}
    a.play();now=a;
  }
  mixer.addEventListener('finished',e=>{if(e.action===now) play('Idle');});
  return {id,name:c.name,yaw:c.yaw,object,animations:Object.keys(acts),play,update:s=>mixer.update(s)};
}

/* A ready-made stage. There is one per page; calling show() again moves it, so WebGL contexts never pile up. */
let stage=null;
function makeStage(THREE,heroes){
  const canvas=document.createElement('canvas');
  canvas.tabIndex=0;canvas.setAttribute('role','button');
  canvas.setAttribute('aria-label','Captain Waffle and Gizmo in 3D. Drag or use the arrow keys to spin them. Tap or press Enter to say hi.');
  const R=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.1,100);
  const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new window.BRAIN_THREE_ADDONS.RoomEnvironment(R),.04).texture;pm.dispose();
  const lamp=(c,i,x,y,z)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);S.add(l);return l;};
  const key=lamp(0xfff1dc,2.1,-4,6,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=4;
  Object.assign(key.shadow.camera,{left:-5,right:5,top:4,bottom:-4,near:1,far:20});
  lamp(0xcfe0ff,.5,5,1,5);lamp(0xffffff,1.6,4,4,-5);lamp(0xcfe0ff,1.2,-5,3,-4);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.3}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-2;floor.receiveShadow=true;S.add(floor);
  heroes.forEach((h,i)=>{h.object.position.x=i?1.85:-1.75;h.object.rotation.y=h.yaw;h.spin=0;h.taps=0;S.add(h.object);});

  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let box=null,opt={},drag=null,raf=0,last=0,seen=true,w=0,h=0,until=0;
  const draw=()=>R.render(S,cam);
  function size(){
    const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H) return;
    if(W!==w||H!==h){w=W;h=H;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(W,H,false);}
    cam.aspect=W/H;
    const need=Math.max(5.5,7.9/cam.aspect),mid=-2.2+need/2;   // room for the feet, the antenna and a jump
    cam.position.set(0,mid+.45,need/2/Math.tan(12*Math.PI/180));cam.lookAt(0,mid,0);cam.updateProjectionMatrix();draw();
  }
  const sizer=new ResizeObserver(size),eye=new IntersectionObserver(([e])=>{seen=e.isIntersecting;wake();});
  function loop(t){
    raf=0;if(!canvas.isConnected||!seen) return;
    const dt=Math.min((t-last)/1000,.05);last=t;
    let spinning=false;
    heroes.forEach(x=>{
      if(!drag||drag.hero!==x){x.object.rotation.y+=x.spin*dt;x.spin*=Math.exp(-3*dt);if(Math.abs(x.spin)<.02) x.spin=0;}
      if(x.spin) spinning=true;
    });
    const move=!still.matches||t<until;       // with Reduce Motion on, they only move when asked
    if(move) heroes.forEach(x=>x.update(dt));
    if(move||spinning||drag) draw();
    if(move||spinning||drag) raf=requestAnimationFrame(loop);
  }
  function wake(){if(!raf&&seen&&canvas.isConnected){last=performance.now();raf=requestAnimationFrame(loop);}}
  function act(x,name){x.play(name,{once:name!=='Idle'});if(name!=='Idle') until=performance.now()+2300;wake();}
  function hello(x){act(x,x.taps++%2?'Jump':'Wave');if(opt.onTap) opt.onTap(x.id);}

  canvas.addEventListener('pointerdown',e=>{
    if(e.button) return;
    const r=canvas.getBoundingClientRect(),hero=heroes[e.clientX-r.left<r.width/2?0:1]||heroes[0];
    drag={hero,x:e.clientX,from:e.clientX,y:e.clientY,t:performance.now(),lt:performance.now()};hero.spin=0;
    canvas.setPointerCapture(e.pointerId);wake();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag) return;const now=performance.now(),d=(e.clientX-drag.x)*.012;
    drag.hero.object.rotation.y+=d;drag.hero.spin=Math.max(-9,Math.min(9,d/Math.max(.008,(now-drag.lt)/1000)));drag.x=e.clientX;drag.lt=now;
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag) return;const d=drag;drag=null;
    if(Math.hypot(e.clientX-d.from,e.clientY-d.y)<7&&performance.now()-d.t<500){d.hero.spin=0;hello(d.hero);}
    else if(performance.now()-d.lt>90||still.matches) d.hero.spin=0;
    wake();
  });
  canvas.addEventListener('pointercancel',()=>{if(drag) drag.hero.spin=0;drag=null;});
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();heroes.forEach((x,i)=>i?act(x,'Wave'):hello(x));}
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();heroes.forEach(x=>x.object.rotation.y+=e.key==='ArrowLeft'?-.3:.3);draw();}
  });
  canvas.addEventListener('webglcontextlost',()=>{hide();stage=null;});   // the element's own stills come back
  function hide(){sizer.disconnect();eye.disconnect();if(box) box.classList.remove('live');canvas.remove();box=null;}
  function show(el,o){
    hide();box=el;opt=o||{};seen=true;
    el.appendChild(canvas);el.classList.add('live');
    heroes.forEach(x=>{x.spin=0;x.object.rotation.y=x.yaw;x.play('Idle');x.update(0);if(opt.act&&opt.act!=='Idle') act(x,opt.act);});
    size();sizer.observe(canvas);eye.observe(canvas);wake();
    return {canvas,heroes,play:n=>heroes.forEach(x=>act(x,n)),hide};
  }
  return {show};
}
/* Puts the stage in an element, which needs a height and position:relative, and adds the class "live" to it.
   options: act 'Idle' | 'Wave' | 'Jump' to start with; onTap(id) when a hero is tapped. Rejects if 3D can't run. */
let latest=null;
async function show(el,options){
  latest=el;
  if(!stage) stage=(async()=>{
    const THREE=await engine();
    return makeStage(THREE,await Promise.all(['waffle','gizmo'].map(load)));
  })();
  let s;try{s=await stage;}catch(e){stage=null;throw e;}
  if(!el.isConnected||latest!==el) return null;   // the page moved on while it was loading
  return s.show(el,options);
}
window.BrainCharacters={show,load,names:Object.keys(CAST),base:HERE};
})();
