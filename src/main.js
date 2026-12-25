import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x8bc8df);
scene.fog=new THREE.Fog(0x8bc8df,18,48);
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,100);
camera.rotation.order='YXZ';
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdaf4ff,0x536044,2));
const sun=new THREE.DirectionalLight(0xfff1cf,2.2);
sun.position.set(-12,22,10);sun.castShadow=true;scene.add(sun);

const materials={
 grass:new THREE.MeshLambertMaterial({color:0x69a84d}),
 dirt:new THREE.MeshLambertMaterial({color:0x805536}),
 stone:new THREE.MeshLambertMaterial({color:0x858d94}),
 wood:new THREE.MeshLambertMaterial({color:0x9a6738}),
 leaves:new THREE.MeshLambertMaterial({color:0x367b43})
};
const geometry=new THREE.BoxGeometry(1,1,1);
const blocks=new Map(),blockMeshes=[];
const key=(x,y,z)=>x+','+y+','+z;
function addBlock(x,y,z,type='grass'){
 const id=key(x,y,z);if(blocks.has(id))return;
 const mesh=new THREE.Mesh(geometry,materials[type]||materials.grass);
 mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;
 mesh.userData={x,y,z,type};scene.add(mesh);blocks.set(id,mesh);blockMeshes.push(mesh);return mesh;
}
function removeBlock(mesh){
 const p=mesh.userData;scene.remove(mesh);blocks.delete(key(p.x,p.y,p.z));
 const i=blockMeshes.indexOf(mesh);if(i>=0)blockMeshes.splice(i,1);
}
const heightAt=(x,z)=>Math.floor(1.2+Math.sin(x*.34)*.65+Math.cos(z*.29)*.55+Math.sin((x+z)*.19)*.35);
function makeTree(x,z,y){
 for(let i=1;i<=3;i++)addBlock(x,y+i,z,'wood');
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(let dy=2;dy<=4;dy++){
  if(Math.abs(dx)+Math.abs(dz)+(dy===4?1:0)<4)addBlock(x+dx,y+dy,z+dz,'leaves');
 }
}
function generateWorld(){
 for(let x=-12;x<=12;x++)for(let z=-12;z<=12;z++){
  const h=heightAt(x,z);
  for(let y=-3;y<=h;y++)addBlock(x,y,z,y===h?'grass':y>=h-2?'dirt':'stone');
  if((Math.abs(x*7+z*13)%37===0)&&Math.hypot(x,z)>4)makeTree(x,z,h);
 }
}
generateWorld();
camera.position.set(0,5,7);
let yaw=0,pitch=-.12,selected='grass',velocityY=0,onGround=false;
const keys={},raycaster=new THREE.Raycaster();
let target=null;
function updateTarget(){camera.rotation.set(pitch,yaw,0);raycaster.setFromCamera(new THREE.Vector2(0,0),camera);const hit=raycaster.intersectObjects(blockMeshes,false)[0];target=hit&&hit.distance<6?hit:null;}
function message(t){const el=document.querySelector('#message');el.textContent=t;clearTimeout(message.timer);message.timer=setTimeout(()=>el.textContent='WASD للحركة • اسحب الشاشة للنظر • كسر وبناء البلوكات',2600)}
function breakBlock(){updateTarget();if(!target){message('اقترب من بلوك وانظر إليه أولاً');return}const p=target.object.userData;if(p.y<=-3){message('لا يمكن حفر قاع العالم');return}removeBlock(target.object);message('تم تكسير البلوك');}
function placeBlock(){updateTarget();if(!target){message('وجّه المؤشر إلى جانب بلوك');return}const n=target.face.normal.clone().transformDirection(target.object.matrixWorld);const p=target.object.position.clone().add(n);const x=Math.round(p.x),y=Math.round(p.y),z=Math.round(p.z);if(camera.position.distanceTo(new THREE.Vector3(x,y,z))<1.7){message('المكان قريب جداً منك');return}addBlock(x,y,z,selected);message('تم وضع بلوك '+selected);}
function groundHeight(x,z){let best=-4;for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const h=heightAt(Math.round(x)+dx,Math.round(z)+dz);if(h>best)best=h}return best+1.62;}
function moveVector(){
 const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
 const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
 const v=new THREE.Vector3();
 if(keys.KeyW||keys.ArrowUp||touch.forward)v.add(forward);
 if(keys.KeyS||keys.ArrowDown||touch.back)v.sub(forward);
 if(keys.KeyD||keys.ArrowRight||touch.right)v.add(right);
 if(keys.KeyA||keys.ArrowLeft||touch.left)v.sub(right);
 if(v.lengthSq())v.normalize().multiplyScalar(.105);
 return v;
}
const touch={forward:false,back:false,left:false,right:false};
let dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){if(document.pointerLockElement!==renderer.domElement){renderer.domElement.requestPointerLock?.();return}if(e.button===0)breakBlock();return}dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});\ndocument.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0025;pitch=Math.max(-1.35,Math.min(1.35,pitch-e.movementY*.0025))}});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw-=dx*.005;pitch=Math.max(-1.35,Math.min(1.35,pitch-dy*.004)});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'&&onGround){velocityY=.19;onGround=false}if(e.code==='KeyE')placeBlock()});
document.addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-move]').forEach(b=>{
 const name=b.dataset.move;
 const start=e=>{e.preventDefault();touch[name]=true};
 const stop=e=>{e.preventDefault();touch[name]=false};
 b.addEventListener('pointerdown',start);b.addEventListener('pointerup',stop);b.addEventListener('pointercancel',stop);b.addEventListener('pointerleave',stop);
});
document.querySelector('#break').onclick=breakBlock;
document.querySelector('#place').onclick=placeBlock;
document.querySelector('#jump').onclick=()=>{if(onGround){velocityY=.19;onGround=false}};
document.querySelectorAll('[data-block]').forEach(b=>b.onclick=()=>{selected=b.dataset.block;document.querySelectorAll('.slot').forEach(x=>x.classList.toggle('selected',x===b));message('اخترت: '+selected)});
function saveWorld(){const data=[...blocks.values()].map(m=>{const p=m.userData;return[p.x,p.y,p.z,p.type]});localStorage.setItem('nytherix-world-v1',JSON.stringify({data,position:camera.position.toArray(),yaw,pitch}));message('تم حفظ عالمك على هذا الجهاز');}
document.querySelector('#save').onclick=saveWorld;
function loadWorld(){try{const d=JSON.parse(localStorage.getItem('nytherix-world-v1'));if(!d)return;for(const m of [...blocks.values()])removeBlock(m);for(const b of d.data)addBlock(...b);camera.position.fromArray(d.position);yaw=d.yaw;pitch=d.pitch;message('تم تحميل العالم المحفوظ')}catch(e){message('تعذر تحميل الحفظ، بدأنا عالماً جديداً')}}
loadWorld();
function animate(){
 requestAnimationFrame(animate);
 const v=moveVector();camera.position.x+=v.x;camera.position.z+=v.z;
 velocityY-=.009;camera.position.y+=velocityY;
 const floor=groundHeight(camera.position.x,camera.position.z);
 if(camera.position.y<floor){camera.position.y=floor;velocityY=0;onGround=true}
 updateTarget();renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
document.querySelector('#loading').style.display='none';
