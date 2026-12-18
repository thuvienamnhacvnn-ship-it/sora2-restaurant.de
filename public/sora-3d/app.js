import * as T from './three.js'
import {RoundedBoxGeometry as Round} from './RoundedBoxGeometry.js'
import {GLTFLoader} from './lib/GLTFLoader.js'
import * as SU from './lib/SkeletonUtils.js'
const $=s=>document.querySelector(s),pi=Math.PI,H=pi/2,V=T.Vector3,rand=()=>T.MathUtils.seededRandom()
T.MathUtils.seededRandom(157)
const params=new URLSearchParams(location.search)
let de=params.get('lang')!=='vi',paused=false
const captions=['Eingang','Bar','Gastraum','Kirschblüten','Fassade','Terrasse','Fußgängerzone']
const tr=(a,b)=>de?a:b
const views=[['Sảnh chính',8,-.81,5.55,-.19,-.104],['Quầy bar',7,.05,5.45, .87,-.09],['Phòng ăn',3,.96,-.48,.21,-.055],['Góc hoa',6,-.65,1.05,-2.14,-.07],['Mặt tiền',0,1.31,12.65,0,.127],['Hiên quán',1,7.2,5.87,.48,-.032],['Phố đi bộ',0,1.5,10.2,3.1,.3]]
function translate(){
 document.documentElement.lang=de?'de':'vi'
 document.title='SoRa · Waldshut-Tiengen | '+tr('3D-Rundgang','Tham quan 3D')
 language.textContent=tr('VI','DE')
 photo.textContent=tr('Fotos','Ảnh gốc')
 closeBtn.textContent=tr('Schließen','Đóng')
 full.title=tr('Vollbild','Toàn màn hình')
 up.ariaLabel=tr('Vorwärts','Tiến')
 down.ariaLabel=tr('Zurück','Lùi')
 prev.ariaLabel=tr('Vorheriges Foto','Ảnh trước')
 next.ariaLabel=tr('Nächstes Foto','Ảnh sau')
 mapBtn.textContent=overhead?tr('Zurück','Trở lại'):tr('Grundriss','Mặt bằng')
 tip.textContent=overhead?tr('Ziehen zum Drehen · Ungefährer Grundriss','Kéo để xoay · Tỷ lệ ước tính'):tr('Ziehen zum Umsehen · WASD oder ↑ ↓ zum Gehen','Kéo để nhìn quanh · WASD hoặc ↑ ↓ để di chuyển')
 document.querySelectorAll('nav button').forEach((el,j)=>el.lastChild.textContent=de?captions[j]:views[j][0])
 walk.textContent=walking?tr('Ⅱ  Pause','Ⅱ  Tạm dừng'):paused?tr('Weiter  →','Đi tiếp  →'):tr('Rundgang starten  →','Đi vào quán  →')
 labels()
}
language.onclick=()=>{de=!de;translate()}
let index=0,number=0,dialog=$('dialog')
function image(n){number=(n+10)%10;pic.src=number+'.webp';count.textContent='SoRa  ·  '+(number+1)+' / 10'}
photo.onclick=()=>{image(views[index][1]);dialog.showModal()};prev.onclick=()=>image(number-1);next.onclick=()=>image(number+1);closeBtn.onclick=()=>dialog.close()
full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>full.hidden=true)
$('#status').textContent=tr('SoRa wird geladen…','Đang tải SoRa…')
let r
try{r=new T.WebGLRenderer({antialias:true})}catch(e){r=software()}
const c=r.domElement,scene=new T.Scene(),cam=new T.PerspectiveCamera(67,1,.025,90)
document.body.prepend(c);cam.rotation.order='YXZ'
scene.background=new T.Color(0xdbe6ee)
const photos=await Promise.all(Array.from({length:15},async(_,i)=>{let a=new Image;a.src=i===14?'env/blackforest.webp':(i<10?i:i<13?'v'+[41,47,67][i-10]:'cobble')+'.webp';await a.decode();return a}))
const M={},PEOPLE={}
try{const gl=new GLTFLoader;await Promise.all(['fish_knife','street_lamp_01','ceramic_vase_02','fire_hydrant','metal_trash_can'].map(async n=>{try{M[n]=(await gl.loadAsync('models/'+n+'/'+n+'_1k.gltf')).scene}catch(e){}}).concat(['fir_sapling','pine_sapling_small','island_tree_02','brass_candleholders','planter_box_01'].map(async n=>{try{M[n]=(await gl.loadAsync('models/'+n+'/'+n+'.glb')).scene}catch(e){}})).concat([(async()=>{try{M.painted_wooden_bench=(await gl.loadAsync('models/painted_wooden_bench/painted_wooden_bench_1k.gltf')).scene}catch(e){}})(),(async()=>{try{PEOPLE.woman=await gl.loadAsync('models/people/Michelle.glb')}catch(e){}})(),(async()=>{try{PEOPLE.man=await gl.loadAsync('models/people/CesiumMan.glb')}catch(e){}})()]))}catch(e){}
function texture(i,x,y,w,h,u=1,v=1){let a=document.createElement('canvas');a.width=w;a.height=h;a.getContext('2d').drawImage(photos[i],x,y,w,h,0,0,w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(u,v);t.anisotropy=4;return t}
const mat=(color,roughness=.55,metalness=0,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map}), lit=(color,map=null)=>new T.MeshBasicMaterial({color,map,side:T.DoubleSide}),tex=(...a)=>lit(0xffffff,texture(...a))
let env=texture(8,0,350,1585,1300);env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=.43
let gold=mat(0xe4aa67,.24,.8),oak=mat(0xb67843,.4),dark=mat(0x301f1a,.3),black=mat(0x130f12,.23,.55),wall=mat(0xe1bda0),hide=mat(0x995c44,.49),legs=mat(0x673c28,.38),steel=mat(0xb2aaa2,.23,.78),wood=mat(0xffedce,.31,0,texture(4,298,1475,207,36)),onyx=tex(7,40,1247,330,358),white=lit(0xfff4cd),glass=mat(0x171924,.08,.54),pink=tex(0,830,1092,78,99),green=tex(6,1044,635,190,291),logo=tex(8,1176,1017,120,152),stone=mat(0xc0babb,.36,0,texture(3,695,1785,146,153)),marble=mat(0xccb6b0,.35,0,texture(3,330,896,108,58,4,8))

/* Model 3D thật (Poly Haven, CC0) */
function fitUpright(n,h){const g=M[n].clone(true),b=new T.Box3().setFromObject(g),w=new T.Group;g.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);w.add(g);w.scale.setScalar(h/(b.max.y-b.min.y));return w}
function prop(n,x,y,z,h,ry=0){if(!M[n])return null;const w=fitUpright(n,h);w.position.set(x,y,z);w.rotation.y=ry;parent.add(w);return w}
function flatProp(n,x,y,z,len,flip=false){
 if(!M[n])return false
 const g=M[n].clone(true),o=new T.Group,w=new T.Group;o.add(g);w.add(o)
 let d=new T.Box3().setFromObject(w).getSize(new V)
 if(d.x>=d.y&&d.x>=d.z)o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),H))
 else if(d.y>=d.x&&d.y>=d.z)o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),-H))
 w.updateMatrixWorld(true);d=new T.Box3().setFromObject(w).getSize(new V)
 if(d.y>d.x)o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new V(0,0,1),H))
 w.updateMatrixWorld(true);const b=new T.Box3().setFromObject(w),sz=b.getSize(new V)
 o.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2)
 const q=new T.Group;q.add(w);q.scale.setScalar(len/sz.z);q.position.set(x,y,z);if(flip)q.rotation.y=pi;parent.add(q);return true}
const batches=new Map,roof=new T.Group;scene.add(roof)
let parent=scene
function obj(g,m,x,y,z,w=1,h=1,d=1,ry=0,rx=0,rz=0){
let o=new T.Object3D;o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ')
if(r.cpu&&g===ball&&w!==.012)g=cache.simple??=new T.IcosahedronGeometry(1,0);let k=g.uuid+m.uuid+parent.uuid;if(!batches.has(k))batches.set(k,[g,m,parent,[]]);batches.get(k)[3].push(o);return o}
let cube=new T.BoxGeometry,plane=new T.PlaneGeometry,ball=new T.SphereGeometry(1,12,8),cylinder=new T.CylinderGeometry(1,1,1,32),cache={}
const box=(...a)=>obj(cube,...a),panel=(m,x,y,z,w,h,ry=0,rx=0)=>obj(plane,m,x,y,z,w,h,1,ry,rx),cyl=(m,x,y,z,s,h)=>obj(cylinder,m,x,y,z,s,h,s),round=(m,x,y,z,w,h,d,b=.025,ry=0)=>obj(cache[[w,h,d,b]]??=new Round(w,h,d,2,b),m,x,y,z,1,1,1,ry)
function beam(m,a,b,s){let u=new V(...a),v=new V(...b),mid=u.clone().lerp(v,.5),o=box(m,...mid.toArray(),s,s,u.distanceTo(v));o.lookAt(v);return o}
function light(x,y,z,p,d,color=0xffbb75){let a=new T.PointLight(color,p,d,1.65);a.position.set(x,y,z);scene.add(a)}
scene.add(new T.HemisphereLight(0xf3efe8,0xb59f8c,1.02))
light(-1.5,2,3,7,5);light(.2,2.7,-2,7,5,0xff9267);light(2.7,2.3,4,5,4);light(-1.8,2,-4.4,5,4);light(0,4,8,36,11,0xf6f5ff)
function fade(color,opacity){let a=document.createElement('canvas');a.width=a.height=128;let q=a.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.52,'#ffffff60');g.addColorStop(1,'#ffffff00');q.fillStyle=g;q.fillRect(0,0,128,128);return new T.MeshBasicMaterial({map:new T.CanvasTexture(a),color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide})}
let shadow=fade(0x120600,.82),shine=fade(0xff8a30,.65),red=fade(0xff2506,.85)
function ao(x,y,z,w,d){panel(shadow,x,y+.006,z,w,d,0,-H)}
let obstacles=[]
function block(x,z,w,d){obstacles.push([x,z,w/2+.16,d/2+.16])}
const floor=z=>z<0?.32:z<.32?.16:0
for(let i=-4;i<4;i++)for(let j=-6;j<6;j++)box(stone,i+.5,floor(j+.5)-.055,j+.5,.998,.11,.998,H*Math.floor(rand()*4))
box(dark,0,.05,0,8,.53,.04); box(legs,.35,.08,.17,1.46,.16,.34);box(gold,.35,.162,.33,1.46,.006,.02)
box(wall,0,1.76,-6.06,8,.35+3.18,.12);box(wall,-4.06,1.75,0,.12,3.5,12)
for(let z=-5;z<6;z+=2){if(z<0){box(wall,4.06,1.75,z,.12,3.5,2);box(glass,3.985,1.75,z,.05,2.55,1.8)}
else{for(let y of [.35,3.05])box(wall,4.06,y,z,.12,y<1?.7:.9,2);for(let dz of [-.95,.95])box(wall,4.06,1.7,z+dz,.12,2,.1)}
box(steel,3.94,1.75,z,.05,2.58,.05)}
parent=roof;box(mat(0xb69881),0,3.55,0,8,.1,12);box(black,-1.45,3.46,3,5.1,.07,6)
for(let x of [-3.84,3.84]){box(gold,x,3.37,0,.32,.18,12);box(white,x,3.27,0,.03,.015,12)}
parent=scene
panel(tex(3,600,892,430,356),.48,1.93,-5.985,4.2,3.1)
for(let x of [-1.64,-.58,1.44,2.6])box(gold,x,1.93,-5.95,.045,3.1,.045)
box(glass,3.3,1.77,-5.95,1.25,2.74,.06)
box(marble,-2.85,1.92,-5.97,2.35,3.14,.08)
panel(tex(3,181,880,407,303),-3.98,1.95,-4.08,3.81,3.05,H)
box(oak,-3.96,1.9,-1.1,.1,3.14,2.16)
let scale=tex(8,1015,1087,110,114,1.5,3)
for(let z of [-2.04,-.29])panel(scale,-3.89,1.9,z,1.03,2.91,H)
panel(shine,-3.86,2,-1.16,1.74,1.74,H)
obj(new T.CircleGeometry(.54,64),logo,-3.84,2,-1.16,1,1,1,H)

const seat=new T.LatheGeometry([[0,0],[.21,0],[.238,.01],[.246,.039],[.239,.071],[.22,.08],[0,.084]].map(a=>new T.Vector2(...a)),24)
const back=new T.LatheGeometry([[.24,0],[.268,.005],[.283,.04],[.295,.146],[.28,.177],[.246,.179],[.226,.15],[.211,.03],[.24,0]].map(a=>new T.Vector2(...a)),28,-1.34,2.68)
function chair(x,z,t,slat=false,out=false){
let y=out&&x>4?.55:floor(z),co=Math.cos(t),si=Math.sin(t),pos=(a,b,h)=>[x+a*co+b*si,y+h,z-a*si+b*co],m=out?black:legs
obj(seat,out?black:hide,x,y+.409,z);ao(x,y,z,.92,.92)
for(let a of [-1,1])for(let b of [-1,1]){
beam(m,pos(.185*a,.181*b,0),pos(.145*a,.143*b,.43),.036)
let [X,Y,Z]=pos(.185*a,.181*b,0);ao(X,Y,Z,.13,.13)
if(b>0)beam(m,pos(a*.145,.14,.4),pos(a*.174,.202,slat?.93:.72),.032)}
if(slat){round(legs,...pos(0,.207,.89),.41,.108,.038,.014,t);for(let k=-2;k<=2;k++)beam(legs,pos(k*.052,.16,.46),pos(k*.052,.21,.89),.023)}
else obj(back,out?black:hide,x,y+.622,z,1,1,1,t)
}
// Tableware is modeled separately from the table and seating.
const ceramic=mat(0xf6ede1,.18),linen=mat(0x432725,.85),celadon=mat(0x649687,.21)
const dish=new T.LatheGeometry([[0,0],[.074,0],[.122,.023],[.119,.027],[.071,.009],[0,.009]].map(p=>new T.Vector2(...p)),24)
// Project the photographed cover's four corners onto a flat book.
const coverImage=new Image()
coverImage.src='./cover.jpeg'
await coverImage.decode()
function makeCover(){
 const src=document.createElement('canvas'),out=document.createElement('canvas')
 src.width=coverImage.width;src.height=coverImage.height
 const ctx=src.getContext('2d')
 ctx.drawImage(coverImage,0,0)
 const pixels=ctx.getImageData(0,0,src.width,src.height).data
 out.width=600;out.height=840
 const q=out.getContext('2d'),im=q.createImageData(600,840)
 for(let y=0;y<840;y++)for(let x=0;x<600;x++){
  const t=x/600,u=t/(1.28-.28*t),v=y/840
  const X=Math.floor((41+142*u)*src.width/420),Y=Math.floor(((15+24*u)*(1-v)+(214-18*u)*v)*src.height/236)
  const k=4*(X+Y*src.width)
  im.data.set(pixels.subarray(k,k+4),4*(x+y*600))
 }
 q.putImageData(im,0,0)
 const map=new T.CanvasTexture(out);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return lit(0xffffff,map)
}
const coverMat=makeCover(),tables=[],edge=mat(0xb47c48),pages=mat(0x342421)
const silver=mat(0xc5c8cd,.21,.56),rim=lit(0xffefd7),wine=lit(0x75192b),cloth=mat(0xffead1),amber=lit(0xffaa44),rose=lit(0xf28999)
const crystal=lit(0xc3e4ed);crystal.transparent=true;crystal.opacity=.22;crystal.depthWrite=false
const ring=new T.TorusGeometry(1,.018,5,32)
const profile=pts=>new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),24)
const bowl=profile([[.002,0],[.021,.006],[.038,.023],[.042,.045],[.04,.068],[.032,.094]])
const vintage=profile([[0,.001],[.02,.007],[.036,.022],[.04,.042],[0,.042]])
const vase=profile([[0,0],[.032,0],[.042,.036],[.038,.063],[.019,.09],[.019,.104],[.014,.104]])
// Sakura. One curled corolla mesh shared across all instanced sprays.
function flowerMap(variant,spray){
 const a=document.createElement('canvas');a.width=a.height=512
 const q=a.getContext('2d')
 function flower(cx,cy,r,shade){
 q.save();q.translate(cx,cy);q.rotate(rand()*6.28);q.scale(r/100,r/100)
 const cols=[['#a32349','#ef6a95','#ffc3ce'],['#b43056','#f594b1','#fff1e8'],['#9b1541','#e74b80','#ffa9c3'],['#b1455e','#ffadba','#fff6f1']][shade%4]
 for(let layer=0;layer<2;layer++){
 q.save();if(layer){q.rotate(.58);q.scale(.68,.72)}
 for(let i=0;i<5;i++){
 q.rotate(1.2566)
 q.save();q.scale(.82+.21*rand(),.87+.15*rand())
 q.beginPath();q.moveTo(0,6);q.bezierCurveTo(-17,-18,-65,-52,-39,-86)
 q.bezierCurveTo(-27,-101,-10,-106,0,-89);q.bezierCurveTo(13,-104,38,-96,44,-75)
 q.bezierCurveTo(54,-45,10,-10,0,6);q.closePath()
 let g=q.createLinearGradient(-18,-5,19,-91)
 g.addColorStop(0,cols[0]);g.addColorStop(.46,cols[1]);g.addColorStop(1,cols[2])
 q.fillStyle=g;q.shadowColor='#65011d80';q.shadowBlur=6;q.fill();q.shadowBlur=0
 q.save();q.clip()
 for(let j=-9;j<=9;j++){
 q.beginPath();q.moveTo(0,1);q.quadraticCurveTo(j*1.65,-50,j*6,-102+rand()*20)
 q.strokeStyle=j%2?'#ffffff36':'#ad254f28';q.lineWidth=.85;q.stroke()
 }
 q.restore();q.restore()
 }q.restore()
 }
 for(let i=0;i<24;i++){
 let t=rand()*6.28,d=9+rand()*22,x=d*Math.cos(t),y=d*Math.sin(t)
 q.strokeStyle='#ffddd5';q.lineWidth=1.1;q.beginPath();q.moveTo(0,0);q.lineTo(x,y);q.stroke()
 q.beginPath();q.arc(x,y,1.9,0,2*pi);q.fillStyle='#ffdf85';q.fill()
 }
 q.restore()
 }
 if(spray){for(let j=0;j<7;j++){
 let t=j*2.39,d=j?132+rand()*33:0
 flower(256+d*Math.cos(t),256+d*Math.sin(t),84+rand()*34,variant+(j%3===0?1:0))
 }flower(246,252,116,variant)}
 else flower(256,256,237,variant)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=lit(spray?[0xefad9e,0xffcbad,0xf397bd,0xffd5b9][variant]:0xffefef,map);m.alphaTest=.42;return m
}
const blooms=[0,1,2,3].map(i=>flowerMap(i,false)),sprays=[0,1,2,3].map(i=>flowerMap(i,true))
const curled=new T.PlaneGeometry(1,1,4,4)
for(let i=0;i<25;i++){
 const p=curled.attributes.position,X=p.getX(i),Y=p.getY(i)
 p.setZ(i,.44*(X*X+Y*Y)+.028*Math.cos(5*Math.atan2(Y,X)))
}
const foliage=mat(0x56733d),bark=mat(0x593120),bud=mat(0xe4668e)
function floret(x,y,z,size,t,rx,k){
 obj(curled,blooms[k%4],x,y,z,size,size,size,t,rx,rand()*pi)
}
function blossom(x,y,z,n,s=.12){
 const outside=z>6||x>4
 for(let i=0;i<n;i++){
 let t=rand()*pi*2,l=Math.sqrt(rand())*s,u=x+l*Math.sin(t),v=y+(rand()-.5)*s*1.7,w=z+l*Math.cos(t)
 let size=.092+rand()*.077,k=outside?(i%3===0?0:2):[0,1,1,3,0][i%5]
 if(i%3===0){
 beam(bark,[x,y,z],[u,v,w],.005)
 obj(ball,foliage,u,v-.015,w,.013,.036,.006,t,.7,t)
 obj(ball,bud,u+.018,v+.033,w,.009,.014,.009,t)
 }
 obj(r.cpu?plane:curled,sprays[k],u,v,w,size,size,size,t,rand()*2-1,rand()*pi)
 obj(plane,sprays[(i%4===0)?0:k],u,v+.009,w,size*.92,size*.92,1,t+H,rand()*2-1,rand()*pi)
 if(i%2===0)floret(u,v+.026,w,.048+rand()*.032,t,-.48,k)
 }}
function branch(points,width){
 for(let i=1;i<points.length;i++){
 beam(bark,points[i-1],points[i],width*(1-.65*i/points.length))
 const [x,y,z]=points[i],side=i%2?1:-1
 beam(bark,[x,y,z],[x+.18*side,y+.18,z+.08],.012)
 blossom(x+.18*side,y+.18,z+.08,4,.077)
 }}
branch([[1.53,.1,.22],[1.49,1.17,.23],[1.64,1.98,.2],[1.36,2.52,.23],[.76,2.94,.26],[-.42,3.23,.25]],.077)
branch([[1.64,1.98,.2],[1.88,2.39,.24],[2.12,2.55,.23],[2.54,2.84,.23],[3.22,3.18,.21]],.05)
for(let x of [-1.66,-.48])branch([[x,.39,6.23],[x,1.03,6.23],[x+.045,1.76,6.23],[x,2.39,6.23],[x,2.9,6.23]],.061)

/* ---- Bộ đồ ăn dựng lại: dao/dĩa/thìa dập kim loại, khăn gấp, cốc nến thủy tinh ---- */
const steelWare=new T.MeshStandardMaterial({color:0xffffff,roughness:.2,metalness:.82,envMapIntensity:2.3}),steelWare2=steelWare.clone();steelWare2.side=T.DoubleSide
const napkinMat=mat(0xfffaf2,.96),napkinShade=mat(0xf0e8da,.96),waxMat=mat(0xfff1d6,.55)
const glassWare=new T.MeshStandardMaterial({color:0xe6f3f6,roughness:.04,metalness:0,transparent:true,opacity:.26,envMapIntensity:2.2,side:T.DoubleSide,depthWrite:false})
const flameOuter=new T.MeshBasicMaterial({color:0xffa238,transparent:true,opacity:.9}),flameCore=new T.MeshBasicMaterial({color:0xfff3c4})
const ext=(sh,d=.0026)=>new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:.0007,bevelThickness:.0007,bevelSegments:2,curveSegments:10})
const knifeG=(()=>{const q=new T.Shape;q.moveTo(-.0062,-.215);q.lineTo(.0062,-.215);q.quadraticCurveTo(.0078,-.17,.0072,-.112);q.lineTo(.0085,-.104);q.bezierCurveTo(.0095,-.07,.0085,-.03,.001,0);q.bezierCurveTo(-.004,-.02,-.0068,-.06,-.0074,-.098);q.lineTo(-.0072,-.112);q.quadraticCurveTo(-.0078,-.17,-.0062,-.215);return ext(q)})()
function makeFork(){const q=new T.Shape,t=.0029,gap=.0049;q.moveTo(-.0056,-.205);q.lineTo(.0056,-.205);q.quadraticCurveTo(.0068,-.15,.006,-.11);q.bezierCurveTo(.011,-.1,.0128,-.086,.0128,-.066);q.lineTo(.0128,0);
 const L=[.0128,.0128-t-gap,.0128-2*(t+gap),.0128-3*(t+gap)];
 for(let i=0;i<4;i++){q.lineTo(L[i],0);q.lineTo(L[i]-t,0);q.lineTo(L[i]-t,-.052);if(i<3){q.lineTo(L[i]-t-gap,-.052);q.lineTo(L[i]-t-gap,0)}}
 q.lineTo(-.0128,-.066);q.bezierCurveTo(-.0128,-.086,-.011,-.1,-.006,-.11);q.quadraticCurveTo(-.0068,-.15,-.0056,-.205);return ext(q)}
const forkGeo=makeFork()
const spoonG=(()=>{const q=new T.Shape;q.moveTo(-.0054,-.205);q.lineTo(.0054,-.205);q.quadraticCurveTo(.0068,-.15,.0058,-.098);q.bezierCurveTo(.013,-.088,.0185,-.062,.018,-.04);q.bezierCurveTo(.017,-.008,.008,.0,0,.0);q.bezierCurveTo(-.008,.0,-.017,-.008,-.018,-.04);q.bezierCurveTo(-.0185,-.062,-.013,-.088,-.0058,-.098);q.quadraticCurveTo(-.0068,-.15,-.0054,-.205);return ext(q,.0022)})()
const spoonBowl=new T.LatheGeometry([[0,0],[.011,.0012],[.0165,.0058],[.0178,.0105],[.0172,.0108],[.016,.0066],[.0105,.0022],[0,.0012]].map(a=>new T.Vector2(...a)),24)
const tumbler=new T.LatheGeometry([[0,0],[.037,0],[.0415,.004],[.0425,.074],[.0405,.0765],[.0385,.0745],[.0385,.015],[.0345,.0108],[0,.0108]].map(a=>new T.Vector2(...a)),40)
const flameG=new T.LatheGeometry([[0,0],[.0042,.0035],[.0052,.0095],[.0036,.0185],[.0009,.0275],[0,.03]].map(a=>new T.Vector2(...a)),14)
function accessories(x,y,z){
 const Y=y+.781
 box(linen,x,Y+.002,z+.138,.572,.003,.325)
 {const cz=z+.064,cy=Y+.0035
 obj(forkGeo,steelWare,x-.256,cy,cz,1,1,1,.0,-H)
 if(!flatProp('fish_knife',x+.243,cy,cz+.106,.215))obj(knifeG,steelWare,x+.243,cy,cz,1,1,1,.0,-H)
 obj(spoonG,steelWare,x+.282,cy,cz,1,1,1,.0,-H)
 obj(spoonBowl,steelWare2,x+.282,cy+.0006,cz-.0265,1,.55,1.25)
 for(const dx of [-.256,.243,.282])ao(x+dx,Y+.0018,cz-.1,.05,.24)}
 {const nx=x-.337,nz=z+.133
 round(napkinShade,nx,Y+.0055,nz,.066,.009,.205,.0035)
 round(napkinMat,nx+.001,Y+.0135,nz-.002,.06,.009,.196,.0038,.015)
 round(napkinMat,nx-.001,Y+.0205,nz+.001,.054,.0075,.188,.0035,-.012)
 round(napkinShade,nx,Y+.0265,nz,.046,.004,.178,.002,.01)
 box(gold,nx,Y+.0215,nz+.0,.07,.0016,.004);ao(nx,Y+.002,nz,.1,.26)}
 box(linen,x,Y+.002,z-.221,.37,.004,.279)
 obj(dish,ceramic,x,Y+.005,z-.22)
 obj(ring,gold,x,Y+.032,z-.22,.116,.116,.116,0,H)
 box(cloth,x,Y+.024,z-.22,.074,.016,.166,.22)
 box(gold,x,Y+.034,z-.22,.083,.01,.023,.22)
 for(let s of [-1,1]){
 let X=x+s*.145,Z=z-.088
 ao(X,Y+.004,Z,.133,.124)
 cyl(crystal,X,Y+.006,Z,.036,.005);obj(ring,rim,X,Y+.009,Z,.035,.035,.035,0,H)
 cyl(silver,X,Y+.057,Z,.0026,.099)
 obj(bowl,crystal,X,Y+.103,Z);obj(vintage,wine,X,Y+.103,Z)
 obj(ring,rose,X,Y+.146,Z,.039,.039,.039,0,H)
 obj(ring,rim,X,Y+.197,Z,.032,.032,.032,0,H)
 for(let side of [-1,1])beam(rim,[X+side*.036,Y+.151,Z+.016],[X+side*.028,Y+.192,Z+.016],.0016)
 }
 let X=x+.24,Z=z-.079
 ao(X,Y,Z,.145,.145);obj(tumbler,glassWare,X,Y,Z)
 obj(ring,rim,X,Y+.0765,Z,.0405,.0405,.0405,0,H)
 cyl(waxMat,X,Y+.0405,Z,.0265,.058);cyl(dark,X,Y+.0705,Z,.0011,.011)
 obj(flameG,flameOuter,X,Y+.0705,Z,1.35,1.35,1.35);obj(flameG,flameCore,X,Y+.0715,Z,.55,.55,.55)
 panel(shine,X,Y+.0016,Z,.3,.3,0,-H);panel(shine,X,Y+.074,Z+.0004,.15,.15,0,-H)
 X=x-.245;Z=z-.082;ao(X,Y,Z,.14,.15)
 if(!prop('ceramic_vase_02',X,Y,Z,.106)){obj(vase,celadon,X,Y,Z);cyl(gold,X,Y+.103,Z,.02,.005)}
 for(let i=0;i<13;i++){
 let a=i*2.4,b=i?.034+.033*rand():0,U=X+Math.sin(a)*b,V=Z+Math.cos(a)*b,h=Y+.206-.006*i
 beam(bark,[X,Y+.103,Z],[U,h,V],.0023)
 obj(ball,foliage,(U+X)/2,h-.036,(V+Z)/2,.01,.026,.004,a,0,.8)
 let k=[1,0,3,2,1][i%5]
 floret(U,h,V,.053+rand()*.019,.65*Math.sin(a),-1.08+rand()*.45,k)
 floret(U+.009,h-.007,V+.008,.048,a,-.45,k)
 beam(bark,[U,h-.005,V],[U+.021,h+.013,V+.019],.0012)
 obj(ball,bud,U+.021,h+.016,V+.019,.005,.009,.005,a,-.63)
 }}

function volume(x,y,z,out,tx,tz,dir=1,tw=1.4){
 const X=x,Z=z+.139,Y=y+.786
 let host=scene
 if(dir<0){host=new T.Group;host.rotation.y=pi;host.position.set(2*tx,0,2*tz);scene.add(host)}
 parent=host;accessories(x,y,z);const shell=new T.Group;host.add(shell);parent=shell
 tables.push({x:dir<0?2*tx-X:X,y:Y,z:dir<0?2*tz-Z:Z,base:y,cz:z,out,shell,dir,tx,tz,tw,top:y+.78,best:dir<0&&tz<-4&&tx>2,wide:!out&&dir>0&&Math.abs(tx-2.89)<.01&&Math.abs(tz-3.15)<.01})
 box(edge,X,Y,Z,.224,.006,.312)
 box(pages,X,Y+.011,Z,.219,.017,.308)
 box(edge,X,Y+.021,Z,.224,.006,.312)
 panel(coverMat,X,Y+.0246,Z,.224,.312,0,-H)
 parent=scene
}

function table(x,z,w=1.38,slat=false,bench=false,out=false){
let y=out&&x>4?.55:floor(z);ao(x,y,z,w+1.4,2.4);block(x,z,w,1.58)
volume(x-(w>1?.32:0),y,z,out,x,z,bench&&!out?-1:1,w)
if(out)cyl(steel,x,y+.755,z,.423,.05)
else {
 round(wood,x,y+.755,z,w,.049,.79,.023)
 for(let dx of w>1?[-.32,.32]:[0])for(let sign of [-1,1]){
 if(dx<=0)continue
 let X=x+dx,Z=z+.205*sign
 box(linen,X,y+.782,Z,.464,.004,.312)
 obj(dish,ceramic,X,y+.785,Z)
 for(let off of [-.009,.009])box(oak,X+sign*.16+off,y+.796,Z,.006,.007,.224)
 box(celadon,X+sign*.16,y+.788,Z-.067*sign,.048,.009,.014)
 }

}
for(let t of w>1?[-w*.28,w*.28]:[0]){box(black,x+t,y+.365,z,.081,.73,.081);box(black,x+t,y+.013,z,.43,.026,.49)}
for(let a of w>1?[-.32,.32]:[0])for(let s of [-1,1])if(!(bench&&s<0))chair(x+a,z+s*.634,s<0?pi:0,slat,out)
}
for(let z of [-1.22,-3.22,-5.04]){table(-1.48,z,1.43,z<-3,z<-4);table(2.4,z,1.48,z<-3,z<-4)}
function sofa(x,z,w){let y=floor(z);round(dark,x,y+.235,z,w,.47,.54,.055);round(dark,x,y+.81,z-.21,w,.85,.153,.045);panel(tex(3,264,1198,310,78),x,y+.838,z-.13,w-.04,.71)}
sofa(-1.48,-5.68,1.65);sofa(2.4,-5.68,1.68);sofa(2.94,.37,1.8)
table(2.89,1.04,1.5,false,true);table(2.89,3.15);table(2.89,5.08);table(1.02,3.24,.79)
for(let x of [-.47,1.17]){
box(onyx,x,.867,.34,.244,1.65,.244);block(x,.34,.31,.31)
for(let i of [-1,1])for(let j of [-1,1])box(oak,x+i*.118,.86,.34+j*.118,.04,1.72,.04)
for(let h of [.07,.34,1.13,1.68])box(oak,x,h,.34,.307,.045,.307)
for(let i of [-1,1])box(dark,x+i*.125,1.781,.34,.35,.042,.46,0,0,-i*.73)
for(let h of [1.29,1.51])box(oak,x,h,.471,.026,.282,.025,0,0,.8)
panel(shine,x,.91,.49,1.06,2.6)
}
for(let [x,w] of [[-2.26,3.34],[2.65,2.7]]){
block(x,.09,w,.17);for(let i=0;i<w;i+=.063)box(oak,x-w/2+i,.762,.084,.031,1.51,.059)
box(oak,x,1.52,.084,w,.04,.08)
for(let i of [-.25,.25])for(let a of [-1,1])for(let b of [-1,1])beam(gold,[x+i*w,.95+a*.19,.14],[x+i*w+b*.33,.95,.14],.035)}
for(let i=0;i<32;i++){let x=1.56+i*.054+.13*Math.sin(i/4),y=1.34+Math.sqrt(i)*.35+.095*Math.sin(i/3);blossom(x,y,.23,15,.25);blossom(1.57-i*.061,y+.12*Math.sin(i/4),.23,14,.24)}
for(let i=0;i<58;i++)blossom(1.4+i*.046,1.535+.06*Math.sin(i*.25),.12,3,.074)
panel(green,3.91,2.23,4.87,1.62,1.92,-H);box(gold,3.88,3.22,4.87,.1,.07,1.78)
let paper=tex(1,403,949,107,153,3,1);paper.map.wrapS=T.RepeatWrapping
let shade=new T.LatheGeometry([[.105,-.226],[.15,-.132],[.16,0],[.151,.13],[.102,.22]].map(a=>new T.Vector2(...a)),24)
function lantern(x,y,z,top=3.5){cyl(black,x,(top+y)/2,z,.006,top-y);obj(shade,paper,x,y,z,1,1,1,.97);for(let k of [-1,1])cyl(gold,x,y+.222*k,z,.103,.015)}
parent=roof
for(let z of [-1.12,-3.24,-5.12])for(let x of [-1.76,2.59])lantern(x,2.48,z)
for(let z of [1,3.2,5.18])lantern(3.43,2.34,z)
let ribbon=tex(4,458,119,442,213,6,1);ribbon.map.wrapS=T.RepeatWrapping
let path=new T.CatmullRomCurve3(Array.from({length:31},(_,i)=>new V(.39+.61*Math.sin(i*pi/5),3.29,-.17-i*.176)))
let strip=new T.PlaneGeometry(1,.36,180,1)
for(let i=0;i<=180;i++){let p=path.getPoint(i/180);for(let j=0;j<2;j++)strip.attributes.position.setXYZ(i+j*181,p.x,p.y+.18-j*.36,p.z)}
obj(strip,ribbon,0,0,0);for(let h of [-.18,.18])obj(new T.TubeGeometry(path,140,.012,6),white,0,h,0)
for(let i=0;i<6;i++)panel(red,.38,3.489,-.6-i*.88,3.2,2.48,0,H)
function lamp(x,y,z,s,type,m){
cyl(black,x,(3.4+y)/2,z,.006,3.4-y);cyl(white,x,y,z,s*.24,s*.72)
let k=type*10+s
if(!cache[k]){let curve=new T.CatmullRomCurve3(Array.from({length:9},(_,i)=>{let f=i/8;return new V(s*(type==1?.72:type==2?.4+.53*f*f:.63+.39*Math.sin(f*pi)),s*(.95-f*1.9),s*.32*f)}));cache[k]=new T.TubeGeometry(curve,9,s*.034,4)}
for(let j=0;j<32;j+=r.cpu?3:1)obj(cache[k],m,x,y,z,1,1,1,j*pi/16)
}
for(let z of [1.05,2.36,3.67,4.98]){lamp(-.68,2.64,z,.262,0,gold);for(let i=0;i<3;i++)lamp(-1.94+(i-1)*.183,2.36+i*.1,z+i*.17,.139,i,dark)}
parent=scene

block(-2.87,3.04,2.38,4.92)
for(let [x,z,w,d] of [[-2.02,3.08,.64,4.86],[-3.08,5.17,1.9,.68]]){
round(black,x,.525,z,w,1.05,d,.065);round(wood,x,1.079,z,w+.087,.068,d+.08,.031)
ao(x,0,z,w+1,d+1)
if(d>w){for(let j=0;j<5;j++)panel(onyx,-1.69,.502,.66+.96*(j+.5),.95,.813,H)}
else panel(onyx,x,.502,5.516,w,.813)
parent=roof;box(white,x,3.28,z,w,.027,d);box(black,x,3.38,z,w+.01,.19,d+.01);parent=scene}
panel(shine,-1.64,.015,3.06,2.07,7,0,-H)
box(glass,-3.95,1.63,3.08,.09,3.25,5.3)
for(let z of [.74,5.24])box(onyx,-3.82,1.68,z,.32,3.26,.42)
for(let z=1.16;z<5.2;z+=.8)box(onyx,-3.82,2.84,z,.32,.76,.8)
box(black,-3.65,.5,3.03,.65,1,4.19)
for(let h of [1,1.49,2.06]){box(gold,-3.65,h,3,.65,.082,4.11);box(white,-3.45,h-.05,3,.07,.009,4.1)}
let bottles=[0x213d14,0x762e0e,0xdda84c,0x516129,0x342318].map(a=>mat(a,.13,.24)),label=tex(9,623,1109,41,26)
for(let i=0;i<32;i++){
let z=1.09+i*.122,h=.188+rand()*.1,m=bottles[i%5]
cyl(m,-3.54,1.535+h/2,z,.046,h);cyl(m,-3.54,1.565+h,z,.021,.104);cyl(gold,-3.54,1.62+h,z,.023,.023);cyl(i%3?label:white,-3.54,1.643,z,.047,.093)
for(let j=0;j<2;j++){let x=-3.43-j*.15;cyl(steel,x,1.1,z,.005,.12);cyl(steel,x,1.05,z,.038,.009);obj(ball,steel,x,1.19,z,.037,.06,.037)}
if(i%4==0){cyl(dark,-3.55,2.16,z,.126,.133);for(let j=0;j<9;j++)obj(ball,green,-3.55+rand()*.14,2.27+rand()*.076,z+rand()*.26,.08,.066,.094)}
}
round(steel,-3.34,1.286,1.44,.55,.49,.79,.05);panel(tex(9,944,1284,570,479),-3.052,1.28,1.44,.78,.453,H)
cyl(steel,-2.14,2.19,1.12,.072,2.22);box(steel,-2.14,1.41,1.12,.54,.097,.097)
let stucco=mat(0xffdcc6),outside=mat(0xe4ddda,.73,0,texture(13,0,0,512,316,9.5,6))
box(outside,0,-.074,13,35,.14,14)
for(let [x,w] of [[-3.42,1.16],[2.98,2.04]])box(stucco,x,1.75,6.055,w,3.5,.11)
box(stucco,0,3.117,6.055,8,.761,.11)
for(let x of [-2.84,-1.66,-.48,.7,1.96])box(steel,x,1.37,6.03,.064,2.74,.116)
for(let x of [-2.25,-1.07,.11])box(steel,x,.07,6.04,1.13,.14,.08)
for(let x of [-1.66,-.48]){box(stone,x,.217,6.24,.42,.434,.41);for(let i=0;i<34;i++)blossom(x,.45+i*.073,6.24,10,.23);block(x,6.23,.48,.48)}
panel(shine,2.74,2.49,6.12,1.7,1.7);obj(new T.CircleGeometry(.469,64),logo,2.74,2.49,6.135)
parent=roof
box(stucco,0,5.42,5.94,8,3.9,.36)
for(let x of [-1.98,-.38,1.22]){box(steel,x,5.32,6.15,1.59,2.67,.08);box(mat(0x9cadbc,.2,.34),x,5.62,6.208,1.47,1.86,.04)}
let clear=mat(0xbbd8e6,.14,.37);clear.transparent=true;clear.side=T.DoubleSide;clear.opacity=.135;clear.depthWrite=false
box(clear,.95,3.13,6.9,9.5,.034,1.64,0,.19)
for(let x=-3.8;x<5.8;x+=1.17)box(steel,x,3.13,6.9,.032,.05,1.71,0,.19)
box(steel,.94,2.976,7.71,9.54,.05,.05)
for(let x of [-2.31,-.99,1.31,3.4,4.72])lantern(x,2.45,7.15,3.11)
for(let [x,m] of [[-2.99,0xa12781],[1.99,0x3086b6],[4.19,0xe94051]]){
let p=new T.ConeGeometry(.52,.145,24,1,true);obj(p,lit(m),x,2.88,7,1,1,1,0,pi-.47)
for(let i=0;i<24;i++){let a=i*pi/12;beam(dark,[x,2.816,7.033],[x+.52*Math.cos(a),2.945-.236*Math.sin(a),6.976-.464*Math.sin(a)],.009)}}
parent=scene
table(-1.26,7.29,.8,false,false,true);table(3.54,7.28,.8,false,false,true)

for(let x of [-2.25,-1.07,.11])panel(clear,x,1.36,6.065,1.13,2.71)
for(let x of [-1.98,-.38,1.22]){panel(tex(0,357,407,195,181),x,5.62,6.237,1.45,1.8);box(steel,x,5.52,6.265,1.48,.055,.04)}
for(let x of [-3.34,2.235]){
block(x,6.52,.46,.49);box(wood,x,.275,6.52,.54,.55,.54)
for(let i of [-1,1]){for(let j of [-1,1])box(oak,x+i*.189,1.33,6.52+j*.189,.062,2.16,.062)
box(black,x+i*.17,2.54,6.52,.47,.055,.69,0,0,-i*.69)}
for(let y of [.57,1.78,2.391])box(oak,x,y,6.52,.498,.063,.49)
lantern(x,1.01,6.52,1.42);lantern(x,1.55,6.52,2.45);panel(shine,x,1.36,6.77,.8,1.64)}
for(let i=0;i<4;i++){let x=1.46+i*.24
for(let j=0;j<20;j++)blossom(x+.14*Math.sin(j/3+i),2.48+.034*j+.08*i,.24+.024*j,5,.155)}
for(let z of [1.05,2.36,3.67,4.98]){
parent=roof
obj(new T.TorusGeometry(.181,.008,6,40),gold,-.68,2.39,z,1,1,1,0,H)
parent=scene}
const door=new T.Group;scene.add(door)
parent=door
for(let x of [.74,1.9])box(steel,x,1.16,6.11,.052,2.32,.06)
for(let y of [.04,2.29])box(steel,1.32,y,6.11,1.2,.08,.06)
box(steel,1.72,1.15,6.19,.042,.51,.04)
panel(clear,1.32,1.16,6.11,1.14,2.23)
parent=scene
box(steel,-.44,2.34,6.1,4.84,.09,.08)
panel(clear,1.32,2.54,6.05,1.19,.31)
let chalk=lit(0xe4ddcf),trim=lit(0x736d66),pane=tex(0,357,407,195,181),granite=tex(12,132,697,176,48,5,1),ivy=tex(11,417,424,65,58),iron=mat(0x252735),tile=tex(10,32,685,390,95,3,7)
box(granite,6.31,.275,0,4.4,.55,12.4)
panel(tile,6.31,.552,0,4.4,12.4,0,-H)
for(let i=0;i<4;i++){let h=.11*(4-i);box(granite,7.36,h/2,6.36+i*.32,2.3,h,.322);box(chalk,7.36,h,6.36+i*.32,2.32,.023,.34)}
block(5.15,6.12,2.08,.24);block(8.47,0,.1,12.46)
box(granite,5.16,.54,6.15,2.1,1.08,.28)
for(let x of [4.19,5.16,6.12])box(iron,x,1.31,6.15,.048,.55,.048)
for(let y of [1.32,1.57])box(iron,5.16,y,6.15,2,.04,.05)
for(let i=0;i<85;i++){let x=4.16+rand()*2,y=1.55-rand()**4*.62;if(i%4)obj(ball,ivy,x,y,6.21,.085,.077,.071,rand()*3);else floret(x,y,6.285,.095,0,-.3,2)}
for(let z of [4.88,2.7,.52,-1.7,-3.9]){
table(5.19,z,.8,false,false,true)
if(z<0)box(glass,4.134,1.76,z,.025,2.36,1.86);else panel(clear,4.055,1.65,Math.round(z),2,1.9,H)
for(let dz of [-.96,0,.96])box(chalk,4.16,1.76,z+dz,.052,2.46,.052)
for(let i=0;i<20;i++)blossom(4.21,.95+.12*i,z+1,4,.136)
lantern(5.92,2.76,z,3.35)
if(z<4){cyl(steel,7.98,.59,z,.36,.065);cyl(steel,7.98,2,z,.034,2.88);obj(new T.ConeGeometry(.26,2,12),iron,7.98,2.57,z);block(7.98,z,.55,.55)}
}
parent=roof
box(clear,5.41,3.42,0,2.74,.043,12.4,0,0,-.116)
for(let z=-6;z<6.3;z+=1.2)box(steel,5.41,3.42,z,2.74,.045,.045,0,0,-.116)
for(let j=0;j<5;j++){let z=4.91-j*2.35;obj(new T.ConeGeometry(.61,.17,24),lit([0xd53955,0x299dcc,0xbc43ac][j%3]),5.33,3.16,z)
for(let k=0;k<15;k++)blossom(4.36,3.08,z+k*.154-1,4,.16)}
box(stucco,0,7.74,-.13,8.22,8.5,12.36)
box(stucco,0,9.78,6.06,8.22,4.88,.12)
for(let y of [8.52,10.94])for(let x of [-1.98,-.38,1.22]){box(trim,x,y,6.16,1.15,1.63,.09);panel(pane,x,y,6.22,1.05,1.53);box(chalk,x,y-.8,6.24,1.25,.06,.17)}
for(let y of [5.08,7.94,10.72])for(let z=-5;z<6;z+=2){box(chalk,4.13,y,z,.17,2.57,1.99);panel(pane,4.23,y+.23,z,1.87,1.94,H);box(trim,4.25,y+.36,z,.052,.044,1.95)}
cyl(iron,3.78,6,6.21,.055,12)
let paving=lit(0xe6dcd6,texture(13,0,0,512,316,14,21))
panel(paving,0,-.026,4,52,48,0,-H)
/* ---- Khu phố quanh quán (dựng theo ảnh ngoài quán: nhà tường trát màu đào/be, cửa sổ khung xám có rèm cuốn, mái ngói, đá lát hình quạt, đồi phía xa, trời âm u) ---- */
const PX=56
function canvasTex(w,h,draw,u=1,v=1){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=4;return t}
function rng(seed){let s=seed>>>0||1;return()=>((s=Math.imul(s^s>>>15,2246822507)+374761393>>>0)>>>8)/16777216}
function win(g,cx,cy,w,h,o,r){
 const x=cx-w/2,y=cy-h/2
 g.fillStyle='rgba(30,22,16,.22)';g.fillRect(x-3,y-3,w+6,h+8)
 g.fillStyle=o.frame;g.fillRect(x-4,y-4,w+8,h+8)
 let gr=g.createLinearGradient(x,y,x+w*.8,y+h);gr.addColorStop(0,'#8fa0ae');gr.addColorStop(.5,'#55667a');gr.addColorStop(1,'#2d3947');g.fillStyle=gr;g.fillRect(x,y,w,h)
 g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.moveTo(x,y+h*.55);g.lineTo(x+w*.55,y);g.lineTo(x+w*.85,y);g.lineTo(x,y+h*.9);g.fill()
 g.fillStyle=o.frame;g.fillRect(x+w/2-2.5,y,5,h);g.fillRect(x,y+h*.62,w,4)
 if(r()<.7){const bh=h*(.15+r()*.5);g.fillStyle='#d4d6d6';g.fillRect(x,y,w,bh);g.fillStyle='rgba(0,0,0,.14)';for(let k=6;k<bh;k+=6)g.fillRect(x,y+k,w,1)}
 g.fillStyle=o.sill;g.fillRect(x-7,y+h+4,w+14,6);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x-7,y+h+10,w+14,2)
 if(o.shutter){g.fillStyle=o.shutter;g.fillRect(x-w*.5-6,y-4,w*.5,h+8);g.fillRect(x+w+6,y-4,w*.5,h+8);g.fillStyle='rgba(0,0,0,.18)';for(let k=8;k<h;k+=9){g.fillRect(x-w*.5-6,y+k,w*.5,1);g.fillRect(x+w+6,y+k,w*.5,1)}}
}
function facadeTex(wm,hm,o){
 const W=Math.round(wm*PX),Hh=Math.round(hm*PX),r=rng(o.seed||7)
 return canvasTex(W,Hh,(g)=>{
  g.fillStyle=o.base;g.fillRect(0,0,W,Hh)
  if(o.wood){for(let x=0;x<W;x+=7){g.fillStyle='rgba(30,14,6,'+(.18+r()*.22)+')';g.fillRect(x,0,1.5,Hh)}for(let i=0;i<W*Hh/160;i++){g.fillStyle='rgba(255,220,170,'+r()*.06+')';g.fillRect(r()*W,r()*Hh,1,6+r()*14)}}
  for(let i=0;i<W*Hh/70;i++){g.fillStyle=r()<.5?'rgba(255,255,255,'+r()*.05+')':'rgba(70,45,30,'+r()*.06+')';g.fillRect(r()*W,r()*Hh,2+r()*2,2+r()*3)}
  const gf=3.4*PX,y0=Hh-gf
  g.fillStyle=o.ground;g.fillRect(0,y0,W,gf)
  g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,y0-2,W,3)
  const floors=Math.max(1,Math.floor((hm-3.4)/2.75)),cols=Math.max(2,Math.round(wm/2.3)),sp=W/cols
  for(let f=0;f<floors;f++){
   const cy=y0-(f+.5)*2.75*PX
   for(let c=0;c<cols;c++){
    const cx=(c+.5)*sp
    if(o.balcony&&f===1&&c%2===0){g.fillStyle='#bdb6ab';g.fillRect(cx-sp*.42,cy+.55*PX,sp*.84,7);g.fillStyle='#4a4745';for(let k=0;k<12;k++)g.fillRect(cx-sp*.4+k*sp*.8/11,cy+.15*PX,2,.45*PX)}
    win(g,cx,cy,Math.min(1.25*PX,sp*.55),1.5*PX,o,r)
   }
  }
  for(let c=0;c<cols;c++){
   const cx=(c+.5)*sp,w=sp*.78,top=y0+.55*PX,bot=Hh-.18*PX
   g.fillStyle='#4b4f55';g.fillRect(cx-w/2-4,top-4,w+8,bot-top+4)
   const warm=r()<.45,gr=g.createLinearGradient(0,top,0,bot);gr.addColorStop(0,warm?'#b48a56':'#56626e');gr.addColorStop(1,warm?'#5e3a22':'#20262d');g.fillStyle=gr;g.fillRect(cx-w/2,top,w,bot-top)
   g.fillStyle='rgba(255,255,255,.16)';g.fillRect(cx-w/2,top,w*.18,bot-top)
   g.fillStyle='#4b4f55';g.fillRect(cx-1.5,top,3,bot-top)
  }
  g.fillStyle='rgba(215,220,224,.55)';g.fillRect(0,y0+.12*PX,W,.34*PX);g.fillStyle='rgba(60,70,80,.45)';g.fillRect(0,y0+.46*PX,W,3)
  const dg=g.createLinearGradient(0,Hh-.8*PX,0,Hh);dg.addColorStop(0,'rgba(60,40,30,0)');dg.addColorStop(1,'rgba(60,40,30,.28)');g.fillStyle=dg;g.fillRect(0,Hh-.8*PX,W,.8*PX)
 })
}
const roofTex=canvasTex(256,256,(g,w,h)=>{
 const r=rng(11);g.fillStyle='#5b4338';g.fillRect(0,0,w,h)
 for(let y=0;y<h;y+=16)for(let x=-(y/16%2)*8;x<w;x+=16){g.fillStyle='rgb('+(78+r()*38|0)+','+(52+r()*24|0)+','+(42+r()*20|0)+')';g.fillRect(x+1,y+1,14,14);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x,y+14,16,2)}
},8,4)
const slate=lit(0xffffff,roofTex)
const sideWall=[lit(0xc9b09a),lit(0xd0bba5),lit(0xbfae9d)]
function building(x,z,a,w,h,col,o={}){
 const ca=Math.cos(a),sa=Math.sin(a),W=(u,v)=>[x+u*ca+v*sa,z-u*sa+v*ca]
 const seed=Math.round(Math.abs(x*13+z*7+w)),side=sideWall[seed%3]
 const fm=lit(0xffffff,facadeTex(w,h,{seed,base:o.base||'#'+col.toString(16).padStart(6,'0'),ground:o.ground||'#e4bba9',frame:o.frame||'#a9adb0',sill:'#cbc5bc',shutter:o.shutter,balcony:o.balcony}))
 let p=W(0,-2);box(side,p[0],h/2,p[1],w,h,3.98,a)
 p=W(0,.045);panel(fm,p[0],h/2,p[1],w,h,a)
 p=W(0,-2);box(chalk,p[0],h+.05,p[1],w+.5,.18,4.5,a)
 const rh=o.flat?0:2.3+(seed%3)*.35
 if(rh){
  const th=Math.atan2(rh,2.25),len=2.25/Math.cos(th)+.45
  for(const s of [1,-1]){p=W(0,-2+s*1.13);box(slate,p[0],h+rh/2+.12,p[1],w+.7,.14,len,a,s*th)}
  const tri=cache['tri'+rh]??=new T.ShapeGeometry(new T.Shape([new T.Vector2(-2.25,0),new T.Vector2(2.25,0),new T.Vector2(0,rh)]))
  for(const s of [-1,1]){p=W(s*(w/2+.02),-2);obj(tri,side,p[0],h+.14,p[1],1,1,1,a+H*s)}
  if(seed%2){p=W(w*.28,-2.4);box(side,p[0],h+rh*.72,p[1],.55,rh*.9,.55,a)}
 }
}

/* Trời âm u + đồi rừng quanh Waldshut (vòm trời bao quanh, không chạm tới vật thể) */
const skyTex=canvasTex(4096,1024,(g,w,h)=>{
 const r=rng(5),hz=h/2
 let gr=g.createLinearGradient(0,0,0,hz);gr.addColorStop(0,'#6f8fb5');gr.addColorStop(.45,'#a9c0d6');gr.addColorStop(.75,'#e2d6d2');gr.addColorStop(1,'#f4d9c4');g.fillStyle=gr;g.fillRect(0,0,w,hz)
 g.fillStyle='#7d8a86';g.fillRect(0,hz,w,hz)
 const sun=g.createRadialGradient(w*.62,hz-60,0,w*.62,hz-60,420);sun.addColorStop(0,'rgba(255,232,190,.9)');sun.addColorStop(.25,'rgba(255,214,170,.45)');sun.addColorStop(1,'rgba(255,214,170,0)');g.fillStyle=sun;g.fillRect(0,0,w,hz)
 for(let i=0;i<110;i++){const x=r()*w,y=30+r()*(hz*.6),rx=120+r()*320,ry=10+r()*26,warm=y>hz*.35;const q=g.createRadialGradient(x,y,0,x,y,rx);q.addColorStop(0,warm?'rgba(255,226,214,'+(.18+r()*.22)+')':'rgba(255,255,255,'+(.12+r()*.2)+')');q.addColorStop(1,'rgba(255,255,255,0)');g.save();g.translate(x,y);g.scale(1,ry/rx);g.translate(-x,-y);g.fillStyle=q;g.fillRect(x-rx,y-rx,rx*2,rx*2);g.restore()}
 const ridge=(base,amp,top,bot,mist,seed,trees,sharp)=>{
  const rr=rng(seed),ph=[rr()*6,rr()*6,rr()*6,rr()*6,rr()*6]
  const ys=[];for(let x=0;x<=w;x+=3){const t=x/w*2*Math.PI;let v=.5+.3*Math.sin(t*2+ph[0])+.22*Math.sin(t*5+ph[1])+.14*Math.sin(t*11+ph[2])+.08*Math.sin(t*23+ph[3])+.04*Math.sin(t*47+ph[4]);if(sharp)v=Math.abs(v-.5)*1.4+.12;let y=hz-base-amp*v;if(trees)y-=Math.abs(Math.sin(x*.7)*Math.sin(x*.23))*4.5;ys.push(y)}
  const lg=g.createLinearGradient(0,hz-base-amp,0,hz);lg.addColorStop(0,top);lg.addColorStop(1,bot)
  g.fillStyle=lg;g.beginPath();g.moveTo(0,hz+2);ys.forEach((y,k)=>g.lineTo(k*3,y));g.lineTo(w,hz+2);g.fill()
  const m=g.createLinearGradient(0,hz-base-amp,0,hz-base*.3);m.addColorStop(0,'rgba(240,228,224,0)');m.addColorStop(1,'rgba(240,228,224,'+mist+')');g.fillStyle=m;g.fillRect(0,hz-base-amp,w,base+amp)
 }
 ridge(95,150,'#9fb2cb','#c3cfdd',.45,1,false,true)
 ridge(60,115,'#8497b3','#b4c0cf',.5,2,false,true)
 ridge(32,92,'#6f8aa0','#a3b6c0',.55,3,true,false)
 ridge(12,70,'#587a78','#8aa59c',.5,4,true,false)
 ridge(0,48,'#3f6350','#6c8c73',.38,5,true,false)
 for(let k=0;k<3;k++){const y=hz-18-k*34,m=g.createLinearGradient(0,y-26,0,y+26);m.addColorStop(0,'rgba(255,240,232,0)');m.addColorStop(.5,'rgba(255,240,232,.34)');m.addColorStop(1,'rgba(255,240,232,0)');g.fillStyle=m;g.fillRect(0,y-26,w,52)}
})
const alpsTex=new T.CanvasTexture(photos[14]);alpsTex.colorSpace=T.SRGBColorSpace;alpsTex.anisotropy=8
const dome=new T.Mesh(new T.SphereGeometry(78,48,24),new T.MeshBasicMaterial({map:alpsTex,toneMapped:false,side:T.BackSide,depthWrite:false,fog:false}))
dome.rotation.y=2.4;dome.renderOrder=-10;dome.frustumCulled=false;scene.add(dome)

/* Đồi núi nhiều lớp quanh thị trấn (mô hình thật, nằm sau dãy nhà) */
function hillRing(R,top,h0,amp,seed,cTop,cBot){
 const rr=rng(seed),ph=[rr()*6,rr()*6,rr()*6,rr()*6,rr()*6],N=220,pos=[],col=[],idx=[],ct=new T.Color(cTop),cb=new T.Color(cBot)
 for(let i=0;i<=N;i++){
  const a=i/N*pi*2,v=.5+.3*Math.sin(a*2+ph[0])+.2*Math.sin(a*5+ph[1])+.12*Math.sin(a*11+ph[2])+.07*Math.sin(a*23+ph[3])+.03*Math.sin(a*61+ph[4])
  const hh=h0+amp*v+(Math.abs(Math.sin(i*1.7))*1.2)
  const x=Math.sin(a)*R,z=10+Math.cos(a)*R
  pos.push(x,-3,z,x,hh,z);col.push(cb.r,cb.g,cb.b,ct.r,ct.g,ct.b)
  if(i<N){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
 }
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));m.frustumCulled=false;scene.add(m)
}
/* Dãy nhà liền kề quán (Sora nằm trong dãy này) */
for(const [x,w,h,c,o] of [[-9.1,10,11.8,0xeed2bf,{ground:'#efe3d4',frame:'#f4f0e8'}],[-18.1,8,9,0xf0e8d6,{shutter:'#5a3b2c',frame:'#f4f0e8',ground:'#e7d9a8'}],[-26.1,8,12.4,0xe9dcc4,{balcony:1,shutter:'#5a3b2c',frame:'#f4f0e8',ground:'#efe8da'}],[-34.1,8,10.2,0xf1ead9,{shutter:'#5a3b2c',frame:'#f4f0e8',ground:'#e8c872'}],[-42.1,8,11,0xe6dccb,{shutter:'#5a3b2c',frame:'#f4f0e8',ground:'#efe8da'}]])building(x,6.04,0,w,h,c,o)
building(17,2,-H,20,10,0xeee6d3,{shutter:'#5a3b2c',frame:'#f4f0e8'});building(37,2,-H,20,12,0xf0e8d6,{frame:'#f4f0e8'});building(7,-10,0,20,8,0xe6e1d7,{})
const farGround=lit(0xffffff,canvasTex(512,512,(g,w,h)=>{const r=rng(9);g.fillStyle='#6b8a49';g.fillRect(0,0,w,h);for(let i=0;i<16000;i++){const v=r();g.fillStyle=v<.4?'rgba(108,142,76,'+(.25+r()*.3)+')':v<.7?'rgba(74,104,52,'+(.25+r()*.3)+')':'rgba(150,168,98,'+(.2+r()*.25)+')';g.fillRect(r()*w,r()*h,2+r()*3,2+r()*5)}},30,30))
farGround.transparent=true;farGround.depthWrite=false
{const a=document.createElement('canvas');a.width=a.height=256;const q=a.getContext('2d'),gr=q.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#fff');gr.addColorStop(.62,'#fff');gr.addColorStop(1,'#000');q.fillStyle=gr;q.fillRect(0,0,256,256);farGround.alphaMap=new T.CanvasTexture(a)}
panel(farGround,0,-.06,10,150,150,0,-H)
/* Xe đỗ trong phố (xe trắng như ảnh) */
function car(x,z,a,col){
 const ca=Math.cos(a),sa=Math.sin(a),at=(u,v)=>[x+u*ca+v*sa,z-u*sa+v*ca],body=lit(col),gl=lit(0x2b3540),tyre=lit(0x1a1a1a)
 let p=at(0,0);round(body,p[0],.66,p[1],1.82,.7,4.3,.22,a);p=at(0,-.2);round(body,p[0],1.18,p[1],1.66,.55,2.5,.2,a);round(gl,p[0],1.2,p[1],1.69,.4,2.3,.15,a)
 for(const u of [-.9,.9])for(const v of [-1.35,1.4]){p=at(u,v);obj(cylinder,tyre,p[0],.34,p[1],.34,.24,.34,a,0,H)}
 block(x,z,Math.abs(sa)*4.3+Math.abs(ca)*1.8,Math.abs(ca)*4.3+Math.abs(sa)*1.8);ao(x,0,z,2.6,5)
}
/* Cây lá rụng ven phố */
function tree(x,z,s=1){
 const bark=mat(0x4a3a2f,.9),leaf=[mat(0x6d7f3f,.9),mat(0x8a8a3d,.9),mat(0x5f7340,.9)]
 cyl(bark,x,1.4*s,z,.12*s,2.8*s)
 for(let i=0;i<9;i++)obj(ball,leaf[i%3],x+(rand()-.5)*2.2*s,3.4*s+rand()*2*s,z+(rand()-.5)*2.2*s,1.1*s,.9*s,1.1*s,rand()*3)
 block(x,z,.5,.5)
}

const PEACH='#d8ae94',TAN='#dcc0a2',CREAM='#ecdcc0',BUTTER='#e8d8a6',GREY='#cfc4b4',ROSE='#e3b9a8',SAND='#d9c7a8'

/* ---- Không gian phố: đường nhựa phía sau, phố ngang, dãy nhà xa, đồ phố thật, người đi bộ ---- */
const roadTex=canvasTex(512,512,(g,w,h)=>{const r=rng(3);g.fillStyle='#4a4b4f';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=60+r()*40|0;g.fillStyle='rgba('+v+','+v+','+(v+4)+','+(.25+r()*.4)+')';g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}
 g.fillStyle='#d9d6c8';for(let x=10;x<w;x+=170)g.fillRect(x,h/2-4,90,8)},10,1)
const curb=lit(0xb9b2a6),roadM=lit(0xffffff,roadTex)
panel(roadM,0,-.018,30,160,10,0,-H);panel(lit(0x8f8a82),0,-.017,34.2,160,3.4,0,-H);panel(lit(0x8f8a82),0,-.017,25.8,160,3.4,0,-H)
box(curb,0,.05,27.55,160,.12,.25);box(curb,0,.05,32.45,160,.12,.25)
panel(lit(0xffffff,texture(13,0,0,512,316,3,5)),20,-.014,21.2,8,5.2,0,-H)
if(M.street_lamp_01)for(const [x,z] of [[-3,9.4],[11.5,9.2],[-12.5,12.6],[2.5,17.4],[18,26.2],[-20,26.2]]){parent=scene;prop('street_lamp_01',x,0,z,3.85);block(x,z,.3,.3)}
if(M.fire_hydrant){parent=scene;prop('fire_hydrant',-6.9,0,6.55,.8,.4);block(-6.9,6.55,.3,.3)}
if(M.metal_trash_can){parent=scene;prop('metal_trash_can',-4.55,0,6.6,.85,.2);block(-4.55,6.6,.5,.5)}
function person(x,z,col,ry=0,sc=1){
 const skin=mat(0xd8a98a,.7),top=mat(col,.8),pants=mat(0x2a2d3a,.8)
 for(const d of [-1,1])cyl(pants,x+d*.09*Math.cos(ry),.43*sc,z-d*.09*Math.sin(ry),.065*sc,.86*sc)
 round(top,x,1.2*sc,z,.4*sc,.62*sc,.22*sc,.08,ry);obj(ball,skin,x,1.64*sc,z,.105*sc,.12*sc,.105*sc)
 obj(ball,mat(0x2a1c14,.9),x,1.68*sc,z,.108*sc,.1*sc,.108*sc);ao(x,0,z,.7,.7);block(x,z,.3,.3)}
for(let [x,z] of [[9,7.9],[-6,8.4],[6,16],[-8,16]]){
cyl(iron,x,1.8,z,.055,3.6);cyl(iron,x,.28,z,.14,.56);cyl(iron,x,.052,z,.24,.1);box(white,x,3.37,z,.36,.55,.36)
for(let i of [-1,1])for(let j of [-1,1])box(iron,x+i*.18,3.37,z+j*.18,.032,.58,.032)
obj(new T.ConeGeometry(.42,.27,4),iron,x,3.79,z,1,1,1,.785);box(iron,x,3.08,z,.47,.06,.47);block(x,z,.38,.38);ao(x,0,z,1,1)}
for(let x of [-12,12]){
cyl(trim,x,.31,15,.56,.64)
if(!M.island_tree_02){cyl(legs,x,2,15,.104,3.63);for(let i=0;i<32;i++)obj(ball,ivy,x+rand()*2-1,3+rand()*2,14+rand()*2,.77,.94,.76,rand()*3)}
ao(x,0,15,4,4);block(x,15,1.1,1.1)}
parent=scene
if(M.island_tree_02){for(const x of [-12,12])prop('island_tree_02',x,.6,15,5.6,x)}
building(27,15,-H,14,10,0xf2ead8,{shutter:'#5a3b2c',balcony:1,frame:'#f4f0e8',ground:'#efe8da'});building(27,29,-H,14,9,0xf4eee2,{shutter:'#5a3b2c',frame:'#f4f0e8'})
building(0,56,pi,60,13,0xf0eee8,{frame:'#8e949a'})
for(const [x,z,r] of [[-6,10.5,pi],[6.5,10.5,pi],[-3,19,0],[3,19,0],[-14,10,pi],[14,12,pi]])prop('painted_wooden_bench',x,0,z,.85,r)
const walkers=[]
if(PEOPLE.man){const src=PEOPLE.man
 for(const [ax,az,bx,bz,sp,sc] of []){
  const g=SU.clone(src.scene),w=new T.Group,inner=new T.Group
  inner.add(g);w.add(inner);scene.add(w);const mx=new T.AnimationMixer(g);mx.clipAction(src.animations[0]).play();mx.update(.3);w.updateMatrixWorld(true)
  const b=new T.Box3().setFromObject(w,true);w.scale.setScalar(1.74*sc/(b.max.y-b.min.y));inner.position.y=-b.min.y;mx.update(Math.random()*2)
  walkers.push({w,mx,ax,az,bx,bz,sp,t:Math.random(),dir:1,len:Math.hypot(bx-ax,bz-az),inner})}}
if(PEOPLE.woman){const src=PEOPLE.woman
 for(const [x,z,ry,tm,sc] of []){
  const g=SU.clone(src.scene),w=new T.Group,inner=new T.Group
  inner.add(g);w.add(inner);scene.add(w);const mx=new T.AnimationMixer(g);mx.clipAction(src.animations[0]).play();mx.setTime(tm);w.updateMatrixWorld(true)
  const b=new T.Box3().setFromObject(w,true);w.scale.setScalar(1.68*sc/(b.max.y-b.min.y));inner.position.y=-b.min.y
  w.position.set(x,0,z);w.rotation.y=ry}}
function stepWalkers(dt){for(const q of walkers){q.mx.update(dt*q.sp*.9);q.t+=q.dir*dt*q.sp*.9/q.len;if(q.t>1){q.t=1;q.dir=-1}if(q.t<0){q.t=0;q.dir=1}
 const x=q.ax+(q.bx-q.ax)*q.t,z=q.az+(q.bz-q.az)*q.t;q.w.position.set(x,0,z);q.w.rotation.y=Math.atan2(q.bx-q.ax,q.bz-q.az)*(q.dir>0?1:-1)+(q.dir>0?0:pi)}}
for(const [n,x,z,h,r] of [['fir_sapling',-17,12.5,4.6,0],['fir_sapling',17.5,12,5,1],['pine_sapling_small',-21,17,5.2,2],['pine_sapling_small',21,18,4.8,3],['fir_sapling',-26,11,5.4,4],['fir_sapling',26,12,5,5],['pine_sapling_small',-8,22,4.5,6],['pine_sapling_small',9,23,4.7,7]])prop(n,x,0,z,h,r)
for(let [g,m,p,list] of batches.values()){let a=new T.InstancedMesh(g,m,list.length);list.forEach((v,i)=>{v.updateMatrix();a.setMatrixAt(i,v.matrix)});p.add(a)}
batches.clear()
let overhead=false,yaw=0,pitch=0,radius=15,keys={},drag=null,dirty=true
function resize(){r.setPixelRatio(Math.min(devicePixelRatio,innerWidth<800?1.25:1.55));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.86?84:66;cam.updateProjectionMatrix();dirty=true}
onresize=resize;resize()
let walking=false,elapsed=0
const route=[[0,1.31,12.65,0,.127],[3,1.31,8.25,0,.03],[5,1.31,5.36,.34,-.06],[6.3,.32,4.47,.76,-.09],[8.4,.31,2.52,.62,-.09],[10,.31,.98,0,-.14],[11.5,.31,-.68,0,.008],[14,.31,-2.36,.17,-.07]]
function stopWalk(){if(walking||paused){walking=paused=false;translate()}}
walk.disabled=false;walk.onclick=()=>{if(walking){paused=true;walking=false}else{if(!paused){select(4);elapsed=0}paused=false;walking=true}translate()}
function eye(x,z){return 1.54+(x>4&&z<7.5?Math.min(.55,Math.max(0,(7.5-z)*.43)):T.MathUtils.clamp((.48-z)*.48,0,.32))}
function select(i,top=false){
flight=null;wantBook=false
leave(false)
stopWalk()
index=i;overhead=top;roof.visible=!top;pad.hidden=top;pad.style.display=top?'none':'grid'
translate()
let [,,x,z,a,b]=views[i];cam.position.set(x,eye(x,z),z);yaw=top?-.28:a;pitch=top?-1.17:b;radius=cam.aspect<.8?18:15
document.querySelectorAll('nav button').forEach((el,j)=>el.classList.toggle('on',j===i&&!top));dirty=true}
function goView(i){
 if(overhead||seated||reader.open||dialog.open)return select(i)
 if(flight&&!marker.visible)return
 flight=null;marker.visible=false;wantBook=false;stopWalk();keys={}
 const [,,gx,gz,gy,gp]=views[i],p=cam.position,legs=[];let px=p.x,pz=p.z
 for(const [x,z] of route2(p.x,p.z,gx,gz)){
  const d=Math.hypot(x-px,z-pz);if(d<.05)continue
  legs.push({x,z,y:eye(x,z),yaw:Math.atan2(-(x-px),-(z-pz)),pitch:-.06,ms:Math.min(7000,Math.max(700,d/1.9*1000)),walk:true});px=x;pz=z
 }
 if(Math.hypot(gx-px,gz-pz)>.05)legs.push({x:gx,y:eye(gx,gz),z:gz,yaw:gy,pitch:gp,ms:900,walk:true})
 else legs.push({x:gx,y:eye(gx,gz),z:gz,yaw:gy,pitch:gp,ms:900})
 index=i;document.querySelectorAll('nav button').forEach((el,j)=>el.classList.toggle('on',j===i))
 fly(legs)
}
views.forEach(([name,n],i)=>{let b=document.createElement('button');b.innerHTML='<img alt="" src="'+n+'.webp">'+name;b.onclick=()=>goView(i);$('nav').append(b)})
let seated=null,origin=null,press=null,pageNo=1,zoomLevel=1
/* ---- Camera bay: đi tới bàn, ngồi xuống, kéo gần vào menu ---- */
let flight=null,wantBook=false
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const wrapAng=(a,b)=>((b-a+pi)%(2*pi)+2*pi)%(2*pi)-pi
function fly(legs,done){
 flight={legs:legs.map(l=>({...l,ms:reduced()?60:l.ms})),k:0,t0:0,from:{x:cam.position.x,y:cam.position.y,z:cam.position.z,yaw,pitch},done}
 dirty=true
}
function stepFlight(t){
 const f=flight,l=f.legs[f.k],n=f.legs.length,F=f.from
 if(!f.t0)f.t0=t
 const u=Math.min(1,(t-f.t0)/l.ms),sm=u*u*(3-2*u)
 const e=n===1?sm:f.k===0?u*(2-u)*u:f.k===n-1?1-(1-u)*(1-u):u
 cam.position.set(F.x+(l.x-F.x)*e,F.y+(l.y-F.y)*e+(l.walk?.011*Math.sin(t/105):0),F.z+(l.z-F.z)*e)
 yaw=F.yaw+wrapAng(F.yaw,l.yaw)*sm;pitch=F.pitch+(l.pitch-F.pitch)*sm
 dirty=true
 if(u>=1){
  yaw=F.yaw+wrapAng(F.yaw,l.yaw);pitch=l.pitch;cam.position.set(l.x,l.y,l.z)
  f.from={x:l.x,y:l.y,z:l.z,yaw,pitch};f.k++;f.t0=0
  if(f.k>=n){flight=null;f.done&&f.done()}
 }
}
function route2(sx,sz,gx,gz){
 const S=.2,K=(i,j)=>i+','+j,ci=v=>Math.round(v/S)
 const clear=(ax,az,bx,bz)=>{const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/.1));for(let i=1;i<=n;i++)if(!free(ax+(bx-ax)*i/n,az+(bz-az)*i/n))return false;return true}
 if(clear(sx,sz,gx,gz))return [[gx,gz]]
 const si=ci(sx),sj=ci(sz),gi=ci(gx),gj=ci(gz)
 const open=new Map([[K(si,sj),{i:si,j:sj,g:0,f:0,p:null}]]),seen=new Set()
 let best=null
 while(open.size&&seen.size<12000){
  let cur=null;for(const nd of open.values())if(!cur||nd.f<cur.f)cur=nd
  open.delete(K(cur.i,cur.j));seen.add(K(cur.i,cur.j))
  if(Math.abs(cur.i-gi)<=1&&Math.abs(cur.j-gj)<=1){best=cur;break}
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
   if(!di&&!dj)continue
   const i=cur.i+di,j=cur.j+dj,k=K(i,j)
   if(seen.has(k)||!free(i*S,j*S))continue
   const g=cur.g+Math.hypot(di,dj),old=open.get(k)
   if(!old||g<old.g)open.set(k,{i,j,g,f:g+Math.hypot(i-gi,j-gj),p:cur})
  }}
 if(!best)return [[gx,gz]]
 const pts=[];for(let nd=best;nd;nd=nd.p)pts.unshift([nd.i*S,nd.j*S])
 const out=[];let a=[sx,sz],idx=0
 while(idx<pts.length){
  let far=idx;for(let k=pts.length-1;k>idx;k--)if(clear(a[0],a[1],pts[k][0],pts[k][1])){far=k;break}
  out.push(pts[far]);a=pts[far];idx=far+1
 }
 out.push([gx,gz]);return out
}
/* Góc ngồi đẹp nhất: mắt ngang tầm người ngồi, nhìn xuống mặt bàn, thấy cả phòng phía sau. */
const seatPose=t=>t.dir<0?({x:t.x-.04,y:t.base+1.18,z:t.z-.62,yaw:pi+.05,pitch:-.2}):({x:t.x+.04,y:t.base+(t.wide?1.3:1.2),z:t.z+.7,yaw:t.wide?.02:.1,pitch:t.wide?-.1:-.36})
function sitDown(t){
 const p=cam.position,legs=[]
 let goal=[t.x,t.z+.95]
 if(t.dir<0){for(const dx of [-1.15,1.15,-1.35,1.35,-1.6,1.6])if(free(t.tx+dx,t.tz-.1)){goal=[t.tx+dx,t.tz-.1];break}}
 else find:for(const dz of [.95,1.15,1.4,1.7,2.1])for(const dx of [0,.35,-.35,.7,-.7,1.05,-1.05])if(free(t.x+dx,t.z+dz)){goal=[t.x+dx,t.z+dz];break find}
 let px=p.x,pz=p.z
 for(const [x,z] of route2(p.x,p.z,goal[0],goal[1])){
  const d=Math.hypot(x-px,z-pz);if(d<.05)continue
  legs.push({x,z,y:eye(x,z),yaw:Math.atan2(-(x-px),-(z-pz)),pitch:-.06,ms:Math.min(5200,Math.max(800,d/1.15*1000)),walk:true});px=x;pz=z
 }
 legs.push({...seatPose(t),ms:1700})
 fly(legs,()=>{if(wantBook){wantBook=false;openBook()}})
}
const seat2=$('#seat2'),reader=$('#reader'),sitBtn=$('#sitBtn'),menuBtn=$('#menuBtn'),jump=$('#jump')
const blocked=()=>dialog.open||reader.open||flight
const sections={1:['Titel','Bìa'],7:['Hauptgerichte','Món chính'],14:['Desserts','Tráng miệng'],15:['Sushi','Sushi'],32:['Getränke','Đồ uống']}
for(let k=1;k<=40;k+=2)jump.add(new Option(k+"–"+(k+1),String(k)))
function labels(){
 sitBtn.textContent=seated?tr('Aufstehen','Đứng dậy'):tr('Platz nehmen','Ngồi vào bàn')
 seat2.hidden=!seated||seated.out;seat2.textContent=seated&&seated.wide?tr('Platz am Fenster','Góc nhìn ra ngoài'):tr('Blick in den Gastraum','Góc nhìn cả quán')
 menuBtn.textContent=tr('Speisekarte','Mở menu')
 $('#dismiss').textContent=tr('Schließen','Đóng')
 $('#bookTitle').textContent=tr('Speisekarte','Thực đơn')
 $('#before').ariaLabel=tr('Vorherige Seite','Trang trước')
 $('#after').ariaLabel=tr('Nächste Seite','Trang sau')
 $('#zoom').ariaLabel=tr('Zoom ändern','Đổi độ phóng đại')
 jump.ariaLabel=tr('Seite','Trang')
 for(const [k,v] of Object.entries(sections))jump.options[Math.floor((k-1)/2)].text=(k%2?k:k-1)+"–"+(k%2?Number(k)+1:k)+" · "+tr(...v)
 if(seated)tip.textContent=tr('Zum Öffnen auf die Karte tippen','Chạm vào cuốn menu trên bàn để mở')
}
function leave(restore){
 if(!seated)return
 const o=origin
 if(restore)index=o.index
 seated=null;tip.textContent=tr("Ziehen zum Umsehen · WASD oder ↑ ↓ zum Gehen","Kéo để nhìn quanh · WASD hoặc ↑ ↓ để di chuyển");keys={};document.body.classList.remove('seated');dirty=true;translate()
 if(restore)fly([{x:o.pos.x,y:o.pos.y,z:o.pos.z,yaw:o.yaw,pitch:o.pitch,ms:1500}])
}
function takeSeat(t){
 stopWalk();keys={}
 if(overhead)select(index)
 if(!seated)origin={pos:cam.position.clone(),yaw,pitch,index}
 seated=t;document.body.classList.add('seated')
 dirty=true;translate();sitDown(t)
}
seat2.onclick=()=>{
 if(flight||!seated)return
 const want=seated.wide?tables.find(t=>t.best):tables.find(t=>t.wide)
 if(!want)return
 const o=origin;leave(false);takeSeat(want);origin=o
}
sitBtn.onclick=()=>{
 if(flight)return
 if(seated)return leave(true)
 if(overhead)select(index)
 const p=cam.position
 const dist=t=>Math.hypot(p.x-t.x,p.z-t.z)
 const options=tables.filter(t=>p.x>4&&p.z<6.2?t.x>4:p.z>6.2?t.out&&! (t.x>4):!t.out)
 takeSeat(options.find(t=>t.best)||options.sort((a,b)=>dist(a)-dist(b))[0]||tables[0])
}
const book=$('#codexBook'),stage=$('#desk'),wing=$('#wing'),left=$('#verso'),right=$('#recto')
let spread=0,busy=false,panX=0,panY=0
const coverURL=coverMat.map.image.toDataURL('image/jpeg',.94)
const src=n=>'./menu/'+n+'.webp'
const segments=Array.from({length:18},(_,i)=>{
 const s=document.createElement('div')
 s.className='strip';s.innerHTML='<i></i><i></i>'
 wing.append(s);return s
})
function aimPose(){
 const distance=Math.max(.553,.385/(cam.aspect*Math.tan(cam.fov*pi/360))),p=-1.07
 return {x:seated.x,y:seated.y+.0246-distance*Math.sin(p),z:seated.z+(seated.dir||1)*(-.064+distance*Math.cos(p)),yaw:seated.dir<0?pi:0,pitch:p}
}
function aim(){
 const a=aimPose()
 pitch=a.pitch;yaw=a.yaw
 cam.position.set(a.x,a.y,a.z)
 dirty=true
}
function matchDesk(){
 if(!reader.open)return
 const focal=innerHeight/2/Math.tan(cam.fov*pi/360)
 const d=cam.position.y-seated.y-.0246,dz=(cam.position.z-seated.z)*(seated.dir||1)
 const distance=dz*Math.cos(pitch)-d*Math.sin(pitch),scale=focal/distance/1000
 const offset=(d*Math.cos(pitch)+dz*Math.sin(pitch))*scale*1000
 stage.style.perspective=distance*1000*scale+'px'
 book.style.transform='translateY('+offset+'px) rotateX('+(H+pitch)+'rad) scale3d('+[scale,scale,scale].join(',')+')'
}
const flat=$('#flat'),flatBox=$('#flatBox'),flatImgs=flatBox.querySelectorAll('img'),RATIO=612.28/858.9
function flatSet(){flatImgs[0].src=src(2*spread+1);flatImgs[1].src=src(2*spread+2)}
function flatPlace(){
 const h1=Math.min(innerHeight-130,innerWidth*.98/(2*RATIO)),h=zoomLevel===2?h1:h1*2.1,w=h*RATIO
 flatBox.style.width=2*w+'px';flatBox.style.height=h+'px';flatBox.style.marginLeft=-w+'px';flatBox.style.marginTop=-h/2+'px'
 for(const im of flatImgs){im.style.width=w+'px';im.style.height=h+'px'}
 const limX=Math.max(0,w-innerWidth/2+24),limY=Math.max(0,h/2-innerHeight/2+70)
 panX=T.MathUtils.clamp(panX,-limX,limX);panY=T.MathUtils.clamp(panY,-limY,limY)
 flatBox.style.transform='translate('+panX+'px,'+panY+'px)'
}
function zoomTo(z){
 if(z!==zoomLevel&&z>1)panX=panY=0
 zoomLevel=z
 if(z===1){
  panX=panY=0;flat.hidden=true
  for(let el of [stage,c])el.style.transform='translate(0px,0px) scale(1)'
 }else{
  flatSet();flatPlace();flat.hidden=false
 }
 $('#zoom').textContent=z===3?'−':z===1?'＋':'＋＋'
}
let fgrab=null
flat.onpointerdown=e=>{fgrab=[e.clientX,e.clientY,panX,panY];flat.setPointerCapture(e.pointerId)}
flat.onpointermove=e=>{if(fgrab){panX=fgrab[2]+e.clientX-fgrab[0];panY=fgrab[3]+e.clientY-fgrab[1];flatPlace()}}
flat.onpointerup=flat.onpointercancel=()=>fgrab=null
function controls(){
 jump.value=String(spread*2+1)
 $('#before').disabled=busy||spread===0;$('#after').disabled=busy||spread===19
 jump.disabled=busy;$('#dismiss').disabled=busy
 $('#folio').textContent=(spread*2+1)+'–'+(spread*2+2)+' / 40'
}
function pair(n){
 left.style.backgroundImage='url('+src(2*n+1)+')'
 right.style.backgroundImage='url('+src(2*n+2)+')'
}
function bend(f,rigid){
 let x=0,z=0
 for(let i=0;i<18;i++){
 const a=pi*f+(rigid?0:.61*Math.sin(pi*f)*(i/17-.45))
 const el=segments[i]
 el.style.transform='translate3d('+x+'px,0,'+z+'px) rotateY('+(-a)+'rad)'
 x+=224/18*Math.cos(a);z+=224/18*Math.sin(a)
 }
}
function surfaces(front,back,rigid){
 segments.forEach((s,i)=>{
 for(let j=0;j<2;j++){
 let el=s.children[j]
 el.style.backgroundImage='url("'+(j?back:front)+'")'
 el.style.backgroundPosition=-(j?17-i:i)*224/18+'px 0'
 }
 })
}
async function turn(n,mode='paper'){
 if(busy||n<0||n>19)return
 if(zoomLevel>1&&mode==='paper'){spread=n;pageNo=2*n+1;pair(n);controls();flatSet();for(let k of [n*2,n*2+3])if(k>=1&&k<=40)(new Image()).src=src(k);return}
 const cover=mode!=='paper',forward=cover?mode==='open':n>spread
 busy=true;controls()
 const target=[src(2*n+1),src(2*n+2)]
 try{
 await Promise.all(target.map(async url=>{let im=new Image;im.src=url;await im.decode()}))
 }catch{busy=false;controls();$('#folio').textContent=tr('Ladefehler','Lỗi tải trang');return}
 if(cover){
 pair(n);left.style.visibility='hidden'
 surfaces(coverURL,target[0],true)
 }else if(forward){
 surfaces(src(2*spread+2),target[0]);right.style.backgroundImage='url('+target[1]+')'
 }else{
 surfaces(target[1],src(2*spread+1));left.style.backgroundImage='url('+target[0]+')'
 }
 wing.hidden=false
 let startTime
 function step(t){
 startTime??=t
 const u=Math.min(1,(t-startTime)/(matchMedia('(prefers-reduced-motion: reduce)').matches?80:cover?1050:840))
 const f=.5-.5*Math.cos(pi*u),v=forward?f:1-f
 bend(v,cover)
 if(cover)book.style.setProperty('--shift',(-112*(1-v))+'px')
 book.style.setProperty('--shadow',String(.48*Math.sin(pi*v)))
 if(u<1)return requestAnimationFrame(step)
 spread=n;pageNo=2*n+1;busy=false;wing.hidden=true;pair(n);left.style.visibility='visible';controls()
 if(mode==='close'){
 reader.open=false;reader.hidden=true;seated.shell.visible=true;document.body.classList.remove('reading');dirty=true;zoomTo(1);fly([{...seatPose(seated),ms:1300}])
 }else for(let k of [n*2,n*2+3])if(k>=1&&k<=40)(new Image()).src=src(k)
 }
 requestAnimationFrame(step)
}
function openBook(){
 if(reader.open)return
 if(flight){wantBook=true;return}
 if(!seated){wantBook=true;sitBtn.click();return}
 keys={};drag=null
 fly([{...aimPose(),ms:1250}],showBook)
}
function showBook(){
 wantBook=false;aim();seated.shell.visible=false
 document.body.classList.add('reading');reader.open=true;reader.hidden=false
 matchDesk();zoomTo(1);book.style.setProperty('--shift','-112px')
 left.style.visibility='hidden';wing.hidden=false;surfaces(coverURL,src(1));bend(0,true)
 turn(Math.floor((pageNo-1)/2),'open')
}
menuBtn.onclick=openBook
$('#dismiss').onclick=()=>{if(!busy){zoomTo(1);turn(spread,'close')}}
$('#after').onclick=()=>turn(spread+1)
$('#before').onclick=()=>turn(spread-1)
jump.onchange=()=>turn(Math.floor((Number(jump.value)-1)/2))
$('#zoom').onclick=()=>zoomTo(zoomLevel%3+1)
addEventListener('resize',()=>{if(reader.open){aim();matchDesk();zoomTo(1)}})
addEventListener('keydown',e=>{
 if(!reader.open||e.target===jump&&e.key!=='Escape')return
 if(e.key==='Escape')$('#dismiss').click()
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();turn(spread+(e.key==='ArrowRight'?1:-1))}
})
let grab
stage.onpointerdown=e=>{grab=[e.clientX,e.clientY,panX,panY];stage.setPointerCapture(e.pointerId)}
stage.onpointermove=e=>{if(grab&&zoomLevel>1){panX=grab[2]+e.clientX-grab[0];panY=grab[3]+e.clientY-grab[1];zoomTo(zoomLevel)}}
stage.onpointerup=e=>{
 if(!grab)return
 let dx=e.clientX-grab[0],dy=e.clientY-grab[1];grab=null
 if(zoomLevel>1&&Math.hypot(dx,dy)>6)return
 if(Math.abs(dx)>35)turn(spread+(dx<0?1:-1))
 else if(Math.abs(dy)<8)turn(spread+(e.clientX>innerWidth/2+panX?1:-1))
}
stage.onpointercancel=()=>grab=null
const hoverRay=new T.Raycaster()
function tableAt(cx,cy){
 cam.updateMatrixWorld()
 hoverRay.setFromCamera({x:cx/innerWidth*2-1,y:1-cy/innerHeight*2},cam)
 let best=null,bd=1e9
 for(const t of tables){
  const hit=hoverRay.ray.intersectPlane(new T.Plane(new V(0,1,0),-t.top),new V())
  if(!hit)continue
  const d=hit.distanceTo(cam.position)
  if(hit.clone().sub(cam.position).dot(hoverRay.ray.direction)<0||d>30||d>=bd)continue
  const inside=t.out?Math.hypot(hit.x-t.tx,hit.z-t.tz)<.5:Math.abs(hit.x-t.tx)<t.tw/2+.03&&Math.abs(hit.z-t.tz)<.43
  if(inside){best=t;bd=d}
 }
 return best
}
const glowMat=new T.MeshBasicMaterial({color:0xffc861,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
const glowRect=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-H),glowMat),glowRing=new T.Mesh(new T.CircleGeometry(.5,40).rotateX(-H),glowMat)
for(const g of [glowRect,glowRing]){g.visible=false;g.renderOrder=15;scene.add(g)}
let hovered=null
function setHover(t){
 if(t===hovered)return
 hovered=t;glowRect.visible=glowRing.visible=false
 c.style.cursor=t?'pointer':''
 if(!t)return
 if(t.out){glowRing.position.set(t.tx,t.top+.012,t.tz);glowRing.scale.set(1.06,1,1.06);glowRing.visible=true}
 else{glowRect.position.set(t.tx,t.top+.012,t.tz);glowRect.scale.set(t.tw+.06,1,.84);glowRect.visible=true}
 dirty=true
}
setInterval(()=>{if(hovered){glowMat.opacity=.62+.24*Math.sin(performance.now()/260);dirty=true}},60)
c.addEventListener('pointermove',e=>{if(drag||flight||overhead||reader.open||dialog.open||e.pointerType==='touch')return;const t=tableAt(e.clientX,e.clientY);setHover(t&&t!==seated?t:null)})
c.addEventListener('pointerleave',()=>setHover(null))
c.onpointerup=e=>{
 if(!press||overhead||Math.hypot(press[0]-e.clientX,press[1]-e.clientY)>7)return
 const ray=new T.Raycaster()
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 {const t=tableAt(e.clientX,e.clientY)
 if(t){
  setHover(null)
  if(seated===t){openBook();return}
  if(flight&&!marker.visible)return
  if(flight){flight=null;marker.visible=false}
  if(seated){const o=origin;leave(false);takeSeat(t);origin=o}else takeSeat(t)
  return
 }}
 if(seated||blocked())return
 const gy=cam.position.y>1?0:0,pt=new V
 for(const fy of [.32,0]){
  if(!ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-fy),pt))continue
  if(pt.distanceTo(cam.position)>40||pt.clone().sub(cam.position).dot(ray.ray.direction)<0)continue
  if(fy===0&&pt.z<-.2)continue
  if(fy===.32&&pt.z>=0)continue
  return goTo(pt.x,pt.z)
 }
}
const marker=new T.Mesh(new T.RingGeometry(.14,.21,40).rotateX(-H),new T.MeshBasicMaterial({color:0xffe0a8,transparent:true,opacity:.95,depthTest:false,side:T.DoubleSide}))
marker.renderOrder=20;marker.visible=false;scene.add(marker)
function goTo(gx,gz){
 stopWalk();keys={}
 let best=null
 if(free(gx,gz))best=[gx,gz]
 else for(let r=.25;r<=1.6&&!best;r+=.25)for(let k=0;k<16;k++){const x=gx+r*Math.cos(k*pi/8),z=gz+r*Math.sin(k*pi/8);if(free(x,z)){best=[x,z];break}}
 if(!best)return
 const p=cam.position,legs=[];let px=p.x,pz=p.z
 for(const [x,z] of route2(p.x,p.z,best[0],best[1])){
  const d=Math.hypot(x-px,z-pz);if(d<.05)continue
  legs.push({x,z,y:eye(x,z),yaw:Math.atan2(-(x-px),-(z-pz)),pitch:Math.max(-.2,Math.min(.1,pitch*.6-.02)),ms:Math.min(6500,Math.max(700,d/1.7*1000)),walk:true});px=x;pz=z
 }
 if(!legs.length)return
 marker.position.set(best[0],(best[1]<0?.32:0)+.012,best[1]);marker.visible=true
 fly(legs,()=>{marker.visible=false})
}

let saved
mapBtn.onclick=()=>{
if(!overhead){saved=[cam.position.clone(),yaw,pitch];select(index,true)}
else {select(index);cam.position.copy(saved[0]);yaw=saved[1];pitch=saved[2]}}
const start=['lobby','bar','dining','sakura','street','terrace','promenade'].indexOf(params.get('view'))
select(start<0?4:start)
if(params.get('seat')==='1')sitBtn.click()
if(params.get('menu')){pageNo=Math.min(40,Math.max(1,parseInt(params.get('menu'))||1));openBook()}
else if(!seated&&params.get('tour')==='1'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)walk.click()
c.onpointerdown=e=>{if(flight){if(!marker.visible)return;flight=null;marker.visible=false}stopWalk();press=[e.clientX,e.clientY];drag=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.005;pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.005,-1.54,overhead?-.42:1.39);drag=[e.clientX,e.clientY];dirty=true}
c.onlostpointercapture=()=>drag=null
onkeydown=e=>{if(!blocked()){if(e.code.startsWith('Arrow'))e.preventDefault();keys[e.code]=1}};onkeyup=e=>keys[e.code]=0;onblur=()=>keys={}
for(let [el,key] of [[up,'KeyW'],[down,'KeyS']]){el.onpointerdown=e=>{keys[key]=1;el.setPointerCapture(e.pointerId)};el.onlostpointercapture=()=>keys[key]=0}
function free(x,z){
if(z< -5.73||z>17||Math.abs(x)>13||z<6.23&&(x< -3.77||x>3.77&&x<4.4||x>8.26)||x>4&&z<7.52&&(x>8.26||z>6&&x<6.35)||x<4&&Math.abs(z-6)<.23&&(x<.91||x>1.75))return false
return !obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)}
function move(a,b){if(seated||blocked())return;stopWalk();if(overhead){radius=T.MathUtils.clamp(radius-a,7,27);dirty=true;return}
let p=cam.position,x=p.x-a*Math.sin(yaw)+b*Math.cos(yaw),z=p.z-a*Math.cos(yaw)-b*Math.sin(yaw)
if(free(x,p.z))p.x=x;if(free(p.x,z))p.z=z;p.y=eye(p.x,p.z);dirty=true}
c.onwheel=e=>{if(window===window.parent||document.fullscreenElement){e.preventDefault();move(-Math.sign(e.deltaY)*(overhead?.7:.145),0)}}
let last=0
function frame(t){let dt=Math.min(.13,(t-last)/1000)*1.85;last=t
if(flight)stepFlight(t)
if(typeof stepWalkers==='function')stepWalkers(dt)
if(!blocked()&&(keys.ArrowLeft||keys.ArrowRight)){stopWalk();yaw+=dt*((keys.ArrowLeft||0)-(keys.ArrowRight||0));dirty=true}
let a=(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0),b=(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)
if((a||b)&&!blocked())move(dt*a,dt*b)
if(walking&&!blocked()&&!document.hidden){
elapsed=Math.min(14,elapsed+Math.min(.48,(t-(frame.time||t))/1000))
let i=1;while(route[i][0]<elapsed)i++
let a=route[i-1],b=route[i],f=(elapsed-a[0])/(b[0]-a[0]),mix=(k,u=f)=>a[k]+(b[k]-a[k])*u,s=f*f*(3-2*f)
let x=mix(1),z=mix(2);cam.position.set(x,eye(x,z)+.011*Math.sin(elapsed*10),z);yaw=mix(3,s);pitch=mix(4,s);dirty=true
if(elapsed>=14)stopWalk()}
progressBar.style.transform="scaleX("+((walking||paused)?elapsed/14:0)+")";frame.time=t
if(r.cpu){let fast=!!(walking||a||b||drag)
if(fast!==r.fast){r.fast=fast;resize()}}
if(dirty){let p=cam.position;dome.position.set(p.x,-3.7,p.z);door.position.x=overhead?0:-1.22*T.MathUtils.smoothstep(2.2-Math.hypot(p.x-1.31,p.z-6),0,1.48)
if(!overhead&&!seated){let j=p.z>6.2?(p.x>4?5:4):p.x>4?5:p.z<0?2:p.x>1.8?3:yaw>.48?1:0
if(j!==index){index=j;document.querySelectorAll('nav button').forEach((el,k)=>el.classList.toggle('on',j===k))}}
cam.rotation.set(pitch,yaw,0,'YXZ');if(overhead)cam.position.set(0,0,radius).applyQuaternion(cam.quaternion).add(new V(0,.66,.91));r.render(scene,cam);dirty=false;if($('#status').textContent){$('#status').textContent='';document.body.classList.add('ready');$('nav button.on')?.scrollIntoView({inline:'center',block:'nearest'})}}
requestAnimationFrame(frame)}
requestAnimationFrame(frame)
function software(){
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})
let W,Y,F,depth,buf,out,parts=[],lights=[]
function bake(){
scene.updateMatrixWorld()
scene.traverse(o=>{if(o.isPointLight)lights.push(o)})
scene.traverse(o=>{
if(!o.isInstancedMesh)return
let g=o.geometry,m=o.material,ix=g.index?.array,{position:p,normal:n,uv}=g.attributes,cl=m.color.clone().convertLinearToSRGB(),img=m.map?.image
if(img&&!m.raw)m.raw=img.getContext('2d').getImageData(0,0,img.width,img.height).data
for(let j=0;j<o.count;j++){
let M=new T.Matrix4();o.getMatrixAt(j,M)
let B=new T.Matrix3().getNormalMatrix(M),data=new Float32Array(p.count*8),v=new V,nm=new V,l=new V
for(let i=0;i<p.count;i++){
v.fromBufferAttribute(p,i).applyMatrix4(M);nm.fromBufferAttribute(n,i).applyMatrix3(B).normalize()
let u=1,h=1,b=1
if(!m.isMeshBasicMaterial){
u=.62+.18*nm.y;h=u*.93;b=u*.89
for(let a of lights){l.subVectors(a.position,v);let d=l.length();if(d>a.distance)continue
let f=Math.max(0,l.dot(nm)/d)*Math.min(.83,a.intensity/(d*d+1)*.34)*(1-d/a.distance)
u+=f;h+=f*.78;b+=f*.57}
if(m.metalness>.3){let f=.28*Math.pow(Math.sin(nm.x*6+nm.z*4+v.x*.9+v.z*1.6),8);u+=f;h+=f;b+=f}
}
data.set([v.x,v.y,v.z,uv.getX(i),1-uv.getY(i),u*cl.r,h*cl.g,b*cl.b],i*8)}
if(!g.boundingSphere)g.computeBoundingSphere()
parts.push({group:o.parent,moving:o.parent===door,data,ix,m,top:o.parent===roof,sphere:g.boundingSphere.clone().applyMatrix4(M),q:new Float32Array(data.length)})
}})
parts.sort((a,b)=>a.m.transparent-b.m.transparent)}
function wrap(x){return Math.abs(x-2*Math.floor((x+1)*.5))}
function tri(q,a,b,c,m){
let ax=q[a],ay=q[a+1],bx=q[b],by=q[b+1],cx=q[c],cy=q[c+1]
let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(Y-1,Math.floor(Math.max(ay,by,cy)))
if(x0>x1||y0>y1)return
let det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
if(Math.abs(det)<.001||det>0&&!m.side)return
let dx=(by-cy)/det,dy=(cx-bx)/det,ex=(cy-ay)/det,ey=(ax-cx)/det,raw=m.raw,im=m.map?.image,rx=m.map?.repeat.x,ry=m.map?.repeat.y
for(let y=y0;y<=y1;y++){
let u=dx*(x0-cx)+dy*(y-cy),v=ex*(x0-cx)+ey*(y-cy)
for(let x=x0,i=y*W+x0;x<=x1;x++,i++,u+=dx,v+=ex){
let w=1-u-v;if(u<-.00001||v<-.00001||w<-.00001)continue
let P=u*q[a+2],Q=v*q[b+2],R=w*q[c+2],z=P+Q+R;if(depth[i]>=z)continue
P/=z;Q/=z;R/=z;let k=i*4,t=0,alpha=m.opacity
if(raw){let s=(P*q[a+3]+Q*q[b+3]+R*q[c+3])*rx,j=(P*q[a+4]+Q*q[b+4]+R*q[c+4])*ry
t=4*(Math.floor((m.map.wrapS===T.RepeatWrapping?s-Math.floor(s):wrap(s))*(im.width-1))+im.width*Math.floor(wrap(j)*(im.height-1)));alpha*=raw[t+3]/255;if(alpha<m.alphaTest)continue}
if(!m.transparent)depth[i]=z
for(let l=0;l<3;l++)out[k+l]=out[k+l]*(1-alpha)+alpha*(raw?raw[t+l]:255)*(P*q[a+5+l]+Q*q[b+5+l]+R*q[c+5+l])
}}}
function clip(q,a,b,c,m){
let poly=[],last=c
for(let i of [a,b,c]){let d=q[i+2],e=q[last+2];if((d>.04)!=(e>.04)){let f=(.04-e)/(d-e);for(let j=0;j<8;j++)poly.push(q[last+j]+(q[i+j]-q[last+j])*f)}
if(d>.04)for(let j=0;j<8;j++)poly.push(q[i+j]);last=i}
for(let i=0;i<poly.length;i+=8){let s=1/poly[i+2];poly[i]=W*.5+F*s*poly[i];poly[i+1]=Y*.5-F*s*poly[i+1];poly[i+2]=s}
for(let i=16;i<poly.length;i+=8)tri(poly,0,i-8,i,m)}
return {cpu:true,domElement:canvas,setPixelRatio(){},setSize(w,h){let scale=Math.min(1,(r.fast?540:1110)/w,(r.fast?375:830)/h);W=canvas.width=w*scale|0;Y=canvas.height=h*scale|0;canvas.style.width=w+'px';canvas.style.height=h+'px';depth=new Float32Array(W*Y);buf=ctx.createImageData(W,Y);out=buf.data},render(){
if(!parts.length)bake()
cam.updateMatrixWorld();let e=cam.matrixWorldInverse.elements,fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
F=Y*.5/Math.tan(cam.fov*pi/360);depth.fill(0);new Uint32Array(out.buffer).fill(0xffeee6db)
for(let {data:d,q,ix,m,top,moving,sphere,group} of parts){
if(!group.visible)continue
if((cam.position.z<5.6&&Math.abs(cam.position.x)<4&&Math.cos(yaw)>.86&&sphere.center.z-sphere.radius>6)||(top&&!roof.visible)||!moving&&!fr.intersectsSphere(sphere))continue
let near=false
for(let i=0;i<d.length;i+=8){let x=d[i]+(moving?door.position.x:0),y=d[i+1],z=d[i+2];q[i]=x*e[0]+y*e[4]+z*e[8]+e[12];q[i+1]=x*e[1]+y*e[5]+z*e[9]+e[13];q[i+2]=-x*e[2]-y*e[6]-z*e[10]-e[14];if(q[i+2]<.04)near=true;for(let j=3;j<8;j++)q[i+j]=d[i+j]}
if(!near)for(let i=0;i<q.length;i+=8){let s=1/q[i+2];q[i]=W*.5+F*s*q[i];q[i+1]=Y*.5-F*s*q[i+1];q[i+2]=s}
let fn=near?clip:tri
if(ix){for(let i=0;i<ix.length;i+=3)fn(q,8*ix[i],8*ix[i+1],8*ix[i+2],m)}
else for(let i=0;i<d.length;i+=24)fn(q,i,i+8,i+16,m)
}ctx.putImageData(buf,0,0)
}}}
