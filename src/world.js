import * as THREE from 'three';
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.9,...o});
const rnd=(a,b)=>a+Math.random()*(b-a);
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
function sky(t){return canvas(2048,1024,x=>{const g=x.createLinearGradient(0,0,0,512);t.sky.forEach((c,i)=>g.addColorStop([0,.75,1][i],c));x.fillStyle=g;x.fillRect(0,0,2048,1024);
 if(t.far==='city'){for(let i=0;i<300;i++){x.fillStyle='#fff';x.fillRect(rnd(0,2048),rnd(0,330),2,2);}
  for(let u=0;u<2048;u+=rnd(26,54)){const h=rnd(30,130);x.fillStyle='#0b0a1d';x.fillRect(u,512-h,40,h);for(let k=0;k<14;k++){x.fillStyle=['#ffd27a','#4de1ff','#ff4fd8'][k%3];x.fillRect(u+rnd(3,34),512-rnd(4,h-4),3,4);}}}
 else{if(t.far!=='stands'){x.fillStyle='#fff3c4';x.shadowColor='#ffc266';x.shadowBlur=60;for(const u of [0,1024,2048]){x.beginPath();x.arc(u,440,32,0,7);x.fill();}x.shadowBlur=0;}
  if(t.far==='stands'){for(let u=0;u<2048;u+=256){x.fillStyle='#4a5260';x.fillRect(u+20,458,200,54);for(let k=0;k<260;k++){x.fillStyle=['#e33','#fff','#fc3','#36c'][k%4];x.fillRect(u+rnd(25,212),rnd(464,500),3,3);}x.fillStyle='#c8102e';x.fillRect(u+14,450,212,8);}}
  else for(const [col,amp] of t.far==='hills'?[['#8a6a3a',60],['#6d4a22',36]]:[['#7a3452',95],['#4d1f38',55]]){x.fillStyle=col;x.beginPath();x.moveTo(0,512);
   for(let u=0;u<=2048;u+=64){const y=512-(t.far==='hills'?amp*(.6+.4*Math.sin(u*Math.PI/256)):u%2048?rnd(amp*.25,amp):amp*.4);x.lineTo(u,y);}x.lineTo(2048,512);x.fill();}}});}
function prop(type){const g=new THREE.Group(),add=(geo,mat,x,y,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;};
 if(type==='cactus'){const m=M('#2f6a46'),h=rnd(2,4);add(new THREE.CapsuleGeometry(.28,h),m,0,h/2);for(const s of [-1,1]){add(new THREE.CapsuleGeometry(.17,.6),m,s*.6,h*.6+s*.2).rotation.z=Math.PI/2;add(new THREE.CapsuleGeometry(.17,.8),m,s*.95,h*.6+.5+s*.2);}
  add(new THREE.DodecahedronGeometry(rnd(.4,1.1)),M('#9b5233'),rnd(1.5,4),.2,rnd(-3,3));}
 if(type==='tree'){const h=rnd(1.6,2.8);add(new THREE.CylinderGeometry(.15,.25,h),M('#4a2f1d'),0,h/2);const m=M(['#d9661f','#e3a21a','#a8321f','#77821f'][Math.random()*4|0],{flatShading:true});
  for(let i=0;i<3;i++)add(new THREE.IcosahedronGeometry(rnd(.8,1.5),0),m,rnd(-.7,.7),h+rnd(0,1.2),rnd(-.7,.7));}
 if(type==='tower'){const w=rnd(2,4),h=rnd(4,13),neon=['#4de1ff','#ff4fd8','#ffd27a'][Math.random()*3|0];add(new THREE.BoxGeometry(w,h,w),M('#151433'),rnd(2,6),h/2);
  for(let y=1;y<h;y+=1.3)add(new THREE.BoxGeometry(w+.05,.18,w+.05),new THREE.MeshBasicMaterial({color:neon}),g.children[0].position.x,y);
  add(new THREE.CylinderGeometry(.06,.06,4),M('#333'),-2,2);add(new THREE.SphereGeometry(.22),new THREE.MeshBasicMaterial({color:neon}),-2,4.1);}
 if(type==='barrier'){for(let i=0;i<4;i++)add(new THREE.BoxGeometry(.5,.8,2),M(i%2?'#f2f2f2':'#d51f2b'),-1.5,.4,i*2-3);
  add(new THREE.CylinderGeometry(.08,.1,6),M('#888'),2,3);add(new THREE.BoxGeometry(1.2,.5,.3),new THREE.MeshBasicMaterial({color:'#fff'}),2,6);}
 return g;}
export function makeWorld(scene,themes){
 const dome=new THREE.Mesh(new THREE.SphereGeometry(180,48,32),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,toneMapped:false}));scene.add(dome);
 const road=canvas(256,512,x=>{x.fillStyle='#2a2b30';x.fillRect(0,0,256,512);for(let i=0;i<5000;i++){x.fillStyle=i%2?'#34353b':'#222327';x.fillRect(rnd(0,256),rnd(0,512),2,2);}
  x.fillStyle='#e8e8e8';x.fillRect(12,0,6,512);x.fillRect(238,0,6,512);x.fillStyle='#ffc533';x.fillRect(125,0,6,240);});
 road.wrapS=road.wrapT=THREE.RepeatWrapping;road.repeat.set(1,40);road.anisotropy=8;
 const flat=(w,mat,x,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,320),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,0);m.receiveShadow=true;scene.add(m);return m;};
 const ground=M('#000');flat(360,ground,0,-.03);const asphalt=flat(9,M('#fff',{map:road}),-2.2,0);
 let props=[],made=new Map();
 return {use(i){const t=themes[i];if(!made.has(i)){const list=[];for(let k=0;k<22;k++){const o=prop(t.prop),s=k%2?1:-1;o.position.set(s*(t.prop==='barrier'?12:rnd(12,20)),0,-88+(k>>1)*16+rnd(-2,2));o.scale.x=s;list.push(o);}made.set(i,{list,sky:sky(t)});}
   props.forEach(o=>scene.remove(o));props=made.get(i).list;scene.add(...props);dome.material.map=made.get(i).sky;dome.material.needsUpdate=true;
   ground.color.set(t.ground);scene.fog=new THREE.Fog(t.sky[2],45,150);},
  move(d){road.offset.y=(road.offset.y+d/8)%1;for(const o of props){o.position.z-=d;if(o.position.z<-88)o.position.z+=176;}}};
}
// cut each wheel out of the merged meshes so it can spin on its own axle
export function splitWheels(car){
 car.updateMatrixWorld(true);const meshes=[];car.traverse(o=>{if(o.isMesh)meshes.push(o);});
 const boxes=[0,1,2,3].map(()=>new THREE.Box3()),v=new THREE.Vector3();
 for(const m of meshes){if(!/tire|wheel/i.test(m.material.name)||/calip|steer/i.test(m.material.name))continue;const a=m.geometry.attributes.position;
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);if(v.y<1.2&&Math.abs(v.x)>.5&&Math.abs(v.z)>.8)boxes[(v.x>0)+2*(v.z>0)].expandByPoint(v);}}
 const wheels=boxes.filter(b=>!b.isEmpty()).map(b=>{const c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),pivot=new THREE.Group();pivot.position.copy(c);car.add(pivot);return {pivot,c,r:s.y/2,w:s.x/2};});
 for(const m of meshes){if(/calip|paint|^body|chassis|undercarriage|^brake$/i.test(m.material.name))continue;
  const g=m.geometry,a=g.attributes.position,idx=g.index?g.index.array:[...Array(a.count).keys()],out=wheels.map(()=>[]),rest=[];
  const owner=new Int8Array(a.count).fill(-1);
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);owner[i]=wheels.findIndex(w=>Math.hypot(v.y-w.c.y,v.z-w.c.z)<w.r*1.02&&Math.abs(v.x-w.c.x)<w.w*1.2);}
  for(let i=0;i<idx.length;i+=3){const k=owner[idx[i]];(k>=0&&owner[idx[i+1]]===k&&owner[idx[i+2]]===k?out[k]:rest).push(idx[i],idx[i+1],idx[i+2]);}
  if(rest.length===idx.length)continue;
  const part=list=>{const n=new THREE.BufferGeometry();for(const k in g.attributes)n.setAttribute(k,g.attributes[k]);n.setIndex(list);return n;};
  out.forEach((list,k)=>{if(!list.length)return;const w=new THREE.Mesh(part(list),m.material);w.matrixAutoUpdate=false;w.matrix.makeTranslation(-wheels[k].c.x,-wheels[k].c.y,-wheels[k].c.z).multiply(m.matrixWorld);w.castShadow=true;w.frustumCulled=false;wheels[k].pivot.add(w);});
  m.geometry=part(rest);m.frustumCulled=false;}
 return wheels;
}
