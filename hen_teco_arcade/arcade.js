import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x100d1c);
scene.fog = new THREE.Fog(0x100d1c, 7, 23);

const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 60);
camera.position.set(0, 1.65, 5.8);
let yaw = 0, pitch = 0;
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9aa6d7, 0x211324, 1.05));
const ceilingLight = new THREE.PointLight(0xffd49a, 38, 15, 2);
ceilingLight.position.set(0, 3.55, 0);
scene.add(ceilingLight);
const pinkLight = new THREE.PointLight(0xff39ad, 24, 10, 2);
pinkLight.position.set(-3.2, 2.5, -2.8); scene.add(pinkLight);
const cyanLight = new THREE.PointLight(0x36eaff, 20, 9, 2);
cyanLight.position.set(3.1, 2.3, -2.4); scene.add(cyanLight);

const mat = (color, roughness=.85, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const wallMat = mat(0x51434b), dirtyMat = mat(0x76605a), floorMat = mat(0x34313a), trimMat = mat(0x241c2d);
function cube(name,w,h,d,x,y,z,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}

// A slightly wider, windowless former arcade room.
cube("floor",12,.22,13,0,-.12,-.8,floorMat);
cube("back wall",12,4,.25,0,1.9,-7.2,wallMat);
cube("left wall",.25,4,13,-6,1.9,-.8,dirtyMat);
cube("right wall",.25,4,13,6,1.9,-.8,wallMat);
cube("ceiling",12,.2,13,0,3.95,-.8,mat(0x292332));
cube("back skirting",12,.18,.28,0,.12,-7.02,trimMat);
cube("left skirting",.28,.18,13,-5.86,.12,-.8,trimMat);
cube("right skirting",.28,.18,13,5.86,.12,-.8,trimMat);

// Peeling wallpaper patches and old stains.
for(let i=0;i<17;i++){
  const x=-5.55+(i%6)*2.15, y=.55+Math.floor(i/6)*1.05;
  const patch=cube("worn wallpaper",.55+Math.random()*.7,.35+Math.random()*.55,.018,x,y,-7.055,mat(i%2?0x88716a:0x67545b));
  patch.rotation.z=(Math.random()-.5)*.18;
}
for(let i=0;i<12;i++){
  const stain=cube("wall stain",.08+Math.random()*.25,.02,.02,-5.84,.5+Math.random()*2.8,-4.8+Math.random()*8,mat(0x302833));
  stain.rotation.z=Math.random()*2;
}

// Floor tile pattern, using the two supplied character images.
const loader=new THREE.TextureLoader();
const blue=loader.load("./images/blue-character.webp");
const yellow=loader.load("./images/yellow-character.webp");
blue.colorSpace=yellow.colorSpace=THREE.SRGBColorSpace;
function floorDecal(texture,x,z,rotation=0){
  const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide,depthWrite:false});
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(1.25,1.25),material);
  plane.rotation.x=-Math.PI/2; plane.rotation.z=rotation; plane.position.set(x,.012,z); scene.add(plane);
}
for(let row=0;row<9;row++) for(let col=0;col<8;col++){
  const x=-4.6+col*1.32, z=-6.1+row*1.32;
  floorDecal((row+col)%2?blue:yellow,x,z,((row+col)%2)*.06);
}

// Exposed conduit and a tired fluorescent fitting.
const pipeMat=mat(0x8a8173,.5,.45);
function rod(a,b,r,material){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),dir=new THREE.Vector3().subVectors(vb,va);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),8),material);m.position.copy(va).add(vb).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());scene.add(m);return m;}
rod([-5.8,3.4,-5.8],[-5.8,3.4,4.8],.035,pipeMat);
rod([5.8,3.5,-6.2],[5.8,3.5,2.8],.035,pipeMat);
cube("fluorescent casing",2.3,.12,.28,0,3.72,-1.8,mat(0xc6b99b,.4));
const tube=new THREE.Mesh(new THREE.BoxGeometry(2.05,.035,.08),new THREE.MeshBasicMaterial({color:0xffe7bd}));
tube.position.set(0,3.64,-1.8);scene.add(tube);

// Neon title sign, deliberately mounted inside like an old shop sign.
cube("sign backing",4.2,1.15,.16,0,3.05,-6.96,mat(0x21152e,.55,.3));
function neonText(text,x,y,size,color){
  const c=document.createElement("canvas");c.width=1024;c.height=256;
  const ctx=c.getContext("2d");ctx.font=`900 ${size}px sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.shadowColor=color;ctx.shadowBlur=24;ctx.fillStyle=color;ctx.fillText(text,512,128);
  ctx.shadowBlur=0;ctx.lineWidth=5;ctx.strokeStyle="#fff4dc";ctx.strokeText(text,512,128);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(3.9,.95),new THREE.MeshBasicMaterial({map:tex,transparent:true}));
  mesh.position.set(x,y,-6.86);scene.add(mesh);
}
neonText("ヘンテコミニゲーム集",0,3.05,112,"#ff5fc7");

// One old cabinet, at the far end of the room.
const cabinet= new THREE.Group(); cabinet.position.set(0,0,-5.15); scene.add(cabinet);
function part(w,h,d,x,y,z,color,rough=.6,metal=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,rough,metal));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;cabinet.add(o);return o;}
part(1.65,2.55,.95,0,1.28,0,0x39243e);
part(1.75,.18,1.02,0,2.58,0,0xd7a74f,.45,.35);
part(1.25,1.05,.09,0,1.72,.51,0x080711);
part(1.12,.88,.025,0,1.75,.57,0x17112d);
const screenGlow=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.78),new THREE.MeshBasicMaterial({color:0x35e8df}));
screenGlow.position.set(0,1.76,.59);cabinet.add(screenGlow);
part(1.35,.55,.12,0,.78,.53,0x16101e);
for(let i=0;i<3;i++){
  const b=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),mat([0xff4fc4,0xffe34f,0x65fff0][i],.3));
  b.position.set(-.38+i*.38,.82,.63);cabinet.add(b);
}
const marquee= new THREE.Mesh(new THREE.PlaneGeometry(1.3,.25),new THREE.MeshBasicMaterial({color:0xffe34f}));
marquee.position.set(0,2.35,.49);cabinet.add(marquee);
const cabinetText=neonText; // keep the title sign as the room's main readable sign.

// Poster on the wall behind the starting viewpoint.
cube("poster board",1.55,2.05,.06,0,1.85,5.95,mat(0x4c3158));
const posterCanvas=document.createElement("canvas");posterCanvas.width=512;posterCanvas.height=700;
const pctx=posterCanvas.getContext("2d");
pctx.fillStyle="#100d25";pctx.fillRect(0,0,512,700);
pctx.fillStyle="#ff4fc4";pctx.fillRect(22,22,468,656);
pctx.fillStyle="#100d25";pctx.fillRect(32,32,448,636);
pctx.textAlign="center";pctx.fillStyle="#fff36a";pctx.font="bold 43px sans-serif";pctx.fillText("ヘンテコ",256,190);pctx.fillText("ミニゲーム集",256,250);
pctx.fillStyle="#65fff0";pctx.font="bold 24px sans-serif";pctx.fillText("BROWSER GAME SITE",256,330);
pctx.fillStyle="#ff65c7";pctx.font="bold 30px sans-serif";pctx.fillText("PLAY!",256,470);
pctx.strokeStyle="#ffe34f";pctx.lineWidth=8;pctx.strokeRect(54,70,404,550);
const posterTex=new THREE.CanvasTexture(posterCanvas);posterTex.colorSpace=THREE.SRGBColorSpace;
const poster=new THREE.Mesh(new THREE.PlaneGeometry(1.42,1.92),new THREE.MeshBasicMaterial({map:posterTex}));
poster.position.set(0,1.85,5.91);poster.rotation.y=Math.PI;poster.name="poster";

// Small wall clutter: old notices, cable boxes, and a broken wall fan.
cube("old notice",1.2,.7,.04,-4.8,2.55,-6.98,mat(0x9b8067));
cube("electrical box",.65,.8,.3,5.72,2.2,-4.7,mat(0x55505a,.5,.35));
rod([5.7,2.7,-4.7],[5.7,3.3,-4.7],.025,pipeMat);
for(let i=0;i<5;i++) rod([-5.7+i*.22,3.25,-6.9],[-5.7+i*.22,3.25,-5.9],.018,mat(0x27212c));

// Mouse look: drag anywhere; no walking.
let dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener("pointerup",()=>dragging=false);
renderer.domElement.addEventListener("pointercancel",()=>dragging=false);
renderer.domElement.addEventListener("pointermove",e=>{
  if(!dragging)return;
  yaw-=(e.clientX-lastX)*.004;
  pitch-=(e.clientY-lastY)*.003;
  pitch=THREE.MathUtils.clamp(pitch,-.75,.75);
  lastX=e.clientX;lastY=e.clientY;
});
const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();
let messageTimer;
function showMessage(t){const el=document.querySelector("#message");el.textContent=t;el.classList.add("show");clearTimeout(messageTimer);messageTimer=setTimeout(()=>el.classList.remove("show"),2200);}
renderer.domElement.addEventListener("click",e=>{
  if(dragging)return;
  mouse.x=(e.clientX/innerWidth)*2-1;mouse.y=-(e.clientY/innerHeight)*2+1;
  camera.rotation.set(pitch,yaw,0,"YXZ");
  raycaster.setFromCamera(mouse,camera);
  const hits=raycaster.intersectObjects([poster,cabinet],true);
  if(!hits.length)return;
  let obj=hits[0].object;
  while(obj.parent && obj!==poster && obj!==cabinet)obj=obj.parent;
  if(obj===poster) showMessage("ポスターをめくる仕掛けは次の段階で追加！");
  else showMessage("このゲーム機は準備中！");
});

function animate(){
  requestAnimationFrame(animate);
  camera.rotation.order="YXZ";camera.rotation.set(pitch,yaw,0);
  renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
setTimeout(()=>document.querySelector("#loading").classList.add("done"),900);
