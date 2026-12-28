/** Remove the map widget, its navigation handlers and its styles. */
module.exports = function removeMinimap(html) {
 const put = (from, to) => {
  if (!html.includes(from)) throw Error('Minimap anchor missing: '+from.slice(0,100))
  html=html.replaceAll(from, () => to)
 }
 const start=html.indexOf(" const lens=document.createElement('section')")
 const end=html.indexOf(' const toolbtn=',start)
 if(start<0||end<0) throw Error('Minimap widget not found')
 html=html.slice(0,start)+html.slice(end)
 put(`   for(const node of lens.querySelectorAll('[data-mini]')){
    const name=sites()[node.dataset.mini][0]
    node.title=name;node.setAttribute('aria-label',name+' · мини-карта')
    node.className=node.dataset.mini===mainNode()&&s.phase!=='pick'?'myDot':''
   }`, '')
 put('const {mini,mapcmd}=el.dataset', 'const {mapcmd}=el.dataset')
 put('  if(mini){closeSheet();closeModal();routes52.visit(mini);return}', '')
 put('let panning=false,view,debug=false,renderer,angle=0', 'let panning=false,view,debug=false,renderer')
 put('renderer=r;view=v;angle=v.yaw', 'renderer=r;view=v')
 put(`  const pointer=document.getElementById('northNeedle')
  if(pointer&&pointer._yaw!==angle){pointer._yaw=angle;pointer.style.transform='rotate('+(-angle)+'rad)'}`, '')

 // Split selector lists only at commas outside parentheses and brackets.
 const splitSelectors = selectors => {
  const parts=[]
  let depth=0, start=0
  for(let i=0;i<selectors.length;i++){
   const ch=selectors[i]
   if(ch==='('||ch==='[') depth++
   if(ch===')'||ch===']') depth--
   if(ch===','&&depth===0){parts.push(selectors.slice(start,i));start=i+1}
  }
  parts.push(selectors.slice(start))
  return parts
 }
 html=html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, block =>
  block.replace(/([^{}]+)\{([^{}]*)\}/g, (rule, selectors, body) => {
   if(!selectors.includes('#navigator')&&!selectors.includes('#northNeedle')) return rule
   selectors=selectors.replaceAll(',#navigator', '')
   const kept=splitSelectors(selectors).filter(s=>!s.includes('#navigator')&&!s.includes('#northNeedle'))
   return kept.length ? kept.join(',')+'{'+body+'}' : ''
  }))
 return html
}
