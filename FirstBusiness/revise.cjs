const fs=require('fs'),hash=b=>require('crypto').createHash('sha256').update(b).digest('hex')
const modules=['overview','guide','steps','money'].filter(n=>fs.existsSync(n+'.cjs'))
const sums=[]
for(const row of fs.readFileSync('preOverview/SHA256SUMS.txt','utf8').trim().split(/\r?\n/)){
 const [sha,name]=row.split('  ')
 let b=fs.readFileSync('preOverview/'+name)
 if(hash(b)!==sha)throw Error(name)
 if(name.startsWith('First-')){
 let h=b.toString()
 for(const n of modules)h=require('./'+n+'.cjs')(h)
 const district=x=>x.split('id="district-code">')[1].split('</script>')[0]
 if(district(h)!==district(b.toString()))throw Error('District changed')
 for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1])
 b=Buffer.from(h)
 }
 if(name==='Start.txt')b=Buffer.from(b.toString().replace(/^• В режиме «На улицу».*$/m,'• Выберите здание или тротуар на карте. Подсказки можно повторить через «Что делать дальше».'))
 fs.writeFileSync('game/'+name,b);sums.push(hash(b)+'  '+name)
}
fs.writeFileSync('game/SHA256SUMS.txt',sums.join('\n')+'\n')

