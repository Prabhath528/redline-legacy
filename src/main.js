import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {splitWheels} from './world.js';
const $=s=>document.querySelector(s),V=THREE.Vector3,rnd=(a,b)=>a+Math.random()*(b-a),cl=THREE.MathUtils.clamp;
// name, file, top m/s, accel, grip, price
const CARS=[['Nissan Cab','nissan',42,15,5.5,0],['Pontiac GTO','gto',47,18,5,800],['Buick GSX','gsx',51,20,5.5,1800],['Dodge Hellcat','hellcat',57,24,6.5,3000],['Hammerhead Trans-Am','transam',64,28,8,4500]];
const CH=[
['1. The Empty Garage','Nimal returns to Dust Valley after many years. His father\'s garage is empty. All four cars are gone.\nOnly an old Nissan cab is left. Ray has the GTO.','Rattler Ray'],
['2. Law of the Highway','Ray says your father lost the cars in an illegal race. Silva has the GSX now.','Sandy Silva'],
['3. Red Dust','Silva tells the truth: the race was rigged. Viper drives the Hellcat, and knows who did it.','Viper'],
['4. The Dust King','The Dust King was behind it all. He holds your father\'s last car, the Trans-Am.','The Dust King']];
// r race, t time trial, d drift, b boss. [type, laps or drift target]
const EV=[['r',1],['t',2],['d',600],['r',2],['t',2],['r',3],['b',3]], NAMES={r:'Race',t:'Time trial',d:'Drift challenge',b:'BOSS RACE'};
let S={wheel:1,ev:0,coins:0,own:[0],car:0,hard:0,manual:0,gfx:0,traffic:1,vol:.6};
try{Object.assign(S,JSON.parse(localStorage.dr||'{}'));}catch{}
const store=()=>{try{localStorage.dr=JSON.stringify(S);}catch{}};
const renderer=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:false,powerPreference:'high-performance'});renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.8;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const camera=new THREE.PerspectiveCamera(62,1,.5,2500),scene=new THREE.Scene();
function resize(){renderer.setPixelRatio([.8,1,1.3][S.gfx]);$('#gl').style.filter=S.gfx>1?'saturate(1.15) contrast(1.07)':'';renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',resize);
// ---- assets (base64 scripts work from file://)
const script=(src)=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('missing '+src));document.head.append(s);});
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function gltf(n){await script(`assets/${n}.js`);const g=await loader.parseAsync(bytes(window.A[n]),'');delete window.A[n];g.scene.updateMatrixWorld(true);return g.scene;}
async function tex(n,rep){await script(`assets/${n}.js`);const t=await new THREE.TextureLoader().loadAsync('data:image/'+(n.endsWith('h')?'png':'jpeg')+';base64,'+window.A[n]);t.wrapS=t.wrapT=1000;t.repeat.set(...rep);if(!n.endsWith('h'))t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
// scale a set of meshes to size, centred on the ground
function fit(meshes,size,byWidth){const b=new THREE.Box3();meshes.forEach(m=>b.expandByObject(m));const d=b.getSize(new V()),c=b.getCenter(new V()),k=size/(byWidth?Math.max(d.x,d.z):d.y);
 const base=new THREE.Matrix4().makeScale(k,k,k).multiply(new THREE.Matrix4().makeTranslation(-c.x,-b.min.y,-c.z));return meshes.map(m=>({g:m.geometry,m:m.material,x:base.clone().multiply(m.matrixWorld)}));}
const meshesOf=o=>{const a=[];o.traverse(m=>m.isMesh&&a.push(m));return a;};
function group(parts){const g=new THREE.Group();for(const p of parts){const m=new THREE.Mesh(p.g,p.m);p.x.decompose(m.position,m.quaternion,m.scale);g.add(m);}return g;}
function scatter(parts,list){const o=new THREE.Matrix4();for(let sec=0;sec<8;sec++){const L=list.filter(s=>Math.floor((Math.atan2(s.x,s.z)+Math.PI)/6.2832*8)%8===sec);if(!L.length)continue;
 for(const p of parts){const m=new THREE.InstancedMesh(p.g,p.m,L.length);L.forEach((s,i)=>(m.castShadow=p.cast!==false,m).setMatrixAt(i,o.makeRotationY(s.a).setPosition(s.x,0,s.z).scale(new V(1,1,1)).multiply(new THREE.Matrix4().makeScale(s.s,s.s,s.s)).multiply(p.x)));scene.add(m);}}}
const cars={};const YAW={nissan:Math.PI};
async function car(n){if(cars[n])return cars[n];await script(`models/${n}.js`).catch(()=>{});
 let m;if(window.MODELS?.[n]){m=(await loader.parseAsync(bytes(window.MODELS[n]),'')).scene;}else m=await gltf(n);
 const c=new THREE.Group(),turn=new THREE.Group();turn.add(m);c.add(turn);m.updateMatrixWorld(true);
 const b=new THREE.Box3().setFromObject(m),sz=b.getSize(new V()),mid=b.getCenter(new V()),k=5/Math.max(sz.x,sz.z);m.scale.multiplyScalar(k);m.position.set(-mid.x*k,-b.min.y*k,-mid.z*k);
 c.updateMatrixWorld(true);const tail=new V(),p=new V();meshesOf(m).forEach(o=>{if(/red_glass|tail_light/i.test(o.material.name)){const a=o.geometry.attributes.position;for(let i=0;i<a.count;i+=3)tail.add(p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld));}});
 turn.rotation.y=n in YAW?YAW[n]+(sz.x>sz.z?Math.PI/2:0):Math.round((Math.PI-Math.atan2(tail.x,tail.z))/(Math.PI/2))*Math.PI/2;
 meshesOf(c).forEach(o=>o.castShadow=true);return cars[n]={car:c,wheels:splitWheels(c)};}
// ---- world
const N=1600;let pts,solids=[],traffic=[],stations=[],ready=false,sun;
const at=(i,lane=0)=>{const a=((Math.floor(i)%N)+N)%N,p=pts[a],q=pts[(a+1)%N],t=q.clone().sub(p).normalize();return {p:p.clone().lerp(q,((i%1)+1)%1).add(new V(t.z*lane,0,-t.x*lane)),h:Math.atan2(t.x,t.z)};};
const nearest=p=>{let b=0,d=1e12;for(let i=0;i<N;i++){const k=(pts[i].x-p.x)**2+(pts[i].z-p.z)**2;if(k<d){d=k;b=i;}}return [b,Math.sqrt(d)];};
const TIPS=['Shift: nitrous. Drifting refills it.','Low on fuel? Stop at a gas station and hold FUEL.','Manual mode: E = gear up, Q = gear down.','H: horn.  C: camera.  R: back to the road.'];
async function buildWorld(){let n=0;const step=t=>{$('#menu').className='loading';$('#menu').innerHTML=`<h1>REDLINE LEGACY</h1><p>Your father’s four cars. Time to win them back.</p><div class="bar2"><i style="width:${++n*10}%"></i></div><p>Loading ${t}… ${n*10}%</p><p>${TIPS[n%4]}</p>`;};
 step('sky');await script('assets/sky.js');const url=URL.createObjectURL(new Blob([bytes(window.A.sky)]));const hdr=await new RGBELoader().loadAsync(url);hdr.mapping=THREE.EquirectangularReflectionMapping;scene.background=scene.environment=hdr;scene.fog=new THREE.Fog(0xc9936a,250,1100);
 sun=new THREE.DirectionalLight(0xffc48a,2);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20});scene.add(sun,sun.target);
 step('road');const curve=new THREE.CatmullRomCurve3([...Array(16)].map((_,i)=>{const a=i/16*6.2832,r=600*(1+.16*Math.sin(a*3)+.07*Math.cos(a*5));return new V(Math.sin(a)*r,0,Math.cos(a)*r);}),true);pts=curve.getSpacedPoints(N).slice(0,N);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(3200,3200),new THREE.MeshStandardMaterial({map:await tex('sand',[320,320]),color:0xe6b98a,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 const pos=[],uv=[],ix=[];for(let i=0;i<=N;i++){const a=at(i,8).p,b=at(i,-8).p;pos.push(a.x,.06,a.z,b.x,.06,b.z);uv.push(0,i/4,2,i/4);if(i<N){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const road=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:await tex('road',[1,1]),color:0x9a8a7c,roughness:.95,side:2}));road.receiveShadow=true;scene.add(road);
 const fade=document.createElement('canvas');fade.width=64;fade.height=4;const fx=fade.getContext('2d'),gr=fx.createLinearGradient(0,0,64,0);[[0,'#000'],[.2,'#aaa'],[.8,'#aaa'],[1,'#000']].forEach(a=>gr.addColorStop(...a));fx.fillStyle=gr;fx.fillRect(0,0,64,4);
 const sg=g.clone(),sp=sg.attributes.position,su=sg.attributes.uv;for(let i=0;i<=N;i++){const a=at(i,11.5).p,b=at(i,-11.5).p;sp.setXYZ(i*2,a.x,.04,a.z);sp.setXYZ(i*2+1,b.x,.04,b.z);su.setXY(i*2,0,0);su.setXY(i*2+1,1,0);}
 const am=new THREE.CanvasTexture(fade);am.channel=0;const sm=new THREE.MeshStandardMaterial({color:0x6e4a32,alphaMap:am,transparent:true,depthWrite:false,roughness:1,side:2});const sh=new THREE.Mesh(sg,sm);sh.receiveShadow=true;scene.add(sh);
 const spots=(count,min,max,s0=.7,s1=1.3)=>{const L=[];while(L.length<Math.ceil(count*.5)){const p=pts[Math.random()*N|0],x=p.x+rnd(-max,max),z=p.z+rnd(-max,max);const d=nearest({x,z})[1];if(d>min&&!stations.some(s=>Math.hypot(s.x-x,s.z-z)<45))L.push({x,z,a:rnd(0,6.28),s:rnd(s0,s1)});}return L;};
 step('gas stations');const st=fit(meshesOf(await gltf('station')),34,true);for(const i of [70,870]){const s=at(i,34),o=group(st);o.position.copy(s.p);o.rotation.y=s.h-Math.PI/2;scene.add(o);const z=at(i,13).p;stations.push({x:z.x,z:z.z});}
 step('cactus');const cac=spots(260,13,90);scatter(fit(meshesOf(await gltf('cactus')),6),cac);solids=cac.map(s=>({x:s.x,z:s.z,r:.6*s.s}));
 step('rocks');const rk=meshesOf(await gltf('rocks'));for(let k=0;k<Math.min(4,rk.length);k++){const L=spots(90,12,80,.5,2);scatter(fit([rk[k]],2,true),L);solids.push(...L.map(s=>({x:s.x,z:s.z,r:.8*s.s})));}
 step('bushes');const bm=meshesOf(await gltf('bush'));bm.forEach(m=>{m.material.alphaTest=.4;m.material.transparent=false;m.material.side=2;m.material.metalness=0;m.material.color.setRGB(3,2.4,1.5);});scatter(fit(bm,1.4),spots(600,10,70));
 step('cliffs');scatter(fit(meshesOf(await gltf('cliff')),90,true),spots(46,130,330,.8,2));
 const far=[...Array(36)].map((_,i)=>{const a=i/36*6.2832+rnd(-.05,.05),r=rnd(1050,1300);return {x:Math.sin(a)*r,z:Math.cos(a)*r,a:rnd(0,6.28),s:rnd(.8,1.7)};});scatter(fit(meshesOf(await gltf('cliff')),260,true),far);
 step('wrecks');const wr=spots(7,13,30,1,1);scatter(fit(meshesOf(await gltf('wreck')),4.6,true),wr);solids.push(...wr.map(s=>({x:s.x,z:s.z,r:1.8})));
 step('traffic');const t=await gltf('traffic'),all=meshesOf(t),kinds=[];
 for(const re of [/compact.?body/i,/coupe.?body/i,/hatch.*body/i]){let body;t.traverse(o=>{if(!body&&re.test(o.name))body=o;});if(!body)continue;const b=new THREE.Box3().setFromObject(body).expandByScalar(.15);
  const set=all.filter(m=>b.containsPoint(new THREE.Box3().setFromObject(m).getCenter(new V())));const parts=fit(set,4.6,true),d=b.getSize(new V());kinds.push({parts,yaw:d.x>d.z?Math.PI/2:0});}
 traffic=kinds.length?[...Array(3)].map((_,k)=>{const K=kinds[k%kinds.length],o=new THREE.Group(),inner=group(K.parts);inner.rotation.y=K.yaw;o.add(inner);scene.add(o);return {o,i:200+k*230,v:rnd(12,17)};}):[];
 step('cars');resize();ready=true;}
// ---- dust
const puff=document.createElement('canvas');puff.width=puff.height=64;{const x=puff.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);}
const puffTex=new THREE.CanvasTexture(puff),dust=[...Array(70)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:0xc99a70,transparent:true,depthWrite:false,opacity:0}));s.life=0;scene.add(s);return s;});let di=0,acc=0;
function puffs(dt,speed,heavy,f){acc+=dt*(speed>6?(heavy?45:14):0);while(acc>1){acc--;const s=dust[di++%dust.length];s.position.copy(P.pos).addScaledVector(f,-2.3);s.position.x+=rnd(-1,1);s.position.z+=rnd(-1,1);s.position.y=.4;s.life=1;s.k=heavy?.55:.25;}
 for(const s of dust){s.life=Math.max(0,s.life-dt*.9);s.position.y+=dt*.8;s.scale.setScalar(1+(1-s.life)*4);s.material.opacity=s.life*(s.k||0);}}
// ---- sound
let ac,master,eng,eng2,eg,sk,horn;
function audio(){if(ac)return ac.resume();ac=new AudioContext();master=ac.createGain();master.gain.value=S.vol;master.connect(ac.destination);
 const f=ac.createBiquadFilter();f.frequency.value=600;eg=ac.createGain();eg.gain.value=0;f.connect(eg).connect(master);const osc=(t,o)=>{const x=ac.createOscillator();x.type=t;x.connect(o);x.start();return x;};eng=osc('sawtooth',f);eng2=osc('square',f);
 horn=ac.createGain();horn.gain.value=0;horn.connect(master);osc('square',horn).frequency.value=349;osc('square',horn).frequency.value=440;
 const buf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);buf.getChannelData(0).forEach((_,i,d)=>d[i]=Math.random()*2-1);const s=ac.createBufferSource();s.buffer=buf;s.loop=true;const bp=ac.createBiquadFilter();bp.frequency.value=1500;bp.type='bandpass';sk=ac.createGain();sk.gain.value=0;s.connect(bp).connect(sk).connect(master);s.start();}
// ---- game state
const P={pos:new V(),vel:new V(),h:0,i:0,fuel:1,nos:1,gear:1},K={};let me,foe,race=null,paused=true,cam=0,msgT=0;
const say=(t,s=3)=>{$('#msg').textContent=t;msgT=s;};
function screen(title,text,buttons){paused=true;ac?.suspend();const m=$('#menu');m.hidden=false;m.className=title==='REDLINE LEGACY'&&text==='Loading…'?'loading':'';m.innerHTML=`<h1>${title}</h1><p>${text}</p>`;for(const [label,fn,off] of buttons){const b=document.createElement('button');b.textContent=label;b.onclick=fn;b.disabled=!!off;m.append(b);}}
const chap=()=>Math.min(3,S.ev/7|0);
function menu(){const done=S.ev>=28,[t,d]=EV[S.ev%7];screen('REDLINE LEGACY',`Coins: ${S.coins}   Car: ${CARS[S.car][0]}`,[
 ...(me&&ready?[['Resume',()=>go()]]:[]),[done?'Story complete ✓':`Story: ${CH[chap()][0]} (${S.ev%7+1}/7 ${NAMES[t]})`,story,done],['Free drive',()=>enter()],['Garage',garage],['Settings',settings]]);}
function story(){const c=chap(),[t,d]=EV[S.ev%7];screen(CH[c][0],(S.ev%7===0?CH[c][1]+'\n\n':'')+`${NAMES[t]}: `+(t==='d'?`score ${d+c*400} drift points in 90 seconds`:t==='t'?`finish ${d} laps before the time runs out`:`beat ${t==='b'?CH[c][2]:'your rival'} (${d} lap${d>1?'s':''})`),[['Start',()=>enter(true)],['Back',menu]]);}
function garage(){screen('GARAGE',`Coins: ${S.coins}\nBeat a boss to make their car available to buy here.`,[...CARS.map((c,i)=>{const own=S.own.includes(i),open=S.ev>=i*7;return [`${c[0]}  ${own?(S.car===i?'✓ selected':'select'):open?c[5]+' coins':'🔒 boss '+i}  (${Math.round(c[2]*3.6)} km/h)`,()=>{if(!own){S.coins-=c[5];S.own.push(i);}S.car=i;me&&scene.remove(me.car);me=null;store();garage();},!own&&(!open||S.coins<c[5])];}),['Back',menu]]);}
function settings(){const row=(k,label,names,vals)=>[`${label}: ${names[vals.indexOf(S[k])]}`,()=>{S[k]=vals[(vals.indexOf(S[k])+1)%vals.length];store();if(master)master.gain.value=S.vol;resize();settings();}];
 screen('SETTINGS','WASD drive · Space drift · Shift nitro · Q/E gears · H horn · F refuel · C camera · R reset · Esc menu',[row('hard','Difficulty',['Easy','Hard'],[0,1]),row('manual','Gearbox',['Auto','Manual'],[0,1]),row('wheel','Steering',['Buttons','Wheel'],[0,1]),row('gfx','Graphics',['Low (4 GB)','Medium','High'],[0,1,2]),row('traffic','Traffic',['Off','On'],[0,1]),row('vol','Sound',['Off','Low','High'],[0,.3,.6]),['Back',menu]]);}
function go(){document.body.dataset.wheel=S.wheel;document.body.dataset.manual=S.manual;$('#menu').hidden=true;paused=false;audio();}
function reset(i){const s=at(i,-3.5);P.pos.copy(s.p);P.h=s.h;P.vel.set(0,0,0);P.i=Math.floor(i);}
async function enter(event){try{audio();if(!ready)await buildWorld();else screen('REDLINE LEGACY','Loading…',[]);
 if(me)scene.remove(me.car);me=await car(CARS[S.car][1]);scene.add(me.car);if(foe)scene.remove(foe.car);foe=null;race=null;
 if(event){const c=chap(),[t,d]=EV[S.ev%7];race={t:-3,type:t,c,laps:d,me:0,ai:10,score:0,target:d+c*400,limit:d*(t==='t'?3770/(30+c*4)*(S.hard?.92:1.1):0),v:(29+c*5+(t==='b'?4:0))*(S.hard?1.08:.9)};reset(0);P.fuel=1;P.nos=1;
  if(t==='r'||t==='b'){const src=await car(CARS[t==='b'?c+1:(c+2)%4+1][1]);foe={car:src.car===me.car?src.car.clone():src.car};scene.add(foe.car);const s=at(10,3.5);foe.car.position.copy(s.p);foe.car.rotation.y=s.h;}}
 else reset(0);go();say(event?NAMES[race.type]:'Free drive. Gas stations are yellow on the mini-map.',4);}
 catch(e){console.error(e);screen('Error',e.message,[['Back',menu]]);}}
function finish(won){const t=race.type,c=race.c;race=null;if(foe){scene.remove(foe.car);foe=null;}
 const pay=Math.round((t==='b'?600:200)*(c+1)*.8*(S.hard?1.5:1)*(won?1:.15));S.coins+=pay;if(won)S.ev++;store();
 screen(won?'YOU WIN':'TRY AGAIN',`+${pay} coins`+(won&&t==='b'?`\n${CARS[c+1][0]} is now in the garage.`+(c===3?'\nYou won back all four of your father’s cars. Dust Valley is yours.':''):''),[[won?'Continue':'Retry',S.ev<28?story:menu],['Garage',garage],['Menu',menu]]);}
addEventListener('keydown',e=>{if(/Arrow|Space/.test(e.code))e.preventDefault();K[e.code]=1;if(e.code==='Escape')menu();if(paused)return;
 if(e.code==='KeyC')cam=(cam+1)%3;if(e.code==='KeyR')reset(nearest(P.pos)[0]);if(S.manual&&e.code==='KeyE')P.gear=Math.min(5,P.gear+1);if(S.manual&&e.code==='KeyQ')P.gear=Math.max(1,P.gear-1);});
addEventListener('keyup',e=>K[e.code]=0);addEventListener('blur',()=>{for(const k in K)K[k]=0;});
const map=$('#map').getContext('2d'),dot=(p,c,r)=>{map.fillStyle=c;map.beginPath();map.arc(90+p.x*.11,90+p.z*.11,r,0,7);map.fill();},GEARS=[0,.24,.42,.6,.8,1];
let last=0;renderer.setAnimationLoop(now=>{const dt=Math.min((now-last)/1000,.05);last=now;if(paused||!me)return;
 const [,,top,acc,grip]=CARS[S.car],live=!race||race.t>=0;
 const gas=live&&(K.KeyW||K.ArrowUp)?1:0,brake=K.KeyS||K.ArrowDown?1:0,turn=(S.wheel&&window.steer)||(K.KeyA||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0),hb=K.Space;
 const boost=(K.ShiftLeft||K.ShiftRight)&&P.nos>0&&gas&&P.fuel>0;P.nos=cl(P.nos+(boost?-.25:.02)*dt,0,1);
 const f=new V(Math.sin(P.h),0,Math.cos(P.h)),r=new V(f.z,0,-f.x);let vf=P.vel.dot(f),vs=P.vel.dot(r);
 const [ni,off]=nearest(P.pos),rough=off>9,max=(P.fuel>0?top:8)*(boost?1.22:1);
 if(!S.manual)P.gear=Math.max(1,GEARS.findIndex(g=>g*top*.95>=Math.abs(vf)));if(P.gear<1)P.gear=5;
 const rev=Math.abs(vf)/(GEARS[P.gear]*max);
 const pull=S.manual?(rev>1?0:(1.5-.18*P.gear)*(rev<.35&&P.gear>1?.35:1)):1;
 vf+=(gas*acc*pull*(boost?1.8:1)*Math.max(0,1-Math.max(vf,0)/max)-brake*(vf>1?32:8))*dt;vf=cl(vf*(1-(rough?.45:.05)*dt)*(hb?1-.35*dt:1),-12,max);
 vs*=Math.exp(-(hb?1.3:grip)*dt);P.h+=turn*cl(vf/12,-1,1)*(hb?2.2:1.5)*(1-Math.min(1,Math.abs(vf)/top)*.45)*dt;
 P.vel.copy(f).multiplyScalar(vf).addScaledVector(r,vs);if(live)P.pos.addScaledVector(P.vel,dt);
 if(gas)P.fuel=Math.max(0,P.fuel-dt/(S.hard?330:450)*(boost?2:1));
 const near=stations.find(s=>Math.hypot(s.x-P.pos.x,s.z-P.pos.z)<16);
 if(near&&P.fuel<.99){if(K.KeyF&&Math.abs(vf)<3){const add=Math.min(1-P.fuel,dt*(S.coins>0?.25:.08));P.fuel+=add;S.coins=Math.max(0,S.coins-add*60);}else say('Stop and hold FUEL to refuel',.2);}
 const hit=(x,z,rad)=>{const dx=P.pos.x-x,dz=P.pos.z-z,d=Math.hypot(dx,dz),m=rad+1.5;if(d<m&&d>0){P.pos.x=x+dx/d*m;P.pos.z=z+dz/d*m;P.vel.multiplyScalar(.5);}};
 for(const s of solids)hit(s.x,s.z,s.r);
 traffic.forEach(t=>{t.o.visible=!!S.traffic;if(!S.traffic)return;t.i=(t.i+t.v*dt/2.36)%N;const s=at(t.i,4);t.o.position.copy(s.p);t.o.rotation.y=s.h;hit(s.p.x,s.p.z,1);});
 me.car.position.copy(P.pos);me.car.rotation.y=P.h;me.wheels.forEach(w=>w.pivot.rotation.x+=vf*dt/w.r);
 let d=ni-P.i;if(d>N/2)d-=N;if(d<-N/2)d+=N;const ok=off<28&&Math.abs(d)<60;if(ok)P.i=ni;
 let info=`Dust Valley<br>Coins ${S.coins|0}`;
 if(race){race.t+=dt;if(race.t<0)say(Math.ceil(-race.t),.2);else{if(ok)race.me+=d;const lap=`Lap ${cl(1+(race.me/N|0),1,race.laps)}/${race.laps}`;
  if(race.type==='d'){if(Math.abs(vs)>3&&!rough){race.score+=Math.abs(vs*vf)*dt*.6;P.nos=Math.min(1,P.nos+dt*.1);}info+=`<br>Drift ${race.score|0}/${race.target}<br>Time ${Math.ceil(90-race.t)}`;if(race.score>=race.target)finish(true);else if(race.t>90)finish(false);}
  else if(race.type==='t'){info+=`<br>${lap}<br>Time left ${Math.ceil(race.limit-race.t)}`;if(race.me>=race.laps*N)finish(true);else if(race.t>race.limit)finish(false);}
  else{race.ai+=race.v*Math.min(1,race.t/4)*dt/2.36;const s=at(race.ai,3.5);foe.car.position.copy(s.p);foe.car.rotation.y=s.h;hit(s.p.x,s.p.z,.8);info+=`<br>${lap}  ${race.me>=race.ai?'1st':'2nd'}`;if(race.me>=race.laps*N)finish(true);else if(race.ai>=race.laps*N)finish(false);}}}
 if(paused)return;
 const want=P.pos.clone().addScaledVector(f,[-8,-5.5,0][cam]);want.y=[3,2.2,0][cam];if(cam===2){camera.position.copy(P.pos).addScaledVector(f,2.6);camera.position.y=1.6;}else camera.position.lerp(want,1-Math.exp(-dt*14));
 camera.lookAt(P.pos.x+f.x*9,1,P.pos.z+f.z*9);camera.fov+=((boost?76:62)-camera.fov)*dt*5;camera.updateProjectionMatrix();
 puffs(dt,Math.abs(vf),rough||Math.abs(vs)>3||boost,f);sun.castShadow=!!S.gfx;const res=S.gfx>1?2048:1024;if(sun.shadow.mapSize.x!==res){sun.shadow.mapSize.set(res,res);sun.shadow.map?.dispose();sun.shadow.map=null;}sun.position.copy(P.pos).add(new V(30,35,15));sun.target.position.copy(P.pos);
 const hz=40+cl(rev,0,1.1)*85+P.gear*6;eng.frequency.setTargetAtTime(hz,ac.currentTime,.05);eng2.frequency.setTargetAtTime(hz/2,ac.currentTime,.05);eg.gain.value=P.fuel>0?.07+gas*.07+(boost?.05:0):0;
 sk.gain.value=Math.min(.25,Math.max(0,Math.abs(vs)-3)*.03)+(boost?.08:0);horn.gain.value=K.KeyH?.12:0;
 msgT-=dt;if(msgT<0)$('#msg').textContent='';$('#hud').innerHTML=info;$('#spd').textContent=`${Math.abs(vf*3.6)|0} km/h`;$('#gear').textContent=`Gear ${vf<-.5?'R':P.gear} (${S.manual?'manual':'auto'})`;$('#fuel').style.width=P.fuel*100+'%';$('#nos').style.width=P.nos*100+'%';
 map.clearRect(0,0,180,180);for(let i=0;i<N;i+=10)dot(pts[i],'#ccc',1.2);stations.forEach(s=>dot(s,'#fc2',5));if(foe)dot(foe.car.position,'#f33',4);dot(P.pos,'#4f8',4);
 renderer.render(scene,camera);});
menu();
