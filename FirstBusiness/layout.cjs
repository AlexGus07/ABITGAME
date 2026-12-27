'use strict'
/** Keep the camera and quality controls accessible beside the task panel. */
module.exports=function layout(html){
 const style=`<style id="city-layout-fixes">
body #map #tripNote:not([hidden]){
 top:50%;bottom:auto;left:50%;transform:translate(-50%,-50%);z-index:9;
 width:min(300px,calc(100vw - 106px));max-width:none;text-align:center;pointer-events:auto;
}
@media(max-width:410px) and (min-height:561px){
 body #map .mapMode{display:flex;flex-direction:column;gap:2px;top:119px;width:62px;align-items:stretch}
 body #map .mapMode button{min-height:32px;padding:0 2px;width:100%;border-radius:8px}
 body.atlas #map .mapMode,body.onFoot #map .mapMode,body.sheetOpen #map .mapMode{display:none!important}
}
@media(max-width:850px) and (min-height:561px){
 body:not(.onFoot):has(>#talk52:not([hidden])) #map .mapButtons{
  bottom:213px;max-height:calc(100dvh - 452px);overflow-y:auto;scrollbar-width:thin;
 }
 body #map .mapButtons button{flex-shrink:0}
}
@media(min-width:1111px){
 body:not(.onFoot) #map .news{left:354px;max-width:calc(100vw - 862px)}
}
</style>`
 if(!html.includes('</head>'))throw Error('Missing head')
 html=html.replace('</head>',style+'\n</head>')
 // Keep the action on a close shop view clear of the actual sign and the top HUD.
 const old='Q=nt+112;ft=C/2'
 if(html.split(old).length!==2)throw Error('Missing close focus')
 html=html.replace(old,`Q=nt+112;ft=C/2;
 if(C>850&&st.startsWith('rent')){
  const edge=Ut(ot.x+ot.w*.45,ot.h-.37,ot.z+ot.d*.5+.16)
  ft=En(edge[0]+rt,rt,C-rt);Q=Math.max(nt+155,edge[1])
 }`)
 return html
}
