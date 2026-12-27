'use strict'
const canopy=require('./model/canopy.json')
/** Install the Blender export without replacing the authored scene or adding a loader. */
module.exports=function terrace(html){
 const patch=(a,b)=>{
  if(html.split(a).length!==2)throw Error('Missing or ambiguous art anchor '+a)
  html=html.replace(a,()=>b)
 }
 const pilot=process.env.PILOT==='1'
 const at=pilot?"id==='rent_02'":"id.startsWith('rent')"
 patch("put(x,.95,front+.32,1.82", "if(!("+at+")){put(x,.95,front+.32,1.82")
 patch("1.78,.024,.026,brass,'trim');","1.78,.024,.026,brass,'trim');}")
 patch('function bakedFrames(){',`// Terrace, Blender / Baku. Local game coordinates relative to the original entrance.
function installAwnings(scene,targets){
 const faces=${JSON.stringify(canopy)}
 const cloth=Rs(32,32,ctx=>{
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
   const stitch=Math.cos((x+y)*Math.PI/4)*Math.sin((x-y)*Math.PI/4)
   const dx=Math.round(128+15*Math.cos(x*Math.PI/4))
   const dy=Math.round(128+14*stitch)
   ctx.fillStyle='rgb('+dx+','+dy+',254)';ctx.fillRect(x,y,1,1)
  }
 },true)
 const weave=Rs(32,32,ctx=>{
  for(let y=0;y<32;y++){
   ctx.fillStyle='rgb(0,'+Math.round(210+24*Math.sin(y*Math.PI/4))+',0)'
   ctx.fillRect(0,y,32,1)
  }
 },true)
 for(const tex of [cloth,weave])tex.wrapS=tex.wrapT=1000
 const mat=new Nn({vertexColors:true,side:we,roughness:.93,normalMap:cloth,roughnessMap:weave})
 for(const [id,ink] of Object.entries({rent_02:0x126c72,rent_01:0xa94e35,rent_03:0x284977})){
  if(!(${at}))continue
  const p=targets[id],co=[],ns=[],uv=[],rgb=[],ix=[]
  for(const [linen,n,points] of faces){
   const color=new Dt(linen?0xffe6ba:ink)
   const start=co.length/3
   for(const [x,y,z,u,v] of points){
    co.push(x,y,z);ns.push(...n);uv.push(u,v);rgb.push(color.r,color.g,color.b)
   }
   for(let j=2;j<points.length;j++)ix.push(start,start+j-1,start+j)
  }
  const geo=new Ie
  for(const [key,data,size] of [['position',co,3],['normal',ns,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(key,new le(data,size))
  geo.setIndex(ix)
  const roof=new he(geo,mat)
  roof.position.set(p.x,0,p.z+p.d/2+.08)
  roof.name='Маркиза · '+id;p.awning=roof;scene.add(roof)
 }
}
function bakedFrames(){`)
 patch('h.finish();paths.setup();','installAwnings(o,m);h.finish();paths.setup();')
 patch('if(!p||!st.open){line=[];return}',`for(const key of o){
  const shop=t[key]
  if(shop.awning)shop.awning.visible=!(st.open&&!st.paused&&(
   shop===p&&(st.assets.includes('patio')||st.assets.includes('counter')||st.decisions.includes('reserve1'))||
   st.assets.includes('branch')&&shop===t[o[(st.place+1)%3]]
  ))
 }
 if(!p||!st.open){line=[];return}`)
 patch('r.toneMappingExposure=1.015','r.toneMappingExposure=.985')
 patch('new _s(0xf4f8ff,0xd3cabb,2.02),u=new vs(0xfff3dd,2.28);u.position.set(-11,22,10)',
       'new _s(0xe4efff,0xffe1c7,2.21),u=new vs(0xffeed3,2.12);u.position.set(-13,19,12)')
 // Align the baked penumbra with the key. Keep a single 1536px atlas and a 64px contact decal.
 patch('M=.49*E,v=-.46*E','M=Math.min(8.7,.62*E),v=-Math.min(8.1,.57*E)')
 patch('h.shadowBlur=g*.33','h.shadowBlur=g*.46')
 patch("g.addColorStop(.4,'rgba(28,43,59,.43)')","g.addColorStop(.4,'rgba(28,43,59,.33)')")
 patch('m.scale.set(.516,.288,1)','m.scale.set(.63,.34,1)')
 patch('L.geometry?.dispose(),L.material?.map?.dispose(),','L.geometry?.dispose(),L.material?.normalMap?.dispose(),L.material?.roughnessMap?.dispose(),L.material?.map?.dispose(),')
 return html
}
