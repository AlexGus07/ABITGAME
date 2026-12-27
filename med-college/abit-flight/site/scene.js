import * as T from 'three'
import {GLTFLoader} from './vendor/examples/jsm/loaders/GLTFLoader.js'

// Studio reflections and simulated absorption in view space, one pass per mesh.
const vertexShader=`
varying vec3 N,P;
void main(){
 N=normalMatrix*normal;
 vec4 v=modelViewMatrix*vec4(position,1.);
 P=position;
 gl_Position=projectionMatrix*v;
}`
const fragmentShader=`
varying vec3 N,P;
uniform float pulse,kind,opacity;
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
 gl_FragColor=vec4(c,opacity*(kind==0.?.925:1.));
}`



// Separate front paints preserve the direction of the three folds in the supplied video.
const signShader=`
varying vec3 N,P;
uniform float panel,glint,opacity;
void main(){
 vec3 n=normalize(N);
 float h=panel==1.?(.5+P.x/2.3):(.5+P.y/3.5);
 float t=smoothstep(.02,.94,panel==2.?h:1.-h);
 vec3 low=vec3(.055,.137,.216);
 vec3 high=panel==2.?vec3(0.,.325,.58):vec3(0.,.408,.63);
 vec3 c=mix(low,high,t);
 if(panel==3.)c=vec3(.97,.99,1.);
 float edge=1.-abs(n.z);
 c=mix(c,vec3(.38,.75,.93),edge*.64);
 c+=vec3(.7,.93,1.)*exp(-pow(abs((gl_FragCoord.x-glint)/32.),2.))*(.21+edge);
 gl_FragColor=vec4(c,opacity);
}`

/** One shared canvas. A local camera offset keeps each pivot on its own screen path. */
export async function makeView(host,config){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true})
 renderer.autoClear=false
 renderer.setClearColor(0,0)
 const loader=new GLTFLoader(), camera=new T.PerspectiveCamera(12,1,.1,500)
 const entries={}
 const names=['logo',...Object.keys(config.models)]
 const materials={Vein:1,Milk:2,Ink:3,Bridge:1,Rise:2,Return:0}
 await Promise.all(names.map(async name=>{
   const g=await loader.loadAsync('models/'+name+'.glb')
   const uniforms={pulse:{value:.5},opacity:{value:1},glint:{value:-500}}
   g.scene.traverse(o=>{
     if(!o.isMesh)return
     const id=materials[o.material.name]||0
     o.material=new T.ShaderMaterial({vertexShader,fragmentShader:name==='logo'?signShader:fragmentShader,
       side:T.DoubleSide,uniforms:{...uniforms,kind:{value:id},panel:{value:id}}})
   })
   const mixer=new T.AnimationMixer(g.scene)
   const clips={}
   for(const c of g.animations){
     const action=mixer.clipAction(c)
     action.play();action.paused=true;clips[c.name]=action
   }
   const outer=new T.Group()
   const gaze=new T.Group()
   gaze.add(g.scene)
   outer.add(gaze)
   entries[name]={outer,clips,mixer,uniforms}
 }))
 const fly=flightRig(entries,renderer,await fetch('./camera.json').then(r=>r.json()))
 let width,height,dpr
 host.append(renderer.domElement)
 return {
   resize(w,h){
     width=w;height=h;dpr=Math.min(devicePixelRatio,2,3200/Math.max(w,h))
     renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
   },
   fly,begin(){renderer.clear()},
   draw({name,x,y,base,depth,opacity,roll,yaw,lookX=0,lookY=0,focus,idle,intro}){
     const {outer,clips,mixer,uniforms}=entries[name]
     const sign=name==='logo'
     const action=clips[sign?'LogoIntro':config.models[name].clip]
     action.time=action.getClip().duration*(sign?intro:focus)
     if(clips.MedicalIdle)clips.MedicalIdle.time=idle%clips.MedicalIdle.getClip().duration
     mixer.update(0)
     uniforms.opacity.value=opacity
     uniforms.pulse.value=name==='heart' ? .5-.43*Math.cos(idle*Math.PI)+.6*Math.sin(focus*Math.PI):.5
     uniforms.glint.value=(x+base*(intro*2.15-.72))*dpr
     
     outer.children[0].rotation.set(lookY,lookX,0,"YXZ")
     if(!sign&&intro===1)return
     const distance=(sign?4.12:4.48)/(2*Math.tan(Math.PI/30))
     camera.position.z=distance*depth
     camera.setViewOffset(base,base,base/2-x,base/2-y,width,height)
     renderer.clearDepth()
     renderer.render(outer,camera)
   }
 }
}






// All four roots share a world and a single depth buffer. Only the rig travels.
function flightRig(entries,renderer,path){
 const world=new T.Scene(),eye=new T.PerspectiveCamera(42,1,.08,120)
 const V=a=>new T.Vector3(...a), names=Object.keys(path.models)
 for(const name of names){
   const root=entries[name].outer
   root.position.copy(V(path.models[name]))
   world.add(root)
 }
 const curve=new T.CatmullRomCurve3(path.camera.map(V),false,'catmullrom',.42)
 // Small stationary depth cues remain visible even between the last two objects.
 let seed=217
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const dust=[]
 for(let i=0;i<850;i++)dust.push(random()*44-31,random()*24-12,random()*74-64)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(dust,3))
 const points=new T.Points(geometry,new T.PointsMaterial({color:0xb8edff,size:.055,transparent:true,opacity:.38,depthWrite:false}))
 points.material.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize = min(gl_PointSize, 3.0);\n#include <logdepthbuf_vertex>')
   shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>', 'if(distance(gl_PointCoord, vec2(0.5))>0.5) discard;\n#include <clipping_planes_fragment>')
 }
 world.add(points)
 // Stationary guide rings in the spaces between the exhibits.
 const guides=[]
 for(let k=1;k<=4;k++){
   const center=V(path.models[names[k-1]])
   for(const z of [-4,-9]){
     const pts=[]
     for(let j=0;j<180;j++){
       const angle=j*Math.PI/90
       pts.push(new T.Vector3(5.4*Math.cos(angle),3.7*Math.sin(angle),0))
     }
     const ring=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xb8fcff,transparent:true,depthWrite:false}))
     ring.position.copy(center).add(new T.Vector3(z*.30,0,z))
     ring.rotation.set(.21,k%2 ? .28:-.24,k%2 ? .32:-.32)
     guides.push(ring);world.add(ring)
   }
 }
 const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
 const lerp=T.MathUtils.lerp
 return function fly(p,{w,h,heart,end},still){
   const leg=Math.min(p,4)
   const i=Math.min(3,Math.floor(leg)),t=leg-i
   // Nonzero velocity at stops, more time for reading near the four views.
   const u=lerp(t,smooth(0,1,t),.65),s=i+u
   eye.position.copy(curve.getPoint(s/4))
   // Follow the last tangent behind the campus and contact panels. The
   // logarithmic falloff keeps the fixed guide rings in the distance.
   const tail=Math.max(0,p-4)
   const drift=4*Math.log1p(1.4*tail)
   if(tail)eye.position.addScaledVector(V(path.camera[4]).sub(V(path.camera[3])),drift/16)
   const origin=smooth(0,1,s)
   const arc=Math.sin(Math.PI*s)**2
   const dir=V([.125*origin-.095*arc,-.05*origin+.025*arc,-1])
   eye.lookAt(eye.position.clone().add(dir))
   const start=4.48/(2*Math.tan(Math.PI/30))
   const focal=lerp(start*heart.size/4.48,end.size*8.08/4.48,origin)
   const ax=lerp(heart.x,end.x,origin),ay=lerp(heart.y,end.y,origin)
   eye.fov=T.MathUtils.radToDeg(2*Math.atan(h/(2*focal)))
   eye.setViewOffset(w,h,w/2-ax,h/2-ay,w,h)
   eye.updateMatrixWorld()
   const audit={progress:p,camera:eye.position.toArray(),forward:dir.toArray(),models:{}}
   for(const [j,name] of names.entries()){
     const {outer,uniforms}=entries[name]
     const q=outer.position.clone().applyMatrix4(eye.matrixWorldInverse)
     const depth=-q.z
     const ndc=outer.position.clone().project(eye)
     const x=(ndc.x+1)*w/2,y=(1-ndc.y)*h/2
     const far=1-smooth(10,22,depth)*(1-arc)*(w/h<1.38 ? .94:.52)
     const opacity=still?Number(j===Math.max(0,p-1)):j===0&&p<=1?1:
       (1-smooth(.10,.72,tail))*far*(1-smooth(17,44,depth))*smooth(.4,2,depth)*(j===0?1:smooth(0,.58,p))
     outer.visible=opacity>.001
     uniforms.opacity.value=opacity
     audit.models[name]={position:outer.getWorldPosition(new T.Vector3()).toArray(),depth,x,y,width:4.48*focal/Math.max(.1,depth),opacity}
   }
   for(const ring of guides){
     const dist=-ring.position.clone().applyMatrix4(eye.matrixWorldInverse).z
     ring.visible=!still&&dist>2&&dist<36&&p>0
     ring.material.opacity=(.065+.23*arc)*smooth(2,6,dist)*(1-smooth(18,36,dist))*smooth(0,.5,p)
   }
   points.visible=!still&&p>0
   points.material.opacity=(.66-.32*smooth(0,1,tail))*smooth(0,.6,p)
   renderer.clearDepth()
   renderer.render(world,eye)
   return audit
 }
}

