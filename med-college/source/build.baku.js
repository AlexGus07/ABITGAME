const dir=params.dir, pi=Math.PI, {sin,cos}=Math
const sc=C.scene
sc.render.fps=30
sc.frame_start=1;sc.frame_end=121
const add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]), mul=(a,k)=>a.map(v=>v*k),unit=a=>mul(a,1/Math.hypot(...a)),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
function spline(p,n=6){
 let out=[]
 for(let i=0;i<p.length-1;i++){
 let a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c
 for(let j=0;j<n;j++){
 let t=j/n
 out.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k])))))
 }}
 return out.concat([p.at(-1)])
}
let parts={},root
function begin(name){
 parts={}
 root=D.objects.new(name,null);sc.collection.objects.link(root)
}
function surface(mat,rows,N,fn){
 let {v,f}=parts[mat]??={v:[],f:[]},start=v.length
 rows.forEach((row,i)=>{
 for(let j=0;j<N;j++){
 let [x,y,z]=fn(row,2*pi*j/N,i)
 v.push([x,-z,y])
 let a=start+i*N+j,b=start+i*N+(j+1)%N
 if(i)f.push([a-N,b-N,b,a])
 }})
}
// Parallel transport keeps swept vessel walls continuous through bends.
function tube(points,r,mat='Glass',N=28,lip=false){
 let p=spline(points.map(a=>[...a.slice(0,3),a[3]??r])),u=[0,0,1]
 if(lip){
 let end=p.at(-1),d=unit(add(end.slice(0,3),p.at(-2),-1))
 for(let [h,w] of [[.06,1.04],[.13,1.03],[.18,.97],[.18,.81],[.12,.76],[-.2,.77],[-.9,.78],[-.95,.001]])p.push([...add(end.slice(0,3),d,h*end[3]),end[3]*w])
 }
 let frames=p.map((q,i)=>{
 let t=unit(add((p[i+1]||q).slice(0,3),p[i-1]||q,-1))
 if(lip&&i>=p.length-9)t=unit(add(p.at(-9).slice(0,3),p.at(-10),-1))
 if(Math.hypot(...cross(t,u))<.001)u=[1,0,0]
 let b=unit(cross(t,u));u=cross(b,t)
 return [q,u,b]
 })
 surface(mat,frames,N,([[x,y,z,w],a,b],t)=>add(add([x,y,z],a,w*cos(t)),b,w*sin(t)))
}
function lathe(rows,mat='Glass',N=52,front=false){
 surface(mat,rows,N,([x,y,z,r,h=r],t)=>front?[x+r*cos(t),y+h*sin(t),z]:[x+r*cos(t),y,z-h*sin(t)])
}
function oval(x,y,z,w,h,d,m='Glass'){
 lathe(Array.from({length:25},(_,i)=>{let t=pi*(i/24-.5);return [x,y+h*sin(t),z,w*cos(t),d*cos(t)]}),m,40)
}
function finish(clip){
 for(let [name,{v,f}] of Object.entries(parts)){
 let mesh=D.meshes.new(root.name+name);mesh.from_pydata(v,[],f);mesh.update()
 let o=D.objects.new(mesh.name,mesh);sc.collection.objects.link(o);o.parent=root
 let mat=D.materials.get(name)||D.materials.new(name)
 mat.diffuse_color=name=='Milk'?[.86,.97,1,1]:name=='Ink'?[.01,.07,.19,1]:[.06,.68,.87,1]
 mat.roughness=.13; mesh.materials.append(mat)
 mesh.polygons.foreach_set('use_smooth',new Uint8Array(f.length).fill(1))
 }
 if(clip){
 let intro=clip=='LogoIntro'
 for(let i=0;i<= (intro?3:4);i++){
 let frame=1+i*(intro?10:30),s=intro?[.01,.79,.98,1][i]:1
 root.scale=[s,s,s];root.rotation_euler=[0,0,intro?[-.68,-.32,-.06,0][i]:[0,.104,0,-.104,0][i]]
 root.location=[0,0,intro?0:[0,.095,0,-.095,0][i]]
 for(let data_path of ['rotation_euler','scale','location'])root.keyframe_insert(data_path,{frame})
 }
 root.animation_data.action.name=clip
 }
 sc.frame_set(31);C.view_layer.update()
 bpy.ops.object.select_all({action:'DESELECT'})
 root.select_set(true);for(let o of root.children)o.select_set(true)
 C.view_layer.objects.active=root
 bpy.ops.export_scene.gltf({filepath:dir+'site/models/'+root.name+'.glb',use_selection:true,export_animation_mode:'ACTIONS',export_force_sampling:false})
}
begin('heart')
const profile=spline([[.67,-1.86,0,.002,.002],[.59,-1.8,0,.26,.33],[.4,-1.59,0,.55,.57],[.2,-1.29,0,.83,.76],[.04,-.87,0,1.06,.92],[-.03,-.39,0,1.17,.98],[-.05,.05,0,1.13,.91],[-.04,.38,0,.93,.73],[0,.62,0,.56,.47],[0,.69,0,.001,.001]],8)
function body([x,y,z,w,h],t){
 let l=1+.026*cos(3*t+y*1.6)+.018*sin(5*t-y)-.049*Math.exp(-Math.pow((cos(t)-.21+.18*y)/.13,2))
 return [x+w*cos(t)*l,y,-h*sin(t)*l]
}
surface('Glass',profile,96,body)
oval(-.87,.17,-.02,.52,.62,.65);oval(.81,.29,-.08,.56,.55,.63)
tube([[-.85,.22,-.16],[-1,.87,-.22],[-1.24,1.42,.02]],.255,'Glass',40,true)
tube([[-.29,.21,.23],[-.4,.91,.04],[-.22,1.33,-.1],[.21,1.44,-.17],[.57,1.15,-.31],[.59,.18,-.52]],.32,'Glass',48)
for(let [x,y,a,r] of [[-.27,1.91,-.22,.16],[.09,2,.05,.139],[.39,1.86,.26,.152]])
 tube([[x,1.24,-.09],[x+a*.35,1.62,-.09],[x+a,y,.06]],r,'Glass',32,true)
tube([[-.36,-.02,.47,.41],[-.15,.54,.56,.35],[.37,.96,.46,.29],[.86,1.05,.35,.245],[1.37,.88,.52,.236]],.3,'Glass',48,true)
tube([[.62,.49,-.23],[1,.68,-.21],[1.33,.56,-.1]],.16,'Glass',32,true)
tube([[-.2,.5,.38],[-.72,.69,.46],[-1.34,.73,.4]],.17,'Glass',32,true)
function vein(path,r){
 let line=spline(path,2).map(([y,k],i,a)=>{
 let row=profile.reduce((b,c)=>Math.abs(c[1]-y)<Math.abs(b[1]-y)?c:b)
 let [x,_,z]=body(row,-Math.acos(k))
 return [x,y,z+.004,r*(1-.91*i/a.length)]
 })
 tube(line,r,'Vein',10)
}
vein([[.41,.2],[.16,.19],[-.16,.265],[-.52,.38],[-.88,.5],[-1.22,.52],[-1.62,.58]],.049)
vein([[.22,.18],[.13,-.25],[-.11,-.54],[-.21,-.78],[-.48,-.98]],.046)
vein([[-.08,-.51],[-.34,-.42],[-.49,-.48],[-.92,-.43]],.024)
vein([[-.27,.293],[-.45,.12],[-.56,-.12],[-.84,-.19],[-1.17,-.42]],.026)
vein([[-.78,.47],[-1,.21],[-1.14,.11],[-1.57,-.15]],.023)
vein([[.1,.2],[-.07,.58],[.02,.86],[.17,.99]],.037)
vein([[-.49,.38],[-.62,.65],[-.87,.86]],.024)
finish('MedicalIdle')
function disc(x,y,z,r,m='Milk',h=.09){
 lathe([[0,0],[.01,.92],[.035,1],[h,1],[h+.032,.92],[h+.033,0]].map(([a,w])=>[x,y,z+a,r*w]),m,48,true)
}
begin('scope')
for(let s of [-1,1]){
 tube([[0,-.16,0],[s*.52,.06,0],[s*.7,.67,0],[s*.73,1.42,0],[s*.56,1.65,0],[s*.35,1.59,0]],.057,'Milk',16)
 tube([[0,-.16,0],[s*.52,.06,0],[s*.7,.67,0]],.098)
 oval(s*.35,1.59,0,.15,.097,.097,'Ink')
}
tube([[0,-.12,0],[-.1,-.77,0],[-.77,-1.12,0],[-1.42,-.75,0],[-1.29,-.28,0],[-.78,-.46,0],[-.54,-1.35,0],[.19,-1.68,0],[1.04,-1.3,0],[1.12,-.66,0]],.092)
disc(1.11,-.33,0,.46,'Glass',.23);disc(1.11,-.33,.23,.39);disc(1.11,-.33,.33,.31,'Ink');disc(1.11,-.33,.42,.26,'Glass')
finish()
begin('pressure')
lathe([[-1,0],[-1,.66],[-.92,.74],[.85,.74],[.92,.67],[.92,.61],[.85,.59],[-.9,.59],[-1,.66]].slice(1).map(([y,r])=>[-.86,y+.34,-.6,r]),'Ink')
for(let y of [-.56,1.14])lathe([[0,.747],[.074,.747]].map(([d,r])=>[-.86,y+d,-.6,r]),'Milk')
tube([[-1,-.35,0],[-1.34,-1.38,0],[-.45,-1.66,0],[.16,-1.27,0],[.26,-.33,0]],.06,'Glass')
tube([[-.7,-.36,-.4],[-.85,-1.06,-.4],[.88,-1.42,-.4],[1.28,-.85,-.12]],.063,'Glass')
oval(1.26,-.43,0,.34,.62,.34,'Ink');oval(1.26,.15,0,.14,.21,.14,'Milk')
disc(.27,.44,.03,.87,'Glass',.38);disc(.27,.44,.44,.74)
for(let i=-12;i<=12;i++){
 let t=i*.202
 tube([i%3?.55:.47,.63].map(r=>[.27+r*sin(t),.44+r*cos(t),.57]),.016,'Ink',6)
}
tube([[.45,.29,.58,.055],[.27,.44,.58,.043],[-.11,.76,.58,.005]],.04,'Ink',12)
disc(.27,.44,.58,.1,'Ink')
finish()
begin('bottle')
function bottle(rows,m){lathe(rows.map(([y,r])=>[0,y,0,r]),m)}
bottle([[-1.64,0],[-1.64,.86],[-1.61,.96],[-1.53,1],[-1.44,1],[.56,1],[.72,.96],[.91,.73],[.98,.65],[1.34,.65],[1.35,0]],'Glass')
bottle([[1.1,0],[1.1,.75],[1.14,.79],[1.66,.79],[1.72,.73],[1.72,0]],'Milk')
for(let i=0;i<42;i++){
 let t=2*pi*i/42
 tube([[.787*cos(t),1.18,.787*sin(t)],[.787*cos(t),1.62,.787*sin(t)]],.024,'Milk',8)
}
bottle([[-1.18,1.008],[.38,1.008]],'Milk')
for(let i=0;i<2;i++)tube(i?[[0,-.74,1.01],[0,-.06,1.01]]:[[-.34,-.4,.953],[0,-.4,1.01],[.34,-.4,.953]],.108,'Glass',16)
finish()
begin('logo')
for(let x of [-.41,1.27]){
 let points=Array.from({length:13},(_,i)=>[x+.31*sin(i*pi/6),.42*cos(i*pi/6),0])
 tube(points,.084,'Milk',14)
}
for(let p of [[[-1.65,-.42],[-1.54,-.38],[-1.49,-.28],[-1.42,.39],[-1,.39],[-1,-.42]],[[.19,-.42],[.19,.39],[.76,.39]]]){
 for(let i=1;i<p.length;i++)tube([p[i-1].concat(0),p[i].concat(0)],.084,'Milk',14)
 for(let [x,y] of p)lathe(Array.from({length:9},(_,i)=>[x,y-.084*cos(i*pi/8),0,.084*sin(i*pi/8)]),'Milk',14)
}
finish('LogoIntro')
sc.frame_set(31)
for(let [i,name] of ['heart','scope','pressure','bottle','logo'].entries()){
 let holder=D.objects.new('Display '+name,null);sc.collection.objects.link(holder);holder.location=[(i-2)*4,0,0];D.objects.get(name).parent=holder
}
return await ba.session.save({path:dir+'source/Studio.blend'})
