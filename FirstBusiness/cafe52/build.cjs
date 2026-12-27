const fs=require('fs'),hash=b=>require('crypto').createHash('sha256').update(b).digest('hex')
const entry=require('./entry.json'),sums=[]
for(const [c,n,pts] of entry){
 if(Math.abs(Math.hypot(...n)-1)>.001||!pts.flat().every(Number.isFinite))throw Error('geometry')
}
for(const row of fs.readFileSync('game/SHA256SUMS.txt','utf8').trim().split(/\r?\n/)){
 const [sha,name]=row.split('  ')
 let b=fs.readFileSync('game/'+name)
 if(hash(b)!==sha)throw Error(name)
 if(name.startsWith('First-')){
 const src=b.toString(),from='for(const [linen,n,points] of faces){\n   const color=new Dt(linen?0xffe6ba:ink)'
 if(src.split(from).length!==2)throw Error(name)
 const code="const entrance=id==='rent_02'\n  for(const [linen,n,points] of entrance?"+JSON.stringify(entry)+":faces){\n   const color=new Dt(entrance?linen:(linen?0xffe6ba:ink))"
 b=Buffer.from(src.replace(from,code))
 if(b.toString().replace(code,from)!==src)throw Error('unexpected diff')
 }
 fs.writeFileSync('cafe52/game/'+name,b);sums.push(hash(b)+'  '+name)
}
fs.writeFileSync('cafe52/game/SHA256SUMS.txt',sums.join('\n')+'\n')
