'use strict'
const fs=require('fs'),crypto=require('crypto'),path=require('path')
const hash=data=>crypto.createHash('sha256').update(data).digest('hex')
const [dest='game',...patches]=process.argv.slice(2)
if(!/^[a-zA-Z0-9_-]+$/.test(dest)||dest==='original')throw Error('Use a separate output directory')
fs.mkdirSync(dest,{recursive:true})
const manifest=[]
for(const line of fs.readFileSync('original/SHA256SUMS.txt','utf8').trim().split(/\r?\n/)){
 const [expected,name]=line.split('  ')
 let data=fs.readFileSync(path.join('original',name))
 if(hash(data)!==expected)throw Error('Original hash mismatch: '+name)
 if(name.startsWith('First-Business-')){
  let html=data.toString('utf8')
  for(const patch of (patches.length?patches:['logic','qa','render','art','routes','layout']))html=require('./'+patch+'.cjs')(html)
  data=Buffer.from(html)
 }
 fs.writeFileSync(path.join(dest,name),data)
 manifest.push(hash(data)+'  '+name)
}
fs.writeFileSync(path.join(dest,'SHA256SUMS.txt'),manifest.join('\n')+'\n')

