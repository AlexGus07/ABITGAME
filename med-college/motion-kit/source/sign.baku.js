// Run after refine.baku.js in the same Blender session.
const f=D.fonts.load('C:/Windows/Fonts/arialbd.ttf')
const txt=D.curves.new('Wordmark','FONT');txt.font=f;txt.body='НОВЫЕ ЗНАНИЯ';txt.align_x='CENTER';txt.align_y='CENTER';txt.extrude=.032;txt.bevel_depth=.003;txt.bevel_resolution=2;txt.resolution_u=6
const original=D.objects.new('Nameplate',txt);C.scene.collection.objects.link(original);C.view_layer.update()
const old=D.actions.get('LogoIntro')
if(old&&old.users===0)D.actions.remove(old)
const scene=C.scene,dir=params.dir
const title=D.objects.get('Nameplate')
bpy.ops.object.select_all({action:'DESELECT'})
title.select_set(true);C.view_layer.objects.active=title
bpy.ops.object.convert({target:'MESH'})
const word=C.view_layer.objects.active
const root=D.objects.new('Knowledge',null);scene.collection.objects.link(root)
function paint(o,name,rgb){
 let mat=D.materials.new(name);mat.diffuse_color=[...rgb,1];mat.roughness=.21;o.data.materials.append(mat)
}
word.parent=root;word.rotation_euler=[Math.PI/2,0,0];word.location=[0,0,-1.978]
paint(word,'Lettering',[.94,.985,1])
// Trace coordinates in a 576x324 source frame. Front is negative Blender Y.
function strip(name,outline,depth,rgb){
 const points=outline.map(([x,y])=>[(x-291)*.02,(151-y)*.02])
 const cx=points.reduce((s,p)=>s+p[0],0)/4,cy=points.reduce((s,p)=>s+p[1],0)/4
 const v=[],f=[[3,2,1,0],[12,13,14,15]]
 for(const [d,s] of [[-.16,.977],[-.137,1],[.134,1],[.16,.977]]){
   for(let [x,z] of points)v.push([(x-cx)*s,d,(z-cy)*s])
 }
 for(let i=0;i<12;i++){
   let j=i%4==3?i-3:i+1;f.push([i,j,j+4,i+4])
 }
 const mesh=D.meshes.new(name);mesh.from_pydata(v,[],f);mesh.update()
 const o=D.objects.new(name,mesh);scene.collection.objects.link(o);o.parent=root;o.location=[cx,depth,cy]
 paint(o,name,rgb)
 return o
}
const left=strip('Rise',[[197.5,185],[260,39.5],[313.3,39.5],[265.5,150.6]],.012,[.002,.08,.28])
const bar=strip('Bridge',[[197.5,185],[297.5,134.5],[313,173],[224.5,221.5]],0,[.003,.064,.19])
const right=strip('Return',[[285.5,104.5],[313.3,39.5],[385,218.5],[331.5,218.5]],-.012,[.002,.125,.32])
for(let [frame,x,z] of [[1,-.17,-.63],[13,.05,.22],[25,0,-.045],[36,0,0],[77,0,0]]){
 root.rotation_euler=[x,0,z];root.keyframe_insert('rotation_euler',{frame})
}
root.animation_data.action.name='LogoIntro'
scene.frame_set(77);C.view_layer.update()
for(let o of [root,word,left,bar,right])o.select_set(true)
C.view_layer.objects.active=root
bpy.ops.export_scene.gltf({filepath:dir+'preview/models/logo.glb',use_selection:true,export_animation_mode:'ACTIONS',export_force_sampling:false})
const holder=D.objects.new('Display sign',null);scene.collection.objects.link(holder);holder.location=[0,0,5];root.parent=holder
return await ba.session.save({path:dir+'source/Motion.blend'})
