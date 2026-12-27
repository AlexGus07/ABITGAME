'use strict'
/** Synchronize transient city controls with the active save. */
module.exports=function routes(html){
 const patch=(a,b)=>{
  if(html.split(a).length!==2)throw Error('Missing or ambiguous route anchor '+a)
  html=html.replace(a,()=>b)
 }
 patch("profile52:s.profile52};routes52.clear();baseline=", "profile52:s.profile52};routes52.clear();routes52.init();baseline=")
 patch("routes52.clear();routes52.init();finishTour();closeSheet();closeModal();district?.reset();toast('Прогресс восстановлен')",
 `if(street.walking)street.exit()
  routes52.clear();routes52.init();finishTour();closeSheet();closeModal()
  if(cityFilter)resetAtlas()
  district?.reset();toast('Прогресс восстановлен')`)
 patch('const [x,z]=Array.isArray(s.spot52)?s.spot52:[.1,8.65]',`const pos=s.spot52
  const [x,z]=Array.isArray(pos)&&pos.length===2&&pos.every(Number.isFinite)&&paths.valid(...pos)?pos:[.1,8.65]`)
 return html
}
