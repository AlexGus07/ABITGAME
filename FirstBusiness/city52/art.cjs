const kit=require('./kit.json')
module.exports=put=>{
 const layer=process.env.LAYER||'all'
 put('function finish(scene){\n  const geo=new Ie',`function finish(scene){
  // Append Blender mesh instances to the existing static frame draw.
  const kit=${JSON.stringify(kit)}
  function part(x,y,z,w,h,d,tint,shape='rail'){
   const col=new Dt(tint)
   for(const [a,b,c,i,j,k] of kit[shape]){
    const len=Math.hypot(i/w,j/h,k/d)
    pos.push(x+a*w,y+b*h,z+c*d);norm.push(i/w/len,j/h/len,k/d/len)
    rgb.push(col.r,col.g,col.b)
   }
  }
  const sill=0x28455b,bronze=0xd89853,lamp=0xffe6aa
  for(const [id,accent] of Object.entries({registration:0xab4435,design_studio:0x146d74,ad_agency:0xb95d31,recruitment:0x245786,hub:0x176991,pier:0x287a86,campus:0x805034,bank_tower:0x174895})){
   const bank=id==='bank_tower',uni=id==='campus',small=id==='hub'||id==='pier'
   const [x,,z,,,d]=Tn[id]||(uni?[-14.36,0,3.63,0,0,2.45]:id==='pier'?[-10.6,0,10.36,0,0,2.1]:[14.7,0,-9.6,0,0,4.35])
   const f=z+d/2+(bank?.34:.08)
   if(!uni&&!bank){
    part(x,.956,f+.36,1.94,.118,.872,accent)
    part(x,.883,f+.784,1.86,.037,.052,lamp)
    for(let i=-2;i<=2;i++)part(x+i*.31,1.022,f+.33,.046,.026,.625,bronze)
   }
   for(const sign of [-1,1]){
    const a=x+sign*(bank?.704:.615),front=f+(bank?.79:.39)
    part(a,.454,front,.113,.881,.128,sill)
    part(a,.537,front+.075,.062,.36,.039,lamp)
    part(a,.112,front,.17,.184,.174,accent)
    if(!small&&!uni){
     const u=x+sign*(bank?1.98:1.324)
     part(u,.167,front+.09,.394,.31,.362,sill,'case')
     part(u,.318,front+.09,.426,.053,.404,bronze,'case')
     part(u,.426,front+.09,.36,.185,.326,0x457553,'case')
    }
   }
   if(bank)part(x,.927,f+1.01,1.71,.045,.095,lamp)
  }
  for(const id of ['rent_01','rent_02','rent_03']){
   const [x,,z,w,,d]=Tn[id]
   for(const side of [-1,1]){
    const u=x+side*(w*.5-.08)
    part(u,.226,z+d/2+.03,.184,.435,.194,sill)
    part(u,.456,z+d/2+.03,.197,.046,.205,bronze)
   }
  }
  /*streetKit*/
  const geo=new Ie`)
 // Use measured width on tapered elevations and avoid smearing along narrow strips.
 put('Math.round(T/(t>6?.21:.32))','Math.round((T+o(1,p).distanceTo(o(1,p+1)))*.5/(t>6?.21:.32))')
 if(layer==='front')return
 if(require('fs').existsSync('street.cjs'))require('./street.cjs')(put)
 if(layer==='street')return
 if(require('fs').existsSync('people.cjs'))require('./people.cjs')(put,kit)
 if(layer==='art')return
 if(require('fs').existsSync('light.cjs'))require('./light.cjs')(put)
}
