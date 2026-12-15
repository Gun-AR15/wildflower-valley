import * as THREE from './vendor/three.module.js';

// World distances use the same map as the game, at thirty map units per metre.
export function createValleyRenderer(canvas, world) {
  const W=world.width||2600,H=world.height||2100;
  const S=1/30, scene=new THREE.Scene();
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:!!world.care,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  scene.background=new THREE.Color('#c6d6d0');scene.fog=new THREE.Fog('#c6d6d0',45,158);
  const camera=new THREE.PerspectiveCamera(48,1,.1,420);
  const hemi=new THREE.HemisphereLight('#e3f1ff','#697747',1.95);scene.add(hemi);
  const sun=new THREE.DirectionalLight('#ffe4b4',3.1);sun.position.set(-15,35,10);sun.castShadow=true;
  // A soft fill and warm rim light give the 3D forms roundness and depth.
  const fill=new THREE.DirectionalLight('#bcd8ff',.6);fill.position.set(22,13,-18);scene.add(fill);
  const rim=new THREE.DirectionalLight('#ffe7bd',.5);rim.position.set(14,9,20);scene.add(rim);
  sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-23;sun.shadow.camera.right=23;sun.shadow.camera.top=23;sun.shadow.camera.bottom=-23;sun.shadow.camera.near=1;sun.shadow.camera.far=110;sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;scene.add(sun,sun.target);
  const sphere=new THREE.SphereGeometry(1,20,14),lowSphere=new THREE.SphereGeometry(1,10,7),box=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(1,1,1,10);
  let visualSeed=891;
  const random=()=>{visualSeed=(visualSeed*1664525+1013904223)>>>0;return visualSeed/4294967296;};
  const mat=(color,options={})=>new THREE.MeshStandardMaterial({color,roughness:.88,...options});
  const bark=mat('#655441'),leaf=mat('#ffffff'),stone=mat('#8d9383'),wood=mat('#a58b64'),dark=mat('#282c27'),skin=mat('#d3ac86');
  function mesh(parent,geometry,material,position,scale){const m=new THREE.Mesh(geometry,material);m.position.set(...position);if(scale)m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  const ell=(p,m,x,y,z,sx,sy,sz)=>mesh(p,sphere,m,[x,y,z],[sx,sy,sz]);
  function bone(parent,a,b,r1,r2,material){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),v=bv.clone().sub(av);const m=mesh(parent,new THREE.CylinderGeometry(r2,r1,v.length(),10),material,av.clone().add(bv).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return m;}
  function curve(parent,points,radius,material){return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),12,radius,5,false),material,[0,0,0]);}
  function textureCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
  // A layered sky adds real depth: a gradient dome, a warm sun glow, drifting
  // clouds, far peaks, circling birds and pollen motes in the air.
  const skyGroup=new THREE.Group();scene.add(skyGroup);
  const skyDome=new THREE.Mesh(new THREE.SphereGeometry(330,32,20),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color('#7fb3d4')},middle:{value:new THREE.Color('#bfd8d6')},bottom:{value:new THREE.Color('#dce3cf')}},
    vertexShader:'varying vec3 vPos;void main(){vPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 top;uniform vec3 middle;uniform vec3 bottom;varying vec3 vPos;void main(){float h=normalize(vPos).y;vec3 col=mix(bottom,middle,smoothstep(-0.05,0.12,h));col=mix(col,top,smoothstep(0.12,0.7,h));gl_FragColor=vec4(col,1.0);}'
  }));
  skyDome.frustumCulled=false;skyGroup.add(skyDome);
  function glowTexture(){const [c,g]=textureCanvas(128,128);const grd=g.createRadialGradient(64,64,0,64,64,64);grd.addColorStop(0,'rgba(255,252,235,1)');grd.addColorStop(.22,'rgba(255,243,200,.95)');grd.addColorStop(.5,'rgba(255,226,160,.4)');grd.addColorStop(1,'rgba(255,220,140,0)');g.fillStyle=grd;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
  const sunGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture(),transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
  sunGlow.scale.set(42,42,1);sunGlow.position.set(-82,112,-128);skyGroup.add(sunGlow);
  const cloudMaterial=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,metalness:0,transparent:true,opacity:.93,emissive:'#ffffff',emissiveIntensity:.08,fog:true});
  const clouds=[];
  for(let i=0;i<(world.care?12:16);i++){const group=new THREE.Group();const puffs=4+Math.floor(random()*4);for(let j=0;j<puffs;j++){const s=3+random()*4.5;const puff=new THREE.Mesh(lowSphere,cloudMaterial);puff.position.set((j-puffs/2)*2.8+random()*2.2,random()*2.2-1,random()*2.2-1);puff.scale.set(s,s*.6,s*.78);puff.castShadow=false;puff.receiveShadow=false;group.add(puff);}const a=random()*Math.PI*2,r=55+random()*70;group.position.set(43+Math.cos(a)*r,28+random()*28,35+Math.sin(a)*r);group.userData.speed=.35+random()*.7;scene.add(group);clouds.push(group);}
  const skyBirds=[];
  for(let i=0;i<7;i++){const bird=new THREE.Group();const wingMaterial=new THREE.MeshBasicMaterial({color:'#43504b',side:THREE.DoubleSide,fog:true});const left=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.3),wingMaterial);left.position.x=-.8;bird.add(left);const right=left.clone();right.position.x=.8;bird.add(right);bird.userData={angle:random()*Math.PI*2,radius:22+random()*22,speed:.12+random()*.12,height:24+random()*20,phase:random()*6};scene.add(bird);skyBirds.push(bird);}
  const moteCount=world.care?70:150;
  const motePositions=new Float32Array(moteCount*3),moteSeeds=[];
  for(let i=0;i<moteCount;i++)moteSeeds.push({x:random()*2-1,y:random()*2-1,z:random()*2-1,phase:random()*6,speed:.2+random()*.55});
  const moteGeometry=new THREE.BufferGeometry();moteGeometry.setAttribute('position',new THREE.BufferAttribute(motePositions,3));
  const moteMaterial=new THREE.PointsMaterial({size:.13,map:glowTexture(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#fff4cf',opacity:.75,sizeAttenuation:true,fog:false});
  const motes=new THREE.Points(moteGeometry,moteMaterial);motes.frustumCulled=false;scene.add(motes);
  const shadowTexture=()=>{const [c,g]=textureCanvas(128,128);const grd=g.createRadialGradient(64,64,4,64,64,64);grd.addColorStop(0,'rgba(18,28,16,.5)');grd.addColorStop(.55,'rgba(18,28,16,.22)');grd.addColorStop(1,'rgba(18,28,16,0)');g.fillStyle=grd;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};
  const contactShadow=new THREE.Mesh(new THREE.PlaneGeometry(4.4,3.4),new THREE.MeshBasicMaterial({map:shadowTexture(),transparent:true,depthWrite:false,opacity:.55}));
  contactShadow.rotation.x=-Math.PI/2;contactShadow.position.y=.025;scene.add(contactShadow);
  const mountainGroup=new THREE.Group();scene.add(mountainGroup);
  const mountainCount=world.care?30:44;
  for(let i=0;i<mountainCount;i++){const a=i*Math.PI*2/mountainCount+random()*.06;const r=125+random()*40;const h=16+random()*26;const peak=new THREE.Mesh(new THREE.ConeGeometry(11+random()*12,h,5),mat(i%2?'#7f9a92':'#94aaa2'));peak.position.set(43+Math.cos(a)*r,h/2-2,35+Math.sin(a)*r);peak.rotation.y=random()*3;peak.castShadow=false;peak.receiveShadow=false;mountainGroup.add(peak);}
  function groundTexture(){
    const [c,g]=textureCanvas(2048,1654);g.scale(c.width/W,c.height/H);g.fillStyle='#718a4b';g.fillRect(0,0,W,H);
    for(let i=0;i<70000;i++){const x=random()*W,y=random()*H;g.fillStyle=['#4e6c3720','#bbbc7822','#97a85b30','#d0bf7e12'][i%4];g.fillRect(x,y,1+random()*7,1+random()*7);}
    g.lineCap='round';g.strokeStyle='#b3a07b';g.lineWidth=52;g.beginPath();g.moveTo(750,1700);g.bezierCurveTo(750,1300,1390,1460,1280,1120);g.bezierCurveTo(1160,700,1640,920,1920,815);g.stroke();g.lineWidth=30;g.beginPath();g.moveTo(1250,1160);g.bezierCurveTo(1000,1050,660,1100,220,1090);g.stroke();g.lineWidth=35;g.strokeStyle='#ad9b76';g.beginPath();g.ellipse(1920,570,350,245,0,0,Math.PI*2);g.stroke();
    g.strokeStyle='#8c9b6e';g.lineWidth=138;g.beginPath();for(let y=-20;y<2140;y+=10){const x=440+Math.sin(y/260)*80;y===-20?g.moveTo(x,y):g.lineTo(x,y);}g.stroke();
    g.fillStyle='#8a9b6e';g.beginPath();g.ellipse(2070,1440,153,102,0,0,Math.PI*2);g.fill();
    for(const home of world.homes||[]){g.fillStyle='#8b9a65';g.beginPath();g.ellipse(home.x,home.y+30,100,90,0,0,Math.PI*2);g.fill();g.strokeStyle='#bfab87';g.lineWidth=24;g.beginPath();g.moveTo(home.x,home.y+35);g.lineTo(home.x,home.y+125);g.stroke();}
    // Pebbles, track variation and small tufts break up the flat ground.
    for(let i=0;i<16000;i++){const x=random()*W,y=random()*H;g.fillStyle=i%2?'#d0c39a30':'#3e57352a';g.beginPath();g.ellipse(x,y,random()*2+.5,random()*1.2+.5,0,0,7);g.fill();}
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;
  }
  const ground=mesh(scene,new THREE.PlaneGeometry(W*S,H*S),mat('#ffffff',{map:groundTexture()}),[W*S/2,0,H*S/2]);ground.rotation.x=-Math.PI/2;
  // Distant rolling hills surround the playable meadow.
  const hills=new THREE.PlaneGeometry(270,270,100,100);hills.rotateX(-Math.PI/2);const hp=hills.attributes.position;
  for(let i=0;i<hp.count;i++){const x=hp.getX(i)+43,z=hp.getZ(i)+35;const outside=Math.max(0,Math.max(-x,x-W*S,-z,z-H*S));const h=outside<1?-.2:Math.min(15,outside*.35)*(1+.35*Math.sin(x*.11)+.25*Math.cos(z*.17));hp.setY(i,h-.3);}
  hills.computeVertexNormals();mesh(scene,hills,mat('#71836a'),[43,-.1,35]);
  const farHills=new THREE.Group();scene.add(farHills);
  for(let i=0;i<25;i++){const a=i*Math.PI*2/25;const m=ell(farHills,mat(i%2?'#829b91':'#8aa49c'),43+Math.cos(a)*110,-2,35+Math.sin(a)*105,20+random()*12,12+random()*17,22);m.castShadow=false;}
  // Water follows the actual collision shape of the river.
  const verts=[],indices=[];
  for(let i=0;i<=140;i++){const y=i*15,x=440+Math.sin(y/260)*80;verts.push((x-50)*S,.025,y*S,(x+50)*S,.025,y*S);if(i<140){const k=i*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}}
  const riverGeometry=new THREE.BufferGeometry();riverGeometry.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));riverGeometry.setIndex(indices);riverGeometry.computeVertexNormals();
  const waterMaterial=new THREE.MeshPhongMaterial({color:'#689ca2',specular:'#d7f0e7',shininess:95,transparent:true,opacity:.87,side:THREE.DoubleSide});mesh(scene,riverGeometry,waterMaterial,[0,0,0]).castShadow=false;
  const pond=mesh(scene,new THREE.CircleGeometry(1,64),waterMaterial,[2070*S,.035,1440*S],[4.4,2.7,1]);pond.rotation.x=-Math.PI/2;pond.castShadow=false;
  const ripples=[];for(let i=0;i<30;i++){const y=random()*H,x=440+Math.sin(y/260)*80;const r=mesh(scene,new THREE.PlaneGeometry(.5+random(),.025),new THREE.MeshBasicMaterial({color:'#c3ddd0',transparent:true,opacity:.32}),[x*S,.045,y*S]);r.rotation.x=-Math.PI/2;r.castShadow=false;ripples.push(r);}
  const bridgeX=(440+Math.sin(1090/260)*80)*S;
  for(let i=0;i<15;i++)mesh(scene,box,wood,[bridgeX-3+i*.42,.2,1090*S],[.4,.25,3.6]);
  for(const z of [1040*S,1140*S]){bone(scene,[bridgeX-3,.85,z],[bridgeX+3,.85,z],.055,.055,wood);for(let i=0;i<5;i++)mesh(scene,box,wood,[bridgeX-3+i*1.5,.5,z],[.1,1.05,.1]);}
  // Instancing keeps thousands of grass blades and leaves inexpensive to draw.
  function instances(geometry,material,list){const im=new THREE.InstancedMesh(geometry,material,list.length),dummy=new THREE.Object3D();list.forEach((o,i)=>{dummy.position.set(...o.p);dummy.scale.set(...o.s);dummy.rotation.set(...(o.r||[0,0,0]));dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);if(o.color)im.setColorAt(i,new THREE.Color(o.color));});im.receiveShadow=true;scene.add(im);return im;}
  const trunks=[],branches=[],canopies=[];
  for(const t of world.trees){const x=t.x*S,z=t.y*S,h=t.size*.095;trunks.push({p:[x,h*.38,z],s:[.17,h*.76,.17]});for(let j=0;j<11;j++){const angle=j*2.4,r=(.45+random()*.65),cy=h*.72+random()*h*.5;canopies.push({p:[x+Math.cos(angle)*r,cy,z+Math.sin(angle)*r],s:[.7+random()*.6,.55+random()*.75,.65+random()*.65],r:[random(),random(),random()],color:['#4c683c','#566e3e','#658248','#718c4e'][j%4]});}branches.push({p:[x+.2,h*.65,z],s:[.08,h*.4,.08],r:[0,0,-.5]});}
  const trunkMesh=instances(cylinder,bark,[...trunks,...branches]);trunkMesh.castShadow=true;
  const canopyMesh=instances(lowSphere,leaf,canopies);canopyMesh.castShadow=true;
  // A ring of conifers gives the hills a natural wooded horizon.
  const pines=[];for(let i=0;i<140;i++){const a=i*2.4,r=Math.max(W,H)*S*.65+random()*17,x=43+Math.cos(a)*r,z=35+Math.sin(a)*r;if(x>1&&x<85&&z>1&&z<69)continue;const h=3+random()*5;for(let j=0;j<3;j++)pines.push({p:[x,h*(.48+j*.19),z],s:[h*(.26-j*.035),h*.54,h*(.26-j*.035)],color:j%2?'#49654c':'#527157'});}
  instances(new THREE.ConeGeometry(1,1,9),leaf,pines);
  function onTrail(x,z){if(Math.abs(x-(440+Math.sin(z/260)*80))<80)return true;if(Math.hypot((x-2070)/1.55,z-1440)<105)return true;const oval=Math.hypot((x-1920)/350,(z-570)/245);return Math.abs(oval-1)<.09;}
  const blades=[],flowerHeads=[];
  for(let i=0;i<(world.care?8000:23000);i++){const x=30+random()*2540,z=30+random()*2040;if(onTrail(x,z))continue;const h=.08+random()*.23;blades.push({p:[x*S,h*.5,z*S],s:[.025+random()*.025,h,1],r:[-.15,random()*Math.PI,random()*.3],color:['#788d4b','#8e9c59','#617b42','#a1aa64'][i%4]});if(i%35===0)flowerHeads.push({p:[x*S,h,z*S],s:[.045,.035,.045],color:['#eee4c0','#b9a7c1','#e9d2d2','#d7c77f'][i%4]});}
  const grassMaterial=mat('#ffffff',{side:THREE.DoubleSide});
  grassMaterial.onBeforeCompile=shader=>{shader.uniforms.windTime={value:0};shader.vertexShader='uniform float windTime;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x += sin(windTime * 1.7 + instanceMatrix[3].x * 1.8 + instanceMatrix[3].z) * 0.19 * (position.y + 0.5);');grassMaterial.userData.shader=shader;};
  instances(new THREE.PlaneGeometry(1,1),grassMaterial,blades);instances(lowSphere,mat('#ffffff'),flowerHeads);
  instances(lowSphere,stone,world.stones.filter(s=>!onTrail(s.x,s.y)).map(s=>({p:[s.x*S,.04,s.y*S],s:[s.s*S,.08+s.s*.008,s.s*S*.7],r:[0,random()*6,0]})));
  function cottage(x,z){const group=new THREE.Group();group.position.set(x*S,0,z*S);scene.add(group);mesh(group,box,mat('#d6c9aa'),[0,1,0],[3,2,2.5]);const roof=mesh(group,new THREE.CylinderGeometry(2.4,2.4,3.5,3),mat('#806958'),[0,2.4,0]);roof.rotation.z=Math.PI/2;roof.rotation.y=Math.PI/2;mesh(group,box,wood,[0,.7,1.26],[.6,1.4,.05]);const glass=mat('#8eafb0',{metalness:.2,roughness:.3});for(const xx of [-.9,.9])mesh(group,box,glass,[xx,1.2,1.27],[.5,.65,.04]);mesh(group,box,stone,[.9,2.9,-.3],[.35,1.5,.4]);}
  cottage(790,1600);cottage(950,1650);
  // Each quiet rider has a distinct cottage and a little front garden.
  for(const home of world.homes||[]){
    const house=new THREE.Group();house.position.set(home.x*S,0,home.y*S);scene.add(house);
    const walls=mat(home.wall),roofMaterial=mat(home.roof,{side:THREE.DoubleSide}),trim=mat('#f0e6d1');
    mesh(house,box,stone,[0,.12,0],[3.5,.24,2.9]);mesh(house,box,walls,[0,1.12,0],[3.2,2.1,2.6]);
    const roofGeometry=new THREE.BufferGeometry();roofGeometry.setAttribute('position',new THREE.Float32BufferAttribute([
      -1.85,2.1,-1.6, 1.85,2.1,-1.6, 0,3.25,-1.6,
      -1.85,2.1,1.6, 0,3.25,1.6, 1.85,2.1,1.6,
      -1.85,2.1,-1.6, 0,3.25,-1.6, 0,3.25,1.6, -1.85,2.1,-1.6, 0,3.25,1.6, -1.85,2.1,1.6,
      0,3.25,-1.6, 1.85,2.1,-1.6, 1.85,2.1,1.6, 0,3.25,-1.6, 1.85,2.1,1.6, 0,3.25,1.6
    ],3));roofGeometry.computeVertexNormals();mesh(house,roofGeometry,roofMaterial,[0,0,0]);
    mesh(house,box,trim,[0,.83,1.33],[.88,1.7,.1]);mesh(house,box,wood,[0,.79,1.4],[.66,1.5,.08]);ell(house,mat('#bca46b',{metalness:.4}),.22,.76,1.46,.035,.035,.025);
    const windowGlass=mat('#a8c5c3',{roughness:.25,metalness:.15});
    for(const side of [-1,1]){const x=side*1.03;mesh(house,box,trim,[x,1.28,1.33],[.73,.85,.1]);mesh(house,box,windowGlass,[x,1.28,1.39],[.58,.7,.03]);mesh(house,box,trim,[x,1.28,1.42],[.035,.72,.04]);mesh(house,box,wood,[x,.76,1.47],[.85,.16,.24]);for(let j=0;j<4;j++){ell(house,mat('#718c56'),x-.28+j*.18,.91,1.47,.13,.15,.12);ell(house,mat(home.color),x-.28+j*.18,1.05,1.5,.055,.055,.055);}mesh(house,box,wood,[side*2.5,.52,.5],[.09,1.04,.09]);mesh(house,box,mat(home.roof),[side*2.5,1.08,.5],[.34,.24,.45]);}
    mesh(house,box,stone,[0,.1,1.85],[1,.2,.7]);mesh(house,box,stone,[1.05,2.9,-.65],[.36,1.4,.4]);
    for(const side of [-1,1]){for(let i=0;i<4;i++)mesh(house,box,trim,[side*2.9,.43,-1.8+i*1.2],[.075,.86,.075]);for(const y of [.3,.65])bone(house,[side*2.9,y,-1.8],[side*2.9,y,1.8],.035,.035,trim);}
  }
  for(let i=0;i<9;i++){const x=(650+i*48)*S,z=1740*S;mesh(scene,box,wood,[x,.55,z],[.12,1.1,.12]);if(i<8)for(const y of [.4,.85])mesh(scene,box,wood,[x+.8,y,z],[1.65,.08,.08]);}
  const flags=[];for(let i=0;i<world.checkpoints.length;i++){const p=world.checkpoints[i],group=new THREE.Group();group.position.set(p.x*S,0,p.y*S);bone(group,[-.65,0,0],[-.65,1.8,0],.035,.035,wood);const flag=mesh(group,new THREE.PlaneGeometry(.7,.4,5,2),mat(i?'#f1e3b7':'#d3a64f',{side:THREE.DoubleSide}),[-.3,1.55,0]);flags.push(flag);scene.add(group);}
  const ring=mesh(scene,new THREE.TorusGeometry(1.7,.045,8,64),new THREE.MeshBasicMaterial({color:'#f2d57d'}),[world.checkpoints[0].x*S,.09,world.checkpoints[0].y*S]);ring.rotation.x=-Math.PI/2;ring.castShadow=false;
  const activeRing=ring.clone();scene.add(activeRing);
  const coinMaterial=mat('#e6bd57',{metalness:.65,roughness:.3});const coinModels=world.pickups.map(p=>{const m=mesh(scene,new THREE.CylinderGeometry(.17,.17,.04,16),coinMaterial,[p.x*S,.5,p.y*S]);m.rotation.z=Math.PI/2;return m;});
  function coatMaterial(coat){
    const [c,g]=textureCanvas(512,256);g.fillStyle=coat.color;g.fillRect(0,0,512,256);
    for(let i=0;i<5000;i++){g.strokeStyle=i%2?'#ffffff0a':'#312a2410';g.beginPath();const x=random()*512,y=random()*256;g.moveTo(x,y);g.lineTo(x+3,y+.4);g.stroke();}
    if(coat.spots)for(let i=0;i<65;i++){const x=random()*512,y=35+random()*185,r=2+random()*7;g.fillStyle='#303132';g.beginPath();for(let j=0;j<10;j++){const a=j*Math.PI*2/10,rr=r*(.7+random()*.5);const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;j?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();g.fill();}
    if(coat.pattern){
      if(coat.pattern==='galaxy'){
        for(let i=0;i<18;i++){g.fillStyle=['#6b4bb8','#3a7bd5','#9b5de5','#2b1b5a'][i%4];g.globalAlpha=.32;g.beginPath();g.ellipse(random()*512,random()*256,30+random()*60,20+random()*40,random()*3,0,7);g.fill();}
        g.globalAlpha=1;
        for(let i=0;i<320;i++){g.fillStyle=['#ffffff','#ffe9a8','#bfe7ff','#ffc2e0'][i%4];g.beginPath();g.arc(random()*512,random()*256,.6+random()*1.9,0,7);g.fill();}
      }else if(coat.pattern==='rainbow'){
        const cols=['#ff8fa3','#ffd166','#8bd3ff','#9be7a8','#c9a7ff','#ff9f6e'];
        for(let i=0;i<150;i++){g.fillStyle=cols[i%6];g.globalAlpha=.55;g.beginPath();g.ellipse(random()*512,random()*256,8+random()*24,6+random()*18,random()*3,0,7);g.fill();}
        g.globalAlpha=1;
        for(let i=0;i<70;i++){g.fillStyle='#ffffff';g.globalAlpha=.55;g.beginPath();g.arc(random()*512,random()*256,.8+random()*1.6,0,7);g.fill();}
        g.globalAlpha=1;
      }else{
        g.fillStyle=coat.pattern==='pinto'?'#815037':coat.pattern==='dapple'?'#e2e4dc':'#f1ded1';
        for(let i=0;i<(coat.pattern==='roan'?1600:coat.pattern==='pinto'?12:65);i++){g.beginPath();g.ellipse(random()*512,random()*256,coat.pattern==='pinto'?20+random()*40:coat.pattern==='roan'?1:5+random()*6,coat.pattern==='pinto'?15+random()*30:coat.pattern==='roan'?1:4+random()*5,random()*3,0,7);g.fill();}
      }
    }
    const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return mat('#ffffff',{map:texture,roughness:.68});
  }
  const horseMats=new Map(world.coats.map(c=>[c.id,coatMaterial(c)]));
  function makeHorse(){
    const root=new THREE.Group(),body=new THREE.Group();root.add(body);const parts=[],maneParts=[];let coat=horseMats.get('spots');
    const flesh=(x,y,z,sx,sy,sz)=>{const m=ell(body,coat,x,y,z,sx,sy,sz);parts.push(m);return m;};
    flesh(-.05,1.78,0,1.03,.5,.4);flesh(-.78,1.75,0,.48,.55,.44);flesh(.65,1.82,0,.42,.58,.39);flesh(.68,2.02,0,.36,.55,.33);
    // Sloped neck and long, tapered equine face.
    const neck=bone(body,[.65,1.95,0],[1.14,2.79,0],.32,.19,coat);parts.push(neck);flesh(1.18,2.75,0,.23,.34,.21);
    const face=bone(body,[1.23,2.78,0],[1.67,2.44,0],.18,.14,coat);parts.push(face);flesh(1.53,2.56,0,.33,.17,.165);
    const muzzle=ell(body,mat('#9e9991',{roughness:.8}),1.75,2.41,0,.2,.145,.18);parts.push(muzzle);muzzle.userData.muzzle=true;
    for(const side of [-1,1]){const ear=flesh(1.1,3.09,side*.13,.068,.23,.09);ear.rotation.z=-.19;ell(body,mat('#bcaba0'),1.125,3.12,side*.17,.027,.14,.028);ell(body,mat('#171a16',{roughness:.12}),1.36,2.77,side*.182,.045,.045,.025);ell(body,mat('#b5b1a2'),1.335,2.8,side*.18,.07,.035,.018);ell(body,dark,1.84,2.435,side*.12,.045,.025,.035);ell(body,mat('#ffffff',{roughness:.2}),1.37,2.79,side*.204,.012,.012,.009);}
    const legs=[];
    for(const x of [-.77,.69])for(const side of [-1,1]){const pivot=new THREE.Group();pivot.position.set(x,1.62,side*.29);body.add(pivot);const hind=x<0;const hip=ell(pivot,coat,0,-.18,0,hind?.22:.14,.36,.14);parts.push(hip);const upper=bone(pivot,[0,0,0],[hind?.17:-.04,-.65,0],.11,.065,coat);parts.push(upper);const knee=new THREE.Group();knee.position.set(hind?.17:-.04,-.65,0);pivot.add(knee);parts.push(ell(knee,coat,0,0,0,.09,.11,.085));parts.push(bone(knee,[0,0,0],[-.025,-.72,0],.055,.04,coat));ell(knee,dark,.025,-.79,0,.105,.09,.085);legs.push({pivot,knee,phase:side>0?(hind?0:Math.PI):(hind?Math.PI:0)});}
    const hair=mat('#30322d',{roughness:.93});
    for(let i=0;i<26;i++){const t=i/25;const strand=curve(body,[[.54+t*.55,2.03+t*.88,0],[.46+t*.58,2.05+t*.84,.05],[.4+t*.61,1.89+t*.88,.13]],.018+random()*.013,hair);maneParts.push(strand);}
    const forelock=curve(body,[[1.12,2.98,0],[1.34,2.98,.03],[1.43,2.82,.06]],.065,hair);maneParts.push(forelock);
    const tail=new THREE.Group();tail.position.set(-1.12,1.96,0);body.add(tail);for(let i=0;i<16;i++){const z=(random()-.5)*.15;const strand=curve(tail,[[0,0,z],[-.36,-.25,z],[-.44,-.82,z+.05],[-.39,-1.18,z+.11]],.025,hair);strand.userData.tail=true;maneParts.push(strand);}
    // A saddle sits on the horse's back; its colours and extras change per style.
    const saddle=new THREE.Group();saddle.position.set(-.1,2.2,0);body.add(saddle);
    const saddleLeather=mat('#8a5a33',{roughness:.72}),saddlePad=mat('#d9c39a',{roughness:.92}),saddleTrimM=mat('#c9a15d',{metalness:.35,roughness:.45});
    ell(saddle,saddlePad,0,.02,0,.62,.06,.5);
    ell(saddle,saddleLeather,0,.14,0,.54,.18,.4);
    ell(saddle,saddleLeather,.4,.28,0,.13,.15,.09);
    ell(saddle,saddleLeather,-.4,.27,0,.15,.16,.1);
    const saddleHorn=ell(saddle,saddleTrimM,.44,.4,0,.06,.13,.06);saddleHorn.visible=false;
    const saddleStripes=new THREE.Group();saddle.add(saddleStripes);
    const stripeColors=['#d88aa0','#dcc078','#8bb9c9','#a292c9'];
    for(let i=0;i<4;i++)mesh(saddleStripes,box,mat(stripeColors[i],{roughness:.8}),[-.3+i*.2,.06,0],[.1,.02,.74]);
    const saddleBags=new THREE.Group();saddle.add(saddleBags);
    for(const side of [-1,1]){const bag=mesh(saddleBags,box,mat('#7a6236',{roughness:.85}),[-.3,.08,side*.4],[.26,.22,.12]);mesh(bag,box,mat('#4b3a22'),[-.02,.02,side*.06],[.18,.08,.02]);}
    for(const side of [-1,1]){bone(saddle,[.02,.08,side*.32],[.06,-.32,side*.38],.025,.02,saddleLeather);ell(saddle,mat('#5b5b57',{metalness:.5,roughness:.4}),.07,-.38,side*.38,.05,.08,.02);}
    saddle.visible=false;
    const rider=makePerson('#ba7a57');rider.position.set(-.12,2.17,0);rider.scale.setScalar(.85);rider.visible=false;body.add(rider);
    const rider2=makePerson('#8b9ab0');rider2.position.set(-.62,2.13,0);rider2.scale.setScalar(.78);rider2.visible=false;body.add(rider2);
    // Seated rider legs drape to either side of the horse.
    for(const r of [rider,rider2])r.userData.legs.forEach((l,i)=>{l.rotation.x=i?-.85:.85;l.rotation.z=.45;});
    scene.add(root);return {root,body,parts,maneParts,legs,tail,rider,rider2,saddle,saddleLeather,saddlePad,saddleTrimM,saddleHorn,saddleBags,saddleStripes,saddleId:null,coat:null,heading:0};
  }
  function makePerson(color){const root=new THREE.Group(),shirt=mat(color),trousers=mat('#465360'),hat=mat('#807251'),legs=[];
    ell(root,shirt,0,.94,0,.2,.32,.14);ell(root,skin,0,1.42,0,.13,.17,.13);ell(root,hat,0,1.54,0,.22,.035,.21);ell(root,hat,0,1.59,0,.14,.1,.13);
    for(const side of [-1,1]){const leg=new THREE.Group();leg.position.set(0,.69,side*.1);root.add(leg);bone(leg,[0,0,0],[.02,-.62,0],.075,.055,trousers);ell(leg,dark,.05,-.64,0,.14,.075,.08);legs.push(leg);bone(root,[0,1.1,side*.17],[.05,.68,side*.25],.055,.04,shirt);ell(root,skin,.05,.65,side*.25,.045,.08,.05);}root.userData.legs=legs;root.userData.shirt=shirt;return root;
  }
  const horse=makeHorse(),personModels=world.people.map(p=>{const m=makePerson(p.color);scene.add(m);return m;});
  function makeAnimal(type){
    const root=new THREE.Group(),legs=[],body=new THREE.Group();root.add(body);const bear=type==='bear',deer=type==='deer',rabbit=type==='rabbit',wolf=type==='wolf';
    const fur=mat(bear?'#6b5541':deer?'#a8885c':wolf?'#8a9088':rabbit?'#b9b2a1':'#6e8845');
    if(bear||deer||wolf||rabbit){const size=bear?1.1:rabbit?.35:deer?.9:.7;root.scale.setScalar(size);ell(body,fur,0,1,0,.7,bear?.46:.3,.28);ell(body,fur,.56,deer?1.5:1.22,0,.22,deer?.45:.25,.2);ell(body,fur,.83,deer?1.7:1.22,0,.29,.18,.16);ell(body,dark,1.03,deer?1.66:1.19,0,.06,.04,.08);
      for(const x of [-.45,.44])for(const s of [-1,1]){const leg=new THREE.Group();leg.position.set(x,.9,s*.21);bone(leg,[0,0,0],[0,-.83,0],bear?.12:.05,bear?.09:.035,fur);body.add(leg);legs.push(leg);}
      for(const s of [-1,1]){ell(body,dark,.84,deer?1.8:1.31,s*.15,.025,.027,.015);const ear=ell(body,fur,.62,deer?2:1.48,s*.15,.08,rabbit?.38:.12,.09);ear.rotation.x=s*.4;if(deer){bone(body,[.58,1.93,s*.1],[.4,2.35,s*.22],.025,.012,wood);bone(body,[.46,2.2,s*.18],[.65,2.32,s*.3],.018,.008,wood);}}
      if(wolf||rabbit)curve(body,[[-.6,1.1,0],[-1,.9,0],[-1.15,.65,.05]],rabbit?.16:.12,fur);
    }else if(type==='frog'){ell(body,fur,0,.12,0,.2,.13,.14);for(const s of [-1,1]){ell(body,fur,-.1,.08,s*.17,.14,.06,.08);ell(body,fur,.12,.23,s*.09,.06,.07,.06);ell(body,dark,.15,.25,s*.1,.021,.023,.02);}}
    else if(type==='snake'){curve(body,[[-.5,.05,0],[-.2,.06,.15],[.1,.06,-.12],[.4,.08,0]],.05,fur);ell(body,fur,.46,.09,0,.09,.06,.07);}
    else{ell(body,mat('#819496'),0,1.5,0,.14,.09,.08);for(const s of [-1,1]){const wing=ell(body,mat('#596e73'),0,1.52,s*.2,.22,.025,.23);legs.push(wing);}}
    scene.add(root);return {root,body,legs,type};
  }
  const animalModels=world.animals.map(a=>makeAnimal(a.type));const opponents=['deer','wolf','rabbit'].map(makeAnimal);
  let careExtras=null;
  if(world.care){
    const center=new THREE.Group();center.position.set(1100*S,0,1500*S);scene.add(center);
    const boards=mat('#9a7c60'),cream=mat('#d5c8a8'),roofMat=mat('#706f63');
    mesh(center,box,cream,[0,2.1,-6],[12,4.2,.25]);
    for(const x of [-5.8,-2.3,2.3,5.8])mesh(center,box,boards,[x,2.15,-5.75],[.2,4.4,.25]);
    mesh(center,box,boards,[0,3.5,-5.72],[12,.18,.25]);
    const roof=mesh(center,box,roofMat,[0,4.45,-6.7],[13,.25,4]);roof.rotation.x=.15;
    for(const x of [-3.8,3.8]){mesh(center,box,boards,[x,1.7,-5.7],[2.1,3.4,.18]);for(let i=0;i<8;i++)mesh(center,box,wood,[x-.92+i*.26,1.7,-5.58],[.018,3.2,.025]);bone(center,[x-1,.15,-5.45],[x+1,3.2,-5.45],.04,.04,wood);}
    for(const x of [-5,5]){for(let i=0;i<4;i++)mesh(center,box,wood,[x,.65,-4+i*1.5],[.14,1.3,.14]);for(const y of [.4,.9])bone(center,[x,y,-4],[x,y,.5],.05,.05,wood);}
    const straw=mat('#c5ae68');mesh(center,box,straw,[-3.2,.42,-1.5],[1.2,.8,.8]);for(const x of [-3.6,-2.9])mesh(center,box,wood,[x,.43,-1.5],[.035,.85,.85]);
    const trough=mesh(center,new THREE.CylinderGeometry(.62,.48,.65,18),mat('#7e8d86'),[3.2,.35,-1.6]);mesh(center,new THREE.CircleGeometry(.54,24),waterMaterial,[3.2,.69,-1.6]).rotation.x=-Math.PI/2;
    // Mud and lather sit on the horse's coat, so they turn with the horse.
    const mud=[],foam=[],mudMat=mat('#6a5038'),foamMat=mat('#fffdf0',{roughness:.35});
    for(let i=0;i<24;i++){const x=-.8+random()*1.6,y=1.58+random()*.38,z=.4*Math.sqrt(Math.max(.15,1-(x/1.1)**2-((y-1.78)/.53)**2))+.012;const m=ell(horse.body,mudMat,x,y,z,.045+random()*.085,.025+random()*.06,.009);m.userData.base=m.scale.clone();mud.push(m);}
    for(let i=0;i<45;i++){const x=-1+random()*2,y=1.5+random()*.68,z=.35+random()*.12;const m=ell(horse.body,foamMat,x,y,z,.025+random()*.05,.03+random()*.045,.03+random()*.04);m.userData.base=m.scale.clone();foam.push(m);}
    const braidedMane=new THREE.Group();horse.body.add(braidedMane);const braidedTail=new THREE.Group();horse.tail.add(braidedTail);const braidMat=mat('#45463c');
    for(let braid=0;braid<3;braid++){
      const points=[];for(let j=0;j<=45;j++){const t=j/45,angle=t*Math.PI*18+braid*Math.PI*2/3;points.push([.51+t*.63+Math.sin(angle)*.035,2.05+t*.88+Math.cos(angle)*.035,.13]);}curve(braidedMane,points,.025,braidMat);
      const tailPoints=[];for(let j=0;j<=60;j++){const t=j/60,angle=t*Math.PI*14+braid*Math.PI*2/3;tailPoints.push([-.05-t*.3+Math.sin(angle)*.052,-t*1.1,.07+Math.cos(angle)*.052]);}curve(braidedTail,tailPoints,.035,braidMat);
    }
    for(let i=0;i<6;i++){const t=i/5;ell(braidedMane,braidMat,.54+t*.56,2.08+t*.82,.15,.075,.06,.055);}
    function bow(parent,x,y,z,scale=1){const group=new THREE.Group();group.position.set(x,y,z);group.scale.setScalar(scale);parent.add(group);const material=mat('#d88aa0',{roughness:.5});for(const s of [-1,1]){const loop=ell(group,material,s*.12,0,0,.14,.095,.045);loop.rotation.z=s*.35;const ribbon=mesh(group,box,material,[s*.055,-.14,0],[.085,.23,.025]);ribbon.rotation.z=s*-.25;}ell(group,material,0,0,.035,.055,.055,.04);return group;}
    const maneBow=bow(horse.body,1.03,2.78,.25,.9),tailBow=bow(horse.tail,-.08,-.08,.17,1.2);
    const applicator=new THREE.Group();horse.root.add(applicator);mesh(applicator,box,mat('#91a780'),[0,0,0],[.28,.12,.15]);for(let i=0;i<5;i++)mesh(applicator,box,mat('#bba47d'),[-.1+i*.05,-.08,0],[.025,.08,.14]);applicator.visible=false;
    const drops=[];for(let i=0;i<22;i++){const d=ell(horse.root,mat('#b4e1df',{transparent:true,opacity:.65,roughness:.15}),0,0,0,.015,.05,.015);d.visible=false;drops.push(d);}
    careExtras={mud,foam,braidedMane,braidedTail,maneBow,tailBow,applicator,drops,straw,trough};
  }
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  let distance=world.care?7.5:13,careOrbit=.32,careElevation=.26,lastWidth=0,lastHeight=0,lastTime=0;
  world.input.addEventListener('wheel',event=>{event.preventDefault();const min=world.care?4:8,max=world.care?17:23;distance=THREE.MathUtils.clamp(distance+event.deltaY*.008,min,max);},{passive:false});
  function hitTestPoint(clientX,clientY){const rect=canvas.getBoundingClientRect();pointer.set((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObject(horse.body,true)[0];return hit?horse.root.worldToLocal(hit.point.clone()):null;}
  // In Clover Cottage, dragging the empty paddock orbits the camera around the
  // horse; dragging on the horse still applies the chosen care tool.
  if(world.care){
    let dragging=false,lastX=0,lastY=0;
    canvas.addEventListener('pointerdown',event=>{if(hitTestPoint(event.clientX,event.clientY))return;dragging=true;lastX=event.clientX;lastY=event.clientY;});
    canvas.addEventListener('pointermove',event=>{if(!dragging)return;const dx=event.clientX-lastX,dy=event.clientY-lastY;lastX=event.clientX;lastY=event.clientY;careOrbit-=dx*.006;careElevation=THREE.MathUtils.clamp(careElevation+dy*.003,.03,.95);});
    const stopOrbit=()=>{dragging=false;};
    for(const name of ['pointerup','pointercancel','pointerleave'])canvas.addEventListener(name,stopOrbit);
  }
  function animateAnimal(model,a,t){model.root.position.set(a.x*S,0,a.y*S);model.root.rotation.y=-a.dir;model.legs.forEach((l,i)=>{if(model.type==='bird')l.rotation.x=Math.sin(t*9)*(i?1:-1)*.7;else l.rotation.z=Math.sin(a.step+i%2*Math.PI)*.35;});if(model.type==='frog')model.body.position.y=Math.max(0,Math.sin(t*3))* .08;}
  return {
    hitTest: hitTestPoint,
    portrait(){return new Promise(resolve=>canvas.toBlob(resolve,'image/png'));},
    render(view){
      const {player,coat,time,race,width,height,camera:follow}=view,dt=Math.min(.05,time-lastTime||.016);lastTime=time;
      if(width!==lastWidth||height!==lastHeight){renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();lastWidth=width;lastHeight=height;}
      if(horse.coat!==coat.id){horse.parts.forEach(m=>{if(!m.userData.muzzle)m.material=horseMats.get(coat.id);});const hair=mat(coat.mane);horse.maneParts.forEach(m=>m.material=hair);horse.coat=coat.id;}
      const saddle=view.saddle;
      if(horse.saddleId!==(saddle?saddle.id:'none')){
        horse.saddleId=saddle?saddle.id:'none';horse.saddle.visible=!!saddle&&saddle.id!=='none';
        if(saddle&&saddle.id!=='none'){
          horse.saddleLeather.color.set(saddle.color);horse.saddlePad.color.set(saddle.pad);horse.saddleTrimM.color.set(saddle.trim);
          horse.saddleHorn.visible=saddle.style==='western';horse.saddleBags.visible=saddle.style==='trail';horse.saddleStripes.visible=saddle.style==='rainbow';
        }
      }
      const stride=player.step*1.7,jumping=player.jump>0,jump=Math.sin(player.jump*Math.PI)*(player.runningJump?1.5:.65);
      horse.root.position.set(player.x*S,jump,player.y*S);horse.root.scale.setScalar(coat.build==='pony'?.8:coat.build==='draft'?1.12:1);
      let diff=THREE.MathUtils.euclideanModulo(-player.dir-horse.heading+Math.PI,Math.PI*2)-Math.PI;horse.heading+=diff*Math.min(1,dt*10);horse.root.rotation.y=world.care?(view.turn||0):horse.heading;
      horse.body.position.y=player.moving&&!jumping?Math.sin(stride*2)*.025:Math.sin(time*1.6)*.007;
      horse.body.rotation.z=jumping?Math.sin((1-player.jump)*Math.PI*2)*.12:0;
      for(const leg of horse.legs){leg.pivot.rotation.z=jumping?.55:Math.sin(stride+leg.phase)*.48*player.moving;leg.knee.rotation.z=jumping?-.9:Math.max(0,Math.sin(stride+leg.phase-1))*.65*player.moving;}
      horse.tail.rotation.x=Math.sin(time*2)*.1;horse.tail.rotation.z=player.moving?-.15:0;
      const riders=Array.isArray(player.riders)?player.riders:(player.rider?[player.rider]:[]);
      horse.rider.visible=riders.length>0;horse.rider2.visible=riders.length>1;
      if(riders[0])horse.rider.userData.shirt.color.set(riders[0].color);
      if(riders[1])horse.rider2.userData.shirt.color.set(riders[1].color);
      world.people.forEach((p,i)=>{personModels[i].visible=!riders.includes(p);personModels[i].position.set(p.x*S,0,p.y*S);});
      world.animals.forEach((a,i)=>animateAnimal(animalModels[i],a,time));
      opponents.forEach((m,i)=>{m.root.visible=!!race;if(race){const a=race.opponents[i],angle=Math.PI/2+Math.min(a.t,1)*Math.PI*2;animateAnimal(m,{x:1920+350*Math.cos(angle),y:570+245*Math.sin(angle),dir:angle+Math.PI/2,step:time*9},time);}});
      coinModels.forEach((m,i)=>{m.visible=!world.pickups[i].taken;m.position.y=.45+Math.sin(time*2+i)*.1;m.rotation.y=time;});
      activeRing.visible=!!race;if(race){const p=world.checkpoints[race.next];activeRing.position.set(p.x*S,.1,p.y*S);}ring.material.color.setHex(Math.sin(time*2)>0?0xf2d57d:0xe4bd65);
      if(grassMaterial.userData.shader)grassMaterial.userData.shader.uniforms.windTime.value=time;
      ripples.forEach((r,i)=>{r.scale.x=1+Math.sin(time+i)*.2;});
      if(careExtras&&view.care){const s=view.care,e=careExtras,dirt=Math.max(0,1-s.brush*.008-s.rinse*.002);e.mud.forEach(m=>{m.scale.copy(m.userData.base).multiplyScalar(dirt);m.visible=dirt>.01;});const bubbles=s.soap/100*(1-s.rinse/100);e.foam.forEach((m,i)=>{m.visible=bubbles>i/55;m.scale.copy(m.userData.base).multiplyScalar(.8+Math.sin(time*3+i)*.1);});horse.maneParts.forEach(m=>m.visible=m.userData.tail?s.tail!=='braided':s.mane!=='braided');e.braidedMane.visible=s.mane==='braided';e.braidedTail.visible=s.tail==='braided';e.maneBow.visible=['mane','both'].includes(s.bow);e.tailBow.visible=['tail','both'].includes(s.bow);const ribbon={rose:'#d88aa0',lavender:'#a292c9',blue:'#8bb9c9',gold:'#dcc078'}[s.bowColor];for(const bow of [e.maneBow,e.tailBow])bow.traverse(m=>{if(m.material)m.material.color.set(ribbon);});e.straw.color.set(s.feed===100?'#b8a365':'#c5ae68');e.applicator.visible=!!view.effect&&['brush','soap'].includes(view.tool);if(view.effect){e.applicator.position.copy(view.effect);e.applicator.position.z+=.12;}e.drops.forEach((d,i)=>{d.visible=!!view.effect&&view.tool==='rinse';if(d.visible)d.position.set(view.effect.x+(i%5-2)*.06,view.effect.y-(time*2+i*.08)%1,view.effect.z+.15);});}
      const px=follow.x*S,pz=follow.y*S;
      // Gentle FOV lift when moving (and a bigger one mid-jump) sells the speed.
      const targetFov=world.care?48:(player.moving?(jumping?58:52):48);
      if(Math.abs(camera.fov-targetFov)>.02){camera.fov+=(targetFov-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix();}
      if(world.care){
        const d=width<750?Math.max(4,distance*.82):distance;
        const r=Math.cos(careElevation)*d,h=Math.sin(careElevation)*d;
        const sway=Math.sin(time*.5)*.05;
        camera.position.set(px+Math.sin(careOrbit+sway)*r,1.4+h+Math.sin(time*.7)*.04,pz+Math.cos(careOrbit+sway)*r);
        camera.lookAt(px,1.55,pz);
      }else{
        camera.position.set(px+Math.sin(time*.6)*.06,1.7+distance*.43+Math.sin(time*.9)*.05,pz+distance);
        camera.lookAt(px,1.5,pz-1.3);
      }
      // Sky follows the camera; clouds drift, birds circle and pollen floats.
      skyGroup.position.copy(camera.position);
      clouds.forEach(c=>{c.position.x+=c.userData.speed*dt;if(c.position.x>183)c.position.x=-97;});
      skyBirds.forEach(b=>{const u=b.userData;u.angle+=dt*u.speed;b.position.set(px+Math.cos(u.angle)*u.radius,u.height,pz+Math.sin(u.angle)*u.radius);b.rotation.y=-u.angle;const flap=Math.sin(time*7+u.phase)*.65;b.children[0].rotation.z=flap;b.children[1].rotation.z=-flap;});
      for(let i=0;i<moteCount;i++){const s=moteSeeds[i];motePositions[i*3]=px+Math.cos(time*s.speed+s.phase)*6+s.x*4;motePositions[i*3+1]=1.4+Math.sin(time*s.speed*.7+s.phase*1.3)*.9+s.y*2.2;motePositions[i*3+2]=pz+Math.sin(time*s.speed*.9+s.phase)*6+s.z*4;}
      moteGeometry.attributes.position.needsUpdate=true;
      contactShadow.position.set(horse.root.position.x,.025,horse.root.position.z);
      contactShadow.scale.setScalar(coat.build==='pony'?.8:coat.build==='draft'?1.12:1);
      sun.position.set(px-18,32,pz-14);sun.target.position.set(px,0,pz);renderer.render(scene,camera);
    },
    dispose(){renderer.dispose();scene.traverse(o=>{o.geometry?.dispose();if(o.material){const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>{m.map?.dispose();m.dispose();});}});}
  };
}
