'use strict'
/** Patch only the interaction layer of the verified 5.2 copies. */
module.exports=function overview(h){
 const cut=(a,b,t='')=>{let i=h.indexOf(a),j=h.indexOf(b,i+1);if(i<0||j<0)throw Error(a);h=h.slice(0,i)+t+h.slice(j)}
 cut(' const peers=new Map(),keys=', ' const el=(parent,tag', ' const peers=new Map(),pins=document.createDocumentFragment()\n')
 h=h.replace("button('switch','MapPinned','На улицу')+",'')
 cut(' let firstWalk=true;', ' const pop=el(body', ' const roomBtn=nav.children[0]\n')
 cut(' function frozen(){return cityIntro',' window.mountCity=',` function refresh(){window.city3D?.redraw();flatDraw?.()}
 function halt(){me.walk=false}
 function exit(){refresh()}
`)
 cut('   if(!walking)return cityView.atDoor','  function crowd()',`   return cityView.atDoor&&cityView.quality!=='low'&&Math.hypot(c.position.x-a.x,c.position.z-a.z)<14.2
  }
`)
 cut('   if(!walking){\n    if(active)', ' // Lightweight projection',`   if(s.profile52){avatar(me);routes52.project(project)}
  }
  return {paint:draw,redraw,upgrade,crowd,footprints(){}}
 }
`)
 cut('  function sprite(p,x,y,size)',"  sky.addEventListener('pointerdown',e=>sky.origin52", '  flatDraw=layout\n')
 cut("  if(a==='switch')walking", "  if(a==='room')rooms()")
 cut("  new MutationObserver(()=>{\n   if(s.phase==='pick'){firstWalk", '})()\n', '  refresh()\n }\n return {ready,exit,light,me}\n')
 h=h.replace('if(street.action(act))return true;','').replaceAll('if(street.walking)street.exit()', 'street.exit()')
 .replaceAll('||street.walking','').replaceAll('&&!street.walking','').replace('if(street.walking)return false','')
 .replace('!walking&&p===me','p===me').replaceAll('||walking)return',')return').replace('hidden||!walking||','hidden||')
 .replace("if(s.phase!=='pick'&&!walking)enter()",'').replace('  dirty=true\n })\n function ready()', ' })\n function ready()')
 .replace("   case \"walk\":return street.enter()",'').replace(/'<button class="outline" data-lab="walk".*?<\/button>'\+/,'')
 .replace(/После выбора бизнеса нажмите «На улицу».*?<\/p>/,'Выберите здание для действия у входа или тротуар для перемещения.</p>')
 .replace(/Чтобы увидеть участников, выберите бизнес и выйд[^<]+/,'Для совместной игры нужен сервер.').replace('задания, прогулка и','задания, маршруты и')
 .replace(",land=el(container,'div','cityLand')",'')
 return h
}
