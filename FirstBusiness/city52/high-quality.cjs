/** Remove the quality picker and use the high rendering settings. */
module.exports = function highQuality(html) {
 const put = (from, to) => {
  if (!html.includes(from)) throw Error('Quality anchor missing: '+from.slice(0,100))
  html = html.replaceAll(from, () => to)
 }
 put(" const key='ng.quality'\n const read=(k,f)=>{try{return localStorage.getItem(k)||f}catch{return f}}\n let quality=read(key,'balanced'),panning=false,view,debug=false,renderer,angle=0\n const pixel=()=>({low:330000,balanced:800000,high:1800000})[quality]||800000",
     " let panning=false,view,debug=false,renderer,angle=0")
 put(" function choose(q){quality=q;try{localStorage.setItem(key,q)}catch{}}", '')
 put("get quality(){return quality},", '')
 put('choose,pixel,pan,collect', 'pan,collect')
 put('{quality,frames:', "{quality:'high',frames:")
 put("cityView.quality!=='low'&&", '')
 put("if(cityView.quality!=='low')for", 'for')
 put("const quality=cityView.quality", '')
 put("(E?(Ft?({low:163000,balanced:245000,high:382000})[cityView.quality]:({low:294000,balanced:590000,high:1050000})[cityView.quality]):cityView.pixel())",
     '(E?1050000:1800000)')
 put('Jt>0&&st&&L-Jt>74?J++:st&&(J=Math.max(0,J-1)),!Ft&&J>=5&&(Ft=!0,wt()),', '')
 put(',i.dataset.quality=Ft?"economy":"normal"', '')
 put("let speedMode=false,flight=false,ornaments=[]", 'let flight=false,ornaments=[]')
 put("(speedMode&&!near||E&&Ft&&quality!=='high')?2:(!near||speedMode||E)?1:0", '(!near||E)?1:0')
 put('speedMode?32:22', '22')
 put('speedMode||Ft&&!cityView.atDoor', 'Ft&&!cityView.atDoor')
 put('quality(fast){speedMode=fast;wt();Et()},', '')
 put("quality(fast){sky.classList.toggle('quick',fast)},", '')
 put('let district,fast=false,reduced=false,failed=false,flightTimer;', 'let district,reduced=false,failed=false,flightTimer;')
 put("fast=localStorage.getItem('district.quality')==='fast';", '')
 put(" if(target.dataset.mode){fast=target.dataset.mode==='fast';try{localStorage.setItem('district.quality',fast?'fast':'nice')}catch{}quality()}", '')
 put("const bar=document.createElement('div'),tools3=document.createElement('div');", "const tools3=document.createElement('div');")
 put("bar.className='mapMode';tools3.className='mapButtons';host.append(bar,tools3);", "tools3.className='mapButtons';host.append(tools3);")
 put('bar.hidden=false;', '')
 put('function quality(){vista.qualityUI()}', '')
 put(" const choices=['low','balanced','high']", '')
 put(` function qualityUI(){
  fast=cityView.quality==='low'
  bar.innerHTML=choices.map((q,i)=>'<button data-profile="'+q+'" aria-pressed="'+(q===cityView.quality)+'">'+['Эконом','Баланс','Высоко'][i]+'</button>').join('')
  district?.quality(fast)
 }`, '')
 put('const {profile,mini,mapcmd}=el.dataset', 'const {mini,mapcmd}=el.dataset')
 put('  if(profile){cityView.choose(profile);qualityUI();return}', '')
 put('return {update,qualityUI,audio,score}', 'return {update,audio,score}')
 put('quality();', '')
 html=html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, block =>
  block.replace(/([^{}]+)\{([^{}]*)\}/g, (rule, selectors, body) => {
   if(selectors.includes('data-mode=')) return ''
   if(!selectors.includes('.mapMode')&&!selectors.includes('#citySky.quick')) return rule
   const remaining=selectors.split(',').filter(s=>!s.includes('.mapMode')&&!s.includes('#citySky.quick'))
   return remaining.length ? remaining.join(',')+'{'+body+'}' : ''
  }))
 return html
}
