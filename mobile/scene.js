import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const $=id=>document.getElementById(id);
const status=$('status'), stage=$('stage');
let renderer,composer,scene,camera,controls,mixer,sourceCam,root;
let batches=[],staticBatches=[],fogLayers=[],anim=true,cinematic=false,high=true,initialized=false,environment=null;
const clock=new THREE.Clock(), mat4=new THREE.Matrix4();
const defaultPosition=new THREE.Vector3(),defaultTarget=new THREE.Vector3(),defaultQuat=new THREE.Quaternion();
function msg(t){status.textContent=t}
function fail(e){msg('加载失败：'+(e?.message||String(e)));$('loading').classList.remove('hide');$('loading').textContent='场景加载失败，请截图反馈：'+(e?.message||String(e));console.error(e);}
window.addEventListener('unhandledrejection',e=>fail(e.reason));
function setupRenderer(){
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.AgXToneMapping;
 renderer.toneMappingExposure=1;
 renderer.setClearColor(0x071020);
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 stage.prepend(renderer.domElement);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();msg('图形上下文丢失，等待恢复');});
 renderer.domElement.addEventListener('webglcontextrestored',()=>location.reload());
 scene=new THREE.Scene();
 scene.background=new THREE.Color(0x071020);
 scene.fog=new THREE.FogExp2(new THREE.Color(0x20354c),.006);
 camera=new THREE.PerspectiveCamera(38,1,.1,180);
 controls=new OrbitControls(camera,renderer.domElement);
 controls.enableDamping=true; controls.dampingFactor=.08; controls.minDistance=4; controls.maxDistance=95; controls.maxPolarAngle=Math.PI*.92; controls.enablePan=true;
 controls.addEventListener('start',()=>{if(cinematic){cinematic=false;controls.enabled=true;$('mode').textContent='镜头巡游';}});
}
function setupPost(){
 if(!renderer.extensions.has('EXT_color_buffer_float')){composer=null;return;}
 try{
 const target=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,depthBuffer:true});
 composer=new EffectComposer(renderer,target);
 composer.addPass(new RenderPass(scene,camera));
 const glow=new UnrealBloomPass(new THREE.Vector2(1,1),.45,.36,1.2);
 composer.addPass(glow);composer.addPass(new OutputPass());
 }catch(e){composer=null;console.warn('Bloom unavailable',e);}
}
function resize(){if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,high?1.5:1));renderer.setSize(w,h,false);if(composer){composer.setPixelRatio(Math.min(devicePixelRatio,high?1.5:1));composer.setSize(w,h);}}
window.addEventListener('resize',resize);
function optimize(g){
 root.updateMatrixWorld(true);
 const dynamic=new Map(),ground=new Map();
 root.traverse(o=>{
 if(!o.isMesh)return;
 if(/^(Float_|P10_Particle_|P20_MicroSpark_)/.test(o.name)){
 const k=o.geometry.uuid+':'+o.material.uuid;
 if(!dynamic.has(k))dynamic.set(k,[]);
 dynamic.get(k).push(o);
 }else if(/^Plane_cell_/.test(o.name)&&!Array.isArray(o.material)){
 const attrs=Object.keys(o.geometry.attributes).sort().join(',');
 const k=o.material.uuid+':'+attrs+':'+Boolean(o.geometry.index);
 if(!ground.has(k))ground.set(k,[]);
 ground.get(k).push(o);
 }
 });
 for(const group of dynamic.values()){
 const first=group[0],mesh=new THREE.InstancedMesh(first.geometry,first.material,group.length);
 mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 mesh.frustumCulled=false;mesh.castShadow=first.name.startsWith('Float_');mesh.receiveShadow=mesh.castShadow;
 scene.add(mesh);for(const o of group)o.visible=false;
 batches.push({mesh,group});
 }
 for(const group of ground.values()){
 if(group.length<2)continue;
 const transformed=group.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld));
 let geo;try{geo=mergeGeometries(transformed,false);}catch(e){console.warn('merge skipped',e);}
 transformed.forEach(g=>g.dispose());
 if(!geo)continue;
 geo.computeBoundingSphere();const mesh=new THREE.Mesh(geo,group[0].material);
 mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 for(const o of group)o.visible=false;staticBatches.push(mesh);
 }
 root.traverse(o=>{if(o.isMesh&&o.visible&&/^Plane_cell_|^Float_/.test(o.name)){o.castShadow=true;o.receiveShadow=true;}});
 updateInstances();
}
function updateInstances(){
 if(!root)return;root.updateMatrixWorld(true);
 for(const {mesh,group} of batches){for(let i=0;i<group.length;i++){mesh.setMatrixAt(i,group[i].matrixWorld);}mesh.instanceMatrix.needsUpdate=true;}
}
function localHaze(v){
 // Compact additive ellipsoid with analytical ray integration, approx. real-time scattering.
 const material=new THREE.ShaderMaterial({
 transparent:true,depthWrite:false,depthTest:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,
 uniforms:{center:{value:new THREE.Vector3(...v.center)},radii:{value:new THREE.Vector3(...v.radii)},tint:{value:new THREE.Color().setRGB(...v.color)},density:{value:v.name.startsWith('Upper')?.003:v.density}},
 vertexShader:'varying vec3 wp; void main(){vec4 p=modelMatrix*vec4(position,1.0);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:'varying vec3 wp; uniform vec3 center,radii,tint; uniform float density; void main(){vec3 ro=(cameraPosition-center)/radii; vec3 rd=normalize(wp-cameraPosition)/radii; float A=dot(rd,rd),B=dot(ro,rd),C=dot(ro,ro)-1.0; float d=B*B-A*C; if(d<0.0) discard; float a=max(0.0,(-B-sqrt(d))/A),b=(-B+sqrt(d))/A; float l=max(0.0,b-a); float alpha=1.0-exp(-density*l*0.32);gl_FragColor=vec4(tint,alpha);}'
 });
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),material);
 m.position.set(...v.center);m.scale.set(...v.radii);m.renderOrder=4;scene.add(m);fogLayers.push(m);
}
function reset(){cinematic=false;controls.enabled=true;camera.position.copy(defaultPosition);camera.quaternion.copy(defaultQuat);controls.target.copy(defaultTarget);controls.update();$('mode').textContent='镜头巡游';}
async function init(){
 setupRenderer();setupPost();resize();
 msg('读取原始模型与动画…');
 const gltf=await new GLTFLoader().loadAsync('P20_energy.glb',e=>{if(e.total)msg('读取模型 '+Math.round(e.loaded/e.total*100)+'%');});
 root=gltf.scene;scene.add(root);
 sourceCam=gltf.cameras[0];if(!sourceCam)throw Error('原始相机缺失');
 root.updateMatrixWorld(true);
 sourceCam.getWorldPosition(defaultPosition);sourceCam.getWorldQuaternion(defaultQuat);
 defaultTarget.copy(new THREE.Vector3(0,0,-1).applyQuaternion(defaultQuat).multiplyScalar(65).add(defaultPosition));
 camera.fov=sourceCam.fov||38;camera.updateProjectionMatrix();reset();
 mixer=new THREE.AnimationMixer(root);if(gltf.animations.length)mixer.clipAction(gltf.animations[0]).play();
 const changed=new Set();
 root.traverse(o=>{if(!o.isMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){
 if(changed.has(m.uuid))continue;changed.add(m.uuid);
 if(m.name==='P08_Road_Reflective'){m.clearcoat=.25;m.clearcoatRoughness=.17;}
 if(m.name==='P08_outer_Energy'||m.name==='P08_middle_Energy'){
 m.emissiveIntensity*=1.30;m.transparent=true;m.depthWrite=false;
 // Preserve alpha shells; screen-space transmission on a transparent multilayer is approximated.
 m.side=THREE.DoubleSide;
 }
 if(m.name==='P09_BG_Emissive')m.fog=false;
 }});
 optimize(gltf);
 const extra=new THREE.DirectionalLight(new THREE.Color().setRGB(.35,.62,1),1.0);
 extra.position.set(12,24,8);extra.target.position.set(0,0,-25);scene.add(extra,extra.target);
 extra.castShadow=true;extra.shadow.mapSize.set(1024,1024);extra.shadow.camera.left=-42;extra.shadow.camera.right=42;extra.shadow.camera.top=42;extra.shadow.camera.bottom=-42;extra.shadow.camera.near=.5;extra.shadow.camera.far=130;extra.shadow.normalBias=.06;
 scene.add(new THREE.HemisphereLight(0x9ebeff,0x17121e,.32));
 for(const [x,y,z,c,i] of [[-12,2.8,-19,0x3cbbff,1800],[12,3.2,-24,0x80bcff,2100],[12,13,-36,0x567dff,2400]]){const l=new THREE.PointLight(c,i,55,2);l.position.set(x,y,z);scene.add(l);}
 try{const hdr=await new RGBELoader().loadAsync('textures/reflection_env.hdr');hdr.mapping=THREE.EquirectangularReflectionMapping;const pmrem=new THREE.PMREMGenerator(renderer);environment=pmrem.fromEquirectangular(hdr);scene.environment=environment.texture;scene.environmentIntensity=.32;hdr.dispose();pmrem.dispose();}catch(e){console.warn('HDR failed',e);msg('HDR加载失败，使用基础灯光');}
 try{const volumes=await fetch('local_volumes.json').then(r=>r.json());volumes.forEach(localHaze);}catch(e){console.warn('Local haze',e);}
 $('loading').classList.add('hide');initialized=true;
 msg('场景已载入 · '+gltf.animations.length+'动画 · '+batches.length+'实例批次');
 clock.start();requestAnimationFrame(tick);
}
function tick(){
 requestAnimationFrame(tick);if(!initialized)return;const dt=Math.min(clock.getDelta(),.05);
 if(anim){mixer.update(dt);updateInstances();}
 if(cinematic){sourceCam.getWorldPosition(camera.position);sourceCam.getWorldQuaternion(camera.quaternion);}
 else controls.update();
 if(high&&composer){try{composer.render();}catch(e){composer.dispose();composer=null;renderer.render(scene,camera);msg('辉光不可用，使用直接渲染');}}
 else renderer.render(scene,camera);
}
$('reset').onclick=()=>{if(initialized)reset();};
$('play').onclick=()=>{anim=!anim;$('play').textContent=anim?'暂停动画':'播放动画';};
$('mode').onclick=()=>{if(!initialized)return;cinematic=!cinematic;controls.enabled=!cinematic;if(cinematic){$('mode').textContent='自由探索';}else{reset();}};
$('gear').onclick=()=>$('settings').classList.toggle('hide');
$('quality').onchange=e=>{high=e.target.value==='high';if(renderer){renderer.shadowMap.enabled=high;fogLayers.forEach(o=>o.visible=high);resize();}msg(high?'高画质：HDR、阴影、辉光':'流畅画质：关闭辉光与阴影');};
$('fog').onchange=e=>{if(scene)scene.fog.density=e.target.checked?.006:0;fogLayers.forEach(o=>o.visible=e.target.checked&&high);};
$('exposure').oninput=e=>{if(renderer)renderer.toneMappingExposure=Number(e.target.value);};
init().catch(fail);
