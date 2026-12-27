'use strict'
/** Keep the original renderer, camera, shaders, character rig and quality profiles. */
module.exports = function optimize(html){
 const patch=(a,b)=>{
  if(html.split(a).length!==2)throw Error('Missing or ambiguous renderer anchor '+a)
  html=html.replace(a,()=>b)
 }
 // Instance capacity is not the number of visible meshes.
 patch('const cityView=(()=>{',`function uploadInstances(mesh){
  for(const a of [mesh.instanceMatrix,mesh.instanceColor]){
   if(!a||!mesh.count)continue
   a.clearUpdateRanges()
   a.addUpdateRange(0,mesh.count*a.itemSize)
   a.needsUpdate=true
  }
 }
const cityView=(()=>{`)
 patch('c.count=u,c.instanceMatrix.needsUpdate=!0,c.instanceColor.needsUpdate=!0','c.count=u,uploadInstances(c)')
 patch('if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}','if(mesh.visible)uploadInstances(mesh)')
 patch('if(layer.visible)layer.instanceMatrix.needsUpdate=true','if(layer.visible)uploadInstances(layer)')
 // The packed static batches have immutable transforms. Skip the common prefix and suffix.
 patch('return {mesh,A,B,radii,spans}','return {mesh,A,B,radii,spans,slots:new Int32Array(radii.length).fill(-1)}')
 patch('for(const {mesh,A,B,radii,spans} of banks){','for(const {mesh,A,B,radii,spans,slots} of banks){\n   let first=slots.length,last=-1')
 patch('for(let i=0;i<16;i++)dest[count*16+i]=A[j+i]',`if(slots[count]===n){count++;continue}
    slots[count]=n
    first=Math.min(first,count);last=count
    for(let i=0;i<16;i++)dest[count*16+i]=A[j+i]`)
 patch('mesh.count=count\n   for(let attr','mesh.count=count\n   if(last<0)continue\n   for(let attr')
 patch('if(count)attr.addUpdateRange(0,count*attr.itemSize)','attr.addUpdateRange(first*attr.itemSize,(last-first+1)*attr.itemSize)')
 // Batch rigid parts within each moving joint. Eye scales remain animated separately.
 patch('  function avatar(p){',`  const outfit=new T.MeshStandardMaterial({roughness:.83})
  function batchOutfit(root){
   const eyes=new Set(root.userData.eyes)
   const joints=[]
   root.traverse(node=>{if(!node.isMesh)joints.push(node)})
   for(const joint of joints){
    const groups=new Map()
    for(const obj of joint.children){
     if(!obj.isMesh||eyes.has(obj))continue
     if(!groups.has(obj.geometry))groups.set(obj.geometry,[])
     groups.get(obj.geometry).push(obj)
    }
    for(const [geo,list] of groups){
     if(list.length<2)continue
     const batch=new T.InstancedMesh(geo,outfit,list.length)
     list.forEach((obj,i)=>{
      obj.updateMatrix()
      batch.setMatrixAt(i,obj.matrix);batch.setColorAt(i,obj.material.color)
      joint.remove(obj)
     })
     joint.add(batch)
    }
   }
  }
  function avatar(p){`)
 patch('!==String(p.look)){o.remove(a);','!==String(p.look)){a.traverse(obj=>{if(obj.isInstancedMesh)obj.dispose()});o.remove(a);')
 patch('a.userData.style52=String(p.look);','if(p===me)batchOutfit(a)\n    a.userData.style52=String(p.look);')
 return html
}

