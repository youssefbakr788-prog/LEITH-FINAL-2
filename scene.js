(function(){const cv=document.getElementById('scene');let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){cv.hidden=true;return}
const T=THREE,sc=new T.Scene(),cam=new T.PerspectiveCamera(40,2,.1,100);cam.position.set(0,1,8);
const gold=new T.MeshStandardMaterial({color:0xC6A15B,metalness:.7,roughness:.35}),stone=new T.MeshStandardMaterial({color:0xA98A65,roughness:.9}),all=new T.Group();
const add=(g,m,x,y)=>{const o=new T.Mesh(g,m);o.position.set(x,y,0);all.add(o);return o};
add(new T.ConeGeometry(1.3,1.6,4),gold,0,-.5);
for(const x of[-2.6,2.6]){add(new T.CylinderGeometry(.22,.28,2.2,16),stone,x,-.2);add(new T.CylinderGeometry(.42,.22,.35,16),gold,x,1.05)}
const star=new T.Group();for(const a of[0,Math.PI/4]){const m=new T.Mesh(new T.TorusGeometry(.75,.04,8,4),new T.MeshBasicMaterial({color:0x00C9C8}));m.rotation.z=a;star.add(m)}star.position.y=1.25;all.add(star);
sc.add(all,new T.HemisphereLight(0xffffff,0x173B32,1.5));const l=new T.DirectionalLight(0xffe2a8,2);l.position.set(3,4,5);sc.add(l);
r.setPixelRatio(Math.min(devicePixelRatio,1.5));let tx=0;const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw(t){const w=cv.clientWidth,h=cv.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();all.rotation.y+=(tx-all.rotation.y)*.1;if(!still){star.rotation.z=t/3000}r.render(sc,cam)}
addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5)*.8;if(still)draw(0)});
let last=0;(function loop(t){if(!still)requestAnimationFrame(loop);if(!document.hidden&&(still||t-last>32)){last=t;draw(t||0)}})(0)})();
