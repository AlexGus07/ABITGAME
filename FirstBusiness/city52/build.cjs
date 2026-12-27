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
 b=Buffer.from(h)
 }
 fs.writeFileSync('game/'+name,b);sums.push(hash(b)+'  '+name)
}
fs.writeFileSync('game/SHA256SUMS.txt',sums.join('\n')+'\n')


