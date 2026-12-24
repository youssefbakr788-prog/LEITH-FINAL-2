import * as T from './vendor/three.module.js';
let ready=false;
function init(){
 if(ready||location.hash!=='#idris')return;const host=document.getElementById('so-device-preview');if(!host)return;ready=true;
 host.innerHTML='<div class="so-device-stage" id="so-device-stage"></div><div class="so-actions"><button id="so-device-explode">Exploded view</button><button id="so-device-rotate">دوران</button><button id="so-device-reset">Reset</button></div><p id="so-device-label" class="so-note">نموذج تعليمي مبسط لجهاز مراقبة المريض — اضغط على أحد المكونات.</p>';
 let stage=document.getElementById('so-device-stage'),r;try{r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}catch{stage.textContent='WebGL غير متاح';return}r.setPixelRatio(Math.min(devicePixelRatio,1.5));stage.append(r.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,100),g=new T.Group(),parts=[];scene.add(g);camera.position.set(4,3,6);camera.lookAt(0,0,0);scene.add(new T.HemisphereLight(0xcbeaff,0x311c31,3));const key=new T.DirectionalLight(0xffffff,3);key.position.set(4,5,6);scene.add(key);const rim=new T.DirectionalLight(0x008cff,2);rim.position.set(-4,1,-3);scene.add(rim);
 function add(name,geo,color,pos,offset){let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.38,metalness:.35}));m.position.set(...pos);m.userData={name,base:new T.Vector3(...pos),offset:new T.Vector3(...offset)};g.add(m);parts.push(m);return m}
 add('الهيكل الخارجي · الحماية الميكانيكية',new T.BoxGeometry(2.7,1.9,.9),0x9dacc0,[0,0,-.2],[0,0,-1.2]);
 add('الشاشة · واجهة عرض البيانات',new T.BoxGeometry(2.3,1.4,.07),0x0d233d,[0,.12,.31],[0,0,1.3]);
 add('لوحة إلكترونية تعليمية · معالجة الإشارات',new T.BoxGeometry(2.0,1.2,.08),0x21694f,[0,.03,.22],[0,1.0,.2]);
 for(let i=0;i<6;i++)add('مكون إلكتروني تمثيلي',new T.BoxGeometry(.18,.15,.12),0x27303c,[-.7+i*.27,.04,.28],[0,1.0,.2]);
 add('Power supply · التغذية',new T.BoxGeometry(.7,.4,.45),0x596579,[.72,-.61,-.19],[1.3,-.6,0]);
 add('قاعدة الجهاز',new T.BoxGeometry(2.2,.18,1.15),0x36536e,[0,-1.01,0],[0,-.7,0]);
 let explode=false,target=0,amount=0,angle=0,drag=null,raf=0;
 function draw(){if(!stage.clientWidth)return;let w=stage.clientWidth,h=stage.clientHeight;r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();r.render(scene,camera)}
 function tick(){raf=0;amount+=(target-amount)*.17;if(Math.abs(target-amount)<.005)amount=target;for(let m of parts)m.position.copy(m.userData.base).addScaledVector(m.userData.offset,amount);g.rotation.y=angle;draw();if(amount!==target)raf=requestAnimationFrame(tick)}
 function animate(){if(!raf)raf=requestAnimationFrame(tick)}
 new ResizeObserver(draw).observe(stage);document.getElementById('so-device-explode').onclick=()=>{explode=!explode;target=explode?1:0;animate()};document.getElementById('so-device-rotate').onclick=()=>{angle+=Math.PI/3;animate()};document.getElementById('so-device-reset').onclick=()=>{angle=0;explode=false;target=0;animate()};
 r.domElement.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,start:e.clientX};r.domElement.setPointerCapture(e.pointerId)};r.domElement.onpointermove=e=>{if(drag){angle+=(e.clientX-drag.x)*.012;drag.x=e.clientX;animate()}};r.domElement.onpointerup=e=>{if(drag&&Math.abs(e.clientX-drag.start)<4){let box=r.domElement.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-box.left)/box.width*2-1,-(e.clientY-box.top)/box.height*2+1),camera);let hit=ray.intersectObjects(parts)[0];if(hit)document.getElementById('so-device-label').textContent=hit.object.userData.name+' — تمثيل تعليمي وليس دليل صيانة.'}drag=null};r.domElement.onpointercancel=()=>drag=null;draw();
}
window.addEventListener('hashchange',()=>setTimeout(init,100));setTimeout(init,500);
