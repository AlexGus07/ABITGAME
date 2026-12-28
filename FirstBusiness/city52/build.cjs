const fs=require('fs'),hash=b=>require('crypto').createHash('sha256').update(b).digest('hex')
process.chdir(__dirname)
const checkoutHashes=require('./checkout-sha256.json')
fs.mkdirSync('game',{recursive:true})
const sums=[]
for(const line of fs.readFileSync('base/SHA256SUMS.txt','utf8').trim().split(/\r?\n/)){
 const [sha,name]=line.split('  ')
 let b=fs.readFileSync('base/'+name)
 if(hash(b)!==sha){
  // Git may convert LF to CRLF on Windows. Verify against the pinned
  // repository content after normalizing line endings.
  const pin=checkoutHashes[name]
  const normalized=Buffer.from(b.toString('utf8').replace(/\r\n/g,'\n'))
  if(!pin||pin.original!==sha||hash(normalized)!==pin.lf)throw Error('Checksum mismatch: '+name)
  b=normalized
 }
 if(name.startsWith('First-')){
 let h=b.toString()
 const put=(a,v)=>{if(h.split(a).length!==2)throw Error(a);h=h.replace(a,()=>v)}
 put('active=false;root.hidden=true',`let seenUpdate=false;try{seenUpdate=localStorage.getItem('firstbiz.notice.01')==='yes'}catch{}
  if(!seenUpdate&&!document.getElementById('welcome01')){
   const note=document.createElement('dialog')
   note.id='welcome01'
   note.setAttribute('aria-labelledby','version01')
   note.innerHTML='<small>ПЕРВЫЙ БИЗНЕС</small><h2 id="version01">Новое обновление 0.1</h2><p>Добро пожаловать в деловой город! Мы обновили вход в кофейню и сделали управление картой на компьютере удобнее.</p><p>Спасибо, что играете и помогаете нам делать «Первый бизнес» лучше!</p><button type="button">Начать игру →</button>'
   document.body.append(note)
   note.onclose=()=>{try{localStorage.setItem('firstbiz.notice.01','yes')}catch{};end()}
   note.querySelector('button').onclick=()=>note.close()
   note.showModal()
   return
  }
  if(document.getElementById('welcome01')?.open){document.getElementById('welcome01').close();return}
  active=false;root.hidden=true`)
 put('</head>',`<style>
 body.showingIntro #welcome01{pointer-events:auto!important} #welcome01{box-sizing:border-box;width:min(440px,92vw);margin:auto;padding:clamp(20px,4vw,36px);background:#102844;color:#f4f9ff;border:1px solid #5486b0;border-radius:22px;box-shadow:0 20px 70px #02153066;text-align:left}
 #welcome01::backdrop{background:#071d35a3;backdrop-filter:blur(4px)}
 #welcome01 small{color:#75dbff;letter-spacing:2px;font-weight:800}
 #welcome01 h2{color:white;font-size:clamp(22px,4vw,28px);margin:10px 0}
 #welcome01 p{color:#d8eaff;font:500 16px/1.5 system-ui;margin:12px 0}
 #welcome01 button{display:block;width:100%;margin-top:22px;background:#1664ca;color:white;border:1px solid #74baff;border-radius:12px;padding:13px;font-size:16px;font-weight:700}
 </style></head>`)
 const hint='Левая кнопка — идти. Удерживайте правую и тяните — двигать карту'
 put('S(i,"pointerdown",L=>{L.button===0&&','S(i,"contextmenu",L=>{if(L.pointerType!=="touch")L.preventDefault()}),S(i,"pointerdown",L=>{const right=L.pointerType==="mouse"&&L.button===2;(right||L.button===0)&&')
 put('P.set(L.pointerId,{x:L.clientX','P.set(L.pointerId,{right,x:L.clientX')
 put('if(cityView.panning||L.shiftKey)','if(H.right||(L.pointerType!=="mouse"&&(cityView.panning||L.shiftKey)))')
 put('else{I.yaw-=st*.007','else if(L.pointerType!=="mouse"){I.yaw-=st*.007')
 put('!dt&&Math.hypot(L.clientX-H.fromX','!H.right&&!dt&&Math.hypot(L.clientX-H.fromX')
 put(" tools3.insertAdjacentHTML('afterbegin',toolbtn('pan'"," if(matchMedia('(pointer:coarse)').matches)tools3.insertAdjacentHTML('afterbegin',toolbtn('pan'")
 put("sky.onpointerdown=e=>{ptr=","sky.oncontextmenu=e=>{if(e.pointerType!=='touch')e.preventDefault()};sky.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==2)return;ptr=")
 put('Перетаскивайте карту для поворота. Кнопка со стрелками перемещает камеру.',"'+(matchMedia('(pointer:coarse)').matches?'Перетаскивайте карту для поворота. Кнопка со стрелками перемещает камеру.':'"+hint+".')+'")
 put("Это пример рядом с вами. Можно выбрать и другое дело.')","Это пример рядом с вами. Можно выбрать и другое дело.')+(tap()?'':'<br>"+hint+".')")
 if(fs.existsSync('art.cjs'))require('./art.cjs')(put)
 h=require('./high-quality.cjs')(h)
 h=require('./remove-minimap.cjs')(h)
 h=require('./merge-profile.cjs')(h)
 h=require('./profile-level.cjs')(h)
 h=require('./hud-layout.cjs')(h)
 const zoomOrder="tools3.innerHTML=cam('minus','Отдалить','Minus')+cam('plus','Приблизить','Plus')+"
 if(!h.includes(zoomOrder))throw Error('Zoom buttons not found')
 h=h.replace(zoomOrder,"tools3.innerHTML=cam('plus','Приблизить','Plus')+cam('minus','Отдалить','Minus')+")
 const buttonStripe='.mapButtons button:nth-child(odd):not(:first-child){box-shadow:-5px 0 0 -4px #dae1ec}'
 if(!h.includes(buttonStripe))throw Error('Map button stripe rule not found')
 h=h.replace(buttonStripe,'')
 const camIcon="icon(ic)+(show?'<span>'+label+'</span>':'')"
 if(!h.includes(camIcon))throw Error('Map button labels not found')
 h=h.replace(camIcon,"'<span>'+label+'</span>'+icon(ic)")
 h=h.replace(/const toolbtn=\(n,txt,svg\)=>[^\r\n]*/, line =>
  line.replace("+svg+'</button>'", "+'<span>'+txt.split(' · ')[0]+'</span>'+svg+'</button>'"))
 h=h.replace('</head>',`<style>
 #map .mapButtons{background:transparent!important;box-shadow:none!important;border:0!important;backdrop-filter:none!important;padding:0;overflow:visible!important;max-height:none!important}
 #map .mapButtons button{display:grid;place-items:center;position:relative;background:#102441!important;border:1px solid #587798!important;border-radius:12px;color:#eef8ff}
 #map .mapButtons button svg{display:block;flex-shrink:0}
 #map .mapButtons button span{display:none!important;position:absolute!important;right:calc(100% + 8px)!important;left:auto!important;top:50%!important;transform:translateY(-50%);padding:8px 12px;background:#102441;border:1px solid #587798;border-radius:11px;color:#eef8ff;font-size:13px;font-weight:700;line-height:1.2;white-space:nowrap;pointer-events:none}
 #map .mapButtons button:hover span,#map .mapButtons button:focus-visible span{display:block!important}
 </style></head>`)
 b=Buffer.from(h)
 }
 fs.writeFileSync('game/'+name,b);sums.push(hash(b)+'  '+name)
}
fs.writeFileSync('game/SHA256SUMS.txt',sums.join('\n')+'\n')


