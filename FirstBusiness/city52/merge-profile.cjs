/** Place the profile and map actions in one panel at the top of the HUD. */
module.exports = function mergeProfile(html) {
 const put = (from, to) => {
  if(!html.includes(from)) throw Error('Profile panel anchor missing: '+from.slice(0,100))
  html=html.replaceAll(from, () => to)
 }
 put("document.body.append(pathLayer,strip)", "document.body.append(pathLayer);$('#options').prepend(strip)")
 put("let speed=stored('pace52')||4,raf=0", "let raf=0")
 put("s.profile52,s.lesson,speed,q.map", "s.profile52,s.lesson,q.map")
 put("   ui52('speed','×'+speed,'pace52')+(q.length?", "   (q.length?")
 put("  strip.querySelector('.pace52').title='Скорость пути · нажмите для смены'\n", '')
 put('let left=dt*1.72*speed', 'let left=dt*1.72')
 put(" function pace(){speed=speed===1?4:speed===4?12:1;remember('pace52',speed);display()}\n", '')
 put('clear,pace,q,get speed(){return speed}', 'clear,q')
 put("case 'speed':return routes52.pace()", '')
 put("× у портрета отменяет очередь. ×'+routes52.speed+' меняет скорость.", "× у портрета отменяет очередь.")
 put(' ×1, ×4 и ×12 меняют скорость ходьбы.', '')
 put('routes52.q[0]?.label,routes52.speed,folded', 'routes52.q[0]?.label,folded')
 html=html.replace('</head>',`<style>
 #hud #options{width:max-content!important;max-width:calc(100vw - 12px);align-items:center;gap:4px!important}
 #hud #options #queue52{position:static!important;inset:auto!important;display:flex;align-items:center;gap:7px;width:auto!important;padding:0 6px 0 0!important;margin:0!important;background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important}
 #hud #options #queue52[hidden]{display:none!important}
 #hud #options #queue52 button{flex-shrink:0;width:34px!important;min-height:34px!important;height:34px;padding:0!important}
 #hud #options #queue52 .self52{width:46px!important;height:50px;min-height:50px!important}
 #hud #options #queue52 div{min-width:0;max-width:160px}
 #hud #options #queue52 :is(small,b){display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 @media(max-width:600px){
  #hud #options #queue52 div{max-width:85px}
  #hud #options #queue52 .self52{width:34px!important;height:38px;min-height:38px!important}
  #hud #options #queue52 button{width:27px!important;min-height:29px!important;height:29px}
 }
 </style></head>`)
 return html
}
