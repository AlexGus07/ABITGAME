/** Preserve the existing top panel layout when building the game. */
module.exports = function hudLayout(html) {
 const anchor="document.body.append(hud);document.body.append(coach)"
 if(!html.includes(anchor))throw Error('HUD anchor missing')
 html=html.replace(anchor,`document.body.append(hud);document.body.append(coach)
 const topHud=document.createElement('div');topHud.id='topHud52'
 const stack=document.createElement('div');stack.id='financeStack52'
 stack.append(hud.querySelector('#options'),hud.querySelector('.moneyStrip'))
 const brandDock=document.createElement('div');brandDock.id='brandDock52'
 brandDock.append(hud.querySelector('.gameBrand'))
 topHud.append(stack);hud.append(brandDock,topHud)
 const measureHud=()=>{
  hud.style.setProperty('--top-hud-height',topHud.getBoundingClientRect().height+'px')
  document.documentElement.style.setProperty('--brand-height52',brandDock.getBoundingClientRect().height+'px')
  document.documentElement.style.setProperty('--top-height52',topHud.getBoundingClientRect().height+'px')
  const goal=document.querySelector('#goal52')
  if(goal){
   const rect=goal.getBoundingClientRect()
   document.documentElement.style.setProperty('--goal-center52',(rect.left+rect.width/2)+'px')
  }
  const milestones=hud.querySelector('#milestones')
  hud.style.setProperty('--milestone-height',(milestones?.getBoundingClientRect().height||0)+'px')
 }
 const hudObserver=new ResizeObserver(measureHud);hudObserver.observe(topHud);hudObserver.observe(brandDock)
 queueMicrotask(()=>{
  const goal=document.querySelector('#goal52')
  if(goal)hudObserver.observe(goal)
  const milestones=hud.querySelector('#milestones')
  if(milestones){
   const finance=document.createElement('button');finance.type='button';finance.dataset.a='finance';finance.textContent='Финансы'
   milestones.prepend(finance);stack.append(milestones);hudObserver.observe(milestones)
  }
  measureHud()
 })
 measureHud()`)
 return html.replace('</head>',`<style>
 #hud #topHud52{position:absolute;top:10px;left:12px;right:12px;display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;pointer-events:none;z-index:12}
 #hud #topHud52>*{pointer-events:auto}
 #hud #topHud52 .gameBrand{position:static!important;transform:none!important;margin-right:auto;padding:5px 8px!important}
 #hud #topHud52 .moneyStrip,#hud #topHud52 #options{position:static!important;inset:auto!important;transform:none!important;width:auto!important;max-width:none!important;height:auto!important;min-height:0!important;margin:0!important;flex:0 0 auto}
 #hud #topHud52 .moneyStrip{padding:4px!important;gap:3px!important}
 #hud #topHud52 .moneyStrip button{min-height:34px!important;height:38px!important;padding:3px 7px!important}
 #hud #topHud52 #options{padding:5px 7px!important;gap:4px!important}
 #hud #topHud52 #queue52{padding-right:7px!important;gap:6px}
 #hud #topHud52 #queue52 div{min-width:110px;max-width:170px}
 #hud #topHud52 #options>button{width:34px!important;min-height:34px!important;height:34px;padding:4px!important}
 #hud #milestones{top:calc(var(--top-hud-height,56px) + 20px)!important;left:12px!important;bottom:auto!important}
 #hud #mission{top:calc(var(--top-hud-height,56px) + var(--milestone-height,0px) + 30px)!important}
 #hud #stageCard{top:calc(var(--top-hud-height,56px) + 20px)!important;right:12px!important;left:auto!important}
 @media(max-width:900px){
  #hud #topHud52{top:6px;left:6px;right:6px;gap:5px}
  #hud #topHud52 #queue52 div{min-width:85px;max-width:110px}
  #hud #topHud52 .moneyStrip button{padding:2px 4px!important}
  #hud #topHud52 #options>button{width:28px!important;min-height:30px!important;height:30px}
 }
 @media(max-width:700px){
  #hud #topHud52{justify-content:space-between}
  #hud #topHud52 .moneyStrip{order:1;flex:1 0 100%;justify-content:space-between}
  #hud #topHud52 #options{order:2}
  #hud #topHud52 .gameBrand{order:3;margin-left:auto;margin-right:0}
  #hud #stageCard{display:none!important}
  #hud #milestones{left:6px!important}
 }
 #hud #topHud52 #financeStack52{display:flex;flex-direction:column;align-items:stretch;gap:6px;margin-left:auto;max-width:100%;pointer-events:auto}
 #hud #financeStack52 #options{background:#152a40!important;box-shadow:none!important;border:1px solid #587798!important;border-radius:16px!important;justify-content:flex-end}
 #hud #financeStack52 #options #queue52{background:transparent!important;box-shadow:none!important;border:0!important;border-radius:0!important;margin-right:auto!important}
 #hud #financeStack52 #queue52 button:last-child{border-radius:0!important;background:transparent!important;border:0!important;box-shadow:none!important}
 #hud #financeStack52 .moneyStrip{justify-content:space-between}
 #hud #topHud52 #financeStack52 #milestones{position:static!important;inset:auto!important;transform:none!important;display:flex!important;flex-wrap:nowrap!important;align-items:center;justify-content:space-between;box-sizing:border-box;width:100%;max-width:100%;overflow-x:auto;gap:3px;padding:4px 6px;border-radius:12px;pointer-events:auto}
 #hud #topHud52 #financeStack52 #milestones button{flex:1 0 auto;min-width:0;min-height:28px;padding:3px 8px;font-size:12px;white-space:nowrap}
 #hud #brandDock52{position:fixed;top:10px;left:var(--goal-center52,152px);transform:translateX(-50%);z-index:13;pointer-events:auto}
 #hud #brandDock52 .gameBrand{display:flex!important;position:static!important;inset:auto!important;transform:none!important;margin:0!important;padding:5px 8px!important}
 #hud #brandDock52 .dual{display:inline-flex!important;align-items:center}
 #hud #brandDock52 .dual img{display:block!important}
 #hud #topHud52{left:auto;right:12px;top:10px;max-width:calc(100vw - 24px)}
 #hud #financeStack52{width:max-content}
 body #goal52{top:calc(var(--brand-height52,48px) + 18px)!important}
 #hud #mission{top:calc(var(--top-hud-height,56px) + 22px)!important}
 @media(max-width:700px){
  #hud #topHud52{align-items:flex-start;top:calc(var(--brand-height52,48px) + 12px);left:6px;right:6px;max-width:none}
  #hud #topHud52 #financeStack52{order:1;width:100%;margin-left:0}
  #hud #financeStack52 .moneyStrip{justify-content:space-between;flex-wrap:wrap}
  #hud #financeStack52 #options{justify-content:flex-end}
  #hud #brandDock52{top:6px}
  #hud #topHud52 #financeStack52 #milestones button{padding:3px 5px;font-size:11px}
  body #goal52{top:calc(var(--brand-height52,48px) + var(--top-height52,100px) + 20px)!important}
 }
 </style></head>`)
}
