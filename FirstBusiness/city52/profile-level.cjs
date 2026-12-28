/** Move the level into the profile and remove the separate city overview tab. */
module.exports = function profileLevel(html) {
 const put = (from, to) => {
  if(!html.includes(from)) throw Error('HUD anchor missing: '+from.slice(0,100))
  html=html.replaceAll(from, () => to)
 }
 const cut = (start, end, replacement='') => {
  const a=html.indexOf(start), b=html.indexOf(end,a+start.length)
  if(a<0||b<0) throw Error('HUD section missing: '+start)
  html=html.slice(0,a)+replacement+html.slice(b)
 }
 put("detail('rankNum','Уровень','Layers','districts','Открытые районы и условия развития')+", '')
 put(" $('#rankNum').innerHTML=rank(s)", " if($('#rankNum'))$('#rankNum').innerHTML=rank(s)")
 put("(q[0]?.label||s.jobs?.[0]?.label||profile52.full())", "profile52.full()")
 put("profile52.full()+'</b>'", `profile52.full()+'</b><button type="button" class="profileLevel52" data-a="districts" title="Открытые районы и условия развития"><small>Уровень</small><span id="rankNum">'+rank(s)+' / 3 <progress max="3" value="'+rank(s)+'"></progress></span></button>'`)

 put("dockSpec.tabs.map((name,i)=>", "dockSpec.tabs.filter(name=>name!=='Карта').map((name,i)=>")
 put("['company','atlas','sheet','bidding','wallet','resources','reports','hint'][i]", "['company','sheet','bidding','wallet','resources','reports','hint'][i]")
 put("['BriefcaseBusiness','Map','ListChecks','Handshake','Wallet','Layers','ChartColumn','UserRound'][i]", "['BriefcaseBusiness','ListChecks','Handshake','Wallet','Layers','ChartColumn','UserRound'][i]")
 put("const labels=['Моя компания','Карта','Квесты','Тендеры','Банк','Ресурсы','Отчёты','Обучение']", "const labels=['Моя компания','Квесты','Тендеры','Банк','Ресурсы','Отчёты','Обучение']")
 put("const actions=['company','atlas','sheet','bidding','wallet','resources','reports','hint']", "const actions=['company','sheet','bidding','wallet','resources','reports','hint']")
 put("const icons=['Office','Map','ListChecks','Handshake','Landmark','Layers','ChartColumn','GraduationCap']", "const icons=['Office','ListChecks','Handshake','Landmark','Layers','ChartColumn','GraduationCap']")
 put(" if(!mode&&!tourStep)$('#dock [data-a=atlas]').setAttribute('aria-pressed',true)\n", '')
 put(" if(!mode&&tourStep===1)$('#dock [data-a=atlas]').setAttribute('aria-pressed',true)\n", '')
 cut(" document.body.classList.toggle('atlas',!!cityFilter)", ' clockHud()')
 cut("const filters=document.createElement('div')", "const delta=document.createElement('b')")
 put("let cityFilter='',selectedNode='',lastBalance,readCount=0", "let selectedNode='',lastBalance,readCount=0")
 put(" if(node&&cityFilter)return inspectNode(node)\n", '')
 put("return cityLinks(links)", "links.campus={action:'campus',title:sites().campus[0],html:icon('GraduationCap')+'<span>'+sites().campus[0]+'</span>'};return links")
 cut('function cityLinks(links)', 'function inspectNode(id)')
 put("+tool('atlas','Map','К помещениям')", '')
 put("+tool('atlas','Map','Вернуться к обзору')", '')
 cut('function resetAtlas(){', 'function businessAction(')
 cut(" case 'atlas':case 'filter':", " case 'inspect':")
 put(" case 'exitAtlas':resetAtlas();district?.reset();return true\n", '')
 put("closeModal();resetAtlas();cityAction(action)", "closeModal();selectedNode='';cityAction(action)")
 put("case 'visit':closeModal();closeSheet();cityFilter='all';syncDistrict();updateHud();inspectNode(val)", "case 'visit':closeModal();closeSheet();inspectNode(val)")
 put("document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cityFilter&&!modal.open)resetAtlas()})", '')
 put('if(cityFilter)resetAtlas()', '')
 put('folded,cityFilter].join()', 'folded].join()')
 html=html.replace('</head>',`<style>
 #hud #options{padding:7px 9px!important;gap:7px!important;height:auto!important;min-height:62px;border-radius:18px}
 #hud #options #queue52{gap:9px;padding-right:10px!important;border-right:1px solid #587798!important}
 #hud #options #queue52 div{min-width:130px;max-width:210px}
 #hud #options #queue52 .profileLevel52{display:flex;width:auto!important;min-height:0!important;height:auto;padding:2px 0!important;align-items:flex-start;flex-direction:column;gap:2px;background:transparent;border:0;border-radius:3px;color:#c5ddf3;text-align:left}
 #hud #options #queue52 .profileLevel52 small{font-size:10px;line-height:1.2}
 #hud #options #queue52 .profileLevel52 span{display:flex;align-items:center;gap:6px;font-size:12px;line-height:1.2}
 #hud #options #queue52 .profileLevel52 progress{width:64px;height:5px;margin:0;accent-color:#69d7f0}
 @media(max-width:850px){
  #hud #options{padding:4px 6px!important;gap:3px!important;min-height:46px}
  #hud #options #queue52 div{min-width:0;max-width:110px}
  #hud #options #queue52 .profileLevel52 progress{width:36px}
 }
 #hud #dock{grid-template-columns:repeat(7,minmax(0,1fr))}
 </style></head>`)
 return html
}
