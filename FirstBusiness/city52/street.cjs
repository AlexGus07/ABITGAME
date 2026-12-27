module.exports=put=>{
 put('/*streetKit*/',`
  // Authored esplanade lamps and timber seats, using the existing spacing.
  for(let j=-64;j<=64;j+=1){
   const x=j*.5,z=10.55+.012*x*x+.06*x
   if(j%5||Math.abs(x)<=1||Math.abs(x-5)<=1||Math.abs(x+5)<=1||x>9.2&&x<12.5)continue
   part(x,1.479,z-.38,.238,.047,.238,sill,'case')
   part(x,1.337,z-.38,.108,.072,.108,bronze,'case')
   part(x,.132,z-.38,.134,.21,.134,sill,'case')
   if(Math.abs(x)>8)for(const dz of [-.08,.08])part(x,.306,z-1.08+dz,1.08,.022,.023,0x6d4836)
  }
  for(const a of [-1,1]){
   part(-2.06+a*.464,.178,6.31,.04,.235,.73,0x617c91)
   part(-2.06+a*.464,.308,6.31,.064,.036,.75,0xd1dee3)
   for(let j=0;j<4;j++)part(10.9+a*1.45,.688,12.4+j*4.06,.144,.123,.144,0xffd48c,'case')
   part(-2.06+a*.22,1.05,6.627,.03,.454,.058,sill)
  }
 `)
 // Physical space UV on stone instances. Repeated grain without scaling by block size.
 put('function o(c,l,u,f,h,m,_,g="block",p=0){paths.prop',`r.map=Rs(32,32,ctx=>{
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
   const k=243+Math.round(11*Math.sin(71*x+32*y+7*x*y))
   ctx.fillStyle='rgb('+k+','+k+','+k+')';ctx.fillRect(x,y,1,1)
  }
 },true)
 r.map.wrapS=r.map.wrapT=1000
 r.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',\`#include <uv_vertex>
  #ifdef USE_INSTANCING
   vec3 meter=(instanceMatrix*vec4(position,1.)).xyz;
   vMapUv=vec2(meter.x+meter.y,meter.z+meter.y)*1.25;
  #endif\`)
 }
 function o(c,l,u,f,h,m,_,g="block",p=0){paths.prop`)
 put('d(x,.56,z+side*.46,.32,.05,.024,WHITE)','for(const edge of [-1,1])d(x+edge*.121,.56,z+side*.46,.078,.054,.024,WHITE)')
 put('d(x-.48,.41,z,.17,.33,.31,RED)','d(x-.48,.41,z,.17,.33,.31,RED);d(x-.48,.567,z,.178,.043,.322,INK);d(x+.45,.517,z,.41,.054,.44,WHITE)')
}
