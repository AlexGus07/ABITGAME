import * as T from 'three'
import {GLTFLoader} from './vendor/examples/jsm/loaders/GLTFLoader.js'

// Studio reflections and simulated absorption in view space, one pass per mesh.
const vertexShader=`
varying vec3 N,P;
void main(){
 N=normalMatrix*normal;
 vec4 v=modelViewMatrix*vec4(position,1.);
 P=v.xyz;
 gl_Position=projectionMatrix*v;
}`
const fragmentShader=`
varying vec3 N,P;
uniform float pulse,kind;
float band(float x,float w){return exp(-x*x/(w*w));}
void main(){
 vec3 n=normalize(N);
 if(!gl_FrontFacing)n=-n;
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 float f=1.-abs(n.z);
 float h=r.y+.22*r.x;
 float u=r.x+.22*r.z-.12*r.y;
 float s=sin(5.*r.x+3.*r.y+P.x);
 vec3 c=mix(vec3(.032,.13,.31),vec3(.21,.76,.83),.5+.5*sin(h*4.+r.z*3.+s*.34+P.y));
 c=mix(c,vec3(.02,.07,.22),band(h+.05,.19)*.74);
 c+=vec3(.06,.32,.28)*pulse*band(P.y+.66,.85);
 c+=vec3(.24,.62,.56)*band(h+.71,.24)*(.55+.45*cos(5.*u));
 c+=vec3(.10,.18,.32)*band(u+.6,.2);
 if(kind==1.)c=vec3(.46,.79,.90)*(.75+.27*r.y);
 if(kind==2.)c=vec3(.80,.91,.98)*(.88+.12*n.y);
 if(kind==3.)c=vec3(.02,.12,.24)*(.86+.4*n.y);
 float rim=band(f-.59,.11);
 c=mix(c,vec3(.04,.1,.29),.72*rim);
 c+=vec3(.45,.44,.78)*band(f-.78,.078)+vec3(.52,.92,1.)*pow(f,7.);
 float light=band(h-.66,.048)*smoothstep(-.4,.35,-r.x)
 +.78*band(u-.82,.042)*smoothstep(-.7,.3,h)
 +.86*band(u+.83,.026)*smoothstep(-.93,.2,h)
 +.65*band(h+.84,.027)*smoothstep(-.2,.9,r.x)
 +.86*band(h-.83,.14)*band(u+.33,.28)
 +.84*band(u-.42,.08)*band(h+.45,.33);
 c+=vec3(.95,1.,1.)*light;
 if(kind==1.)c=mix(c,vec3(.15,.55,.72)+.42*n.z,.77);
 if(kind==0.){
   vec3 tint=vec3(.04,.85,.82)*band(P.y+.86,.57)*band(P.x-.13,.68);
   c+=tint*(.24+.25*pulse)+vec3(.19,.072,.16)*band(h-.38,.14);
   c=mix(c,vec3(.64,.9,1.),.13*band(n.z-.85,.16));
 }
 gl_FragColor=vec4(c,kind==0.?.925:1.);
}`

/** Load local GLBs, keep logo and exhibit clocks independent. */
export async function init(host,logo,pause){
 const loader=new GLTFLoader(),cache=new Map()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let stopped=false,selected,angle=0,dirty=true
 const pulse={value:.5}
 function stage(el){
   const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:false})
   const camera=new T.OrthographicCamera(-2,2,2,-2,.1,40)
   camera.position.z=10
   const scene=new T.Scene()
   el.append(renderer.domElement)
   renderer.domElement.addEventListener('webglcontextlost',()=>{el.classList.remove('ready');renderer.domElement.hidden=true})
   renderer.domElement.addEventListener('webglcontextrestored',()=>location.reload())
   new ResizeObserver(()=>{
     const w=el.clientWidth,h=el.clientHeight
     if(!w||!h)return
     renderer.setPixelRatio(Math.min(2,devicePixelRatio))
     renderer.setSize(w,h,false)
     const k=(el===logo?Math.max(3.55/w,1.15/h):4.45/Math.min(w,h))/2
     Object.assign(camera,{left:-w*k,right:w*k,top:h*k,bottom:-h*k})
     camera.updateProjectionMatrix()
     dirty=true
   }).observe(el)
   return {scene,draw(){renderer.render(scene,camera);el.classList.add('ready')}}
 }
 const main=stage(host),brand=stage(logo)
 function load(name){
   if(!cache.has(name))cache.set(name,loader.loadAsync('models/'+name+'.glb').then(g=>{
     const node=g.scene
     if(name!=='logo')node.traverse(o=>{
       if(o.isMesh)o.material=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,
         uniforms:{pulse,kind:{value:({Vein:1,Milk:2,Ink:3})[o.material.name]||0}}})
     })
     const mixer=new T.AnimationMixer(node)
     const clip=T.AnimationClip.findByName(g.animations,name==='logo'?'LogoIntro':'MedicalIdle')
     if(clip){
       const action=mixer.clipAction(clip)
       if(name==='logo'){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true}
       action.play()
     }
     return {node,mixer}
   }))
   return cache.get(name)
 }
 const mark=await load('logo')
 brand.scene.add(mark.node,new T.AmbientLight(0xffffff,1.65))
 const key=new T.DirectionalLight(0xffffff,2)
 key.position.set(1,3,5);brand.scene.add(key)
 function sync(){
   pause.disabled=reduced.matches
   if(reduced.matches){mark.mixer.update(2);angle=0;cache.get("heart")?.then(g=>g.mixer.setTime(0));pulse.value=.5}
   pause.title=reduced.matches?'Статичный режим':stopped?'Продолжить':'Пауза'
   pause.setAttribute('aria-label',pause.title)
   pause.querySelector('path').setAttribute('d',stopped&&!reduced.matches?'M7 5L18 12L7 19Z':'M8 5V19M16 5V19')
   dirty=true
 }
 pause.onclick=()=>{stopped=!stopped;sync()}
 reduced.onchange=sync
 sync()
 let last=performance.now()
 function frame(now){
   const step=Math.max(0,Math.min((now-last)/1000,.08))
   last=now
   const play=!stopped&&!reduced.matches
   if(play){
     mark.mixer.update(step)
     selected?.mixer.update(step)
     pulse.value=selected?.animated ? .5-.45*Math.cos(selected.mixer.time*Math.PI):.5
   }
   if(dirty||play&&mark.mixer.time<1.3)brand.draw()
   if(selected&&(dirty||play&&selected.animated)){
     selected.node.rotation.y=angle
     main.draw()
   }
   dirty=false
   requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 let drag
 host.onpointerdown=e=>{drag=e.clientX;host.setPointerCapture(e.pointerId)}
 host.onpointermove=e=>{
   if(drag==null||reduced.matches)return
   angle+=(e.clientX-drag)*.009;drag=e.clientX;dirty=true
 }
 host.onlostpointercapture=()=>drag=null
 let target
 return {async show(name){
   target=name
   main.scene.clear();selected=null;angle=0
   main.draw();host.classList.remove('ready')
   try{
     const next=await load(name)
     if(name!==target)return
     selected=next;selected.animated=name==='heart'
     main.scene.add(next.node)
     dirty=true
   }catch(error){console.warn(error)}
 }}
}


