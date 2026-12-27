const http = require('node:http'), fs=require('node:fs'), path=require('node:path')
const root=path.join(__dirname,'site')
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.glb':'model/gltf-binary','.ttf':'font/ttf','.pdf':'application/pdf','.png':'image/png'}
http.createServer((req,res)=>{
 let name
 try{name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)}catch{res.writeHead(400).end();return}
 const file=path.resolve(root,'.'+(name==='/'?'/index.html':name))
 if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return}
 res.setHeader('Content-Type',types[path.extname(file)]||'text/plain')
 res.setHeader('Cache-Control','no-cache')
 res.setHeader('X-Robots-Tag','noindex')
 res.setHeader('Content-Length',fs.statSync(file).size)
 fs.createReadStream(file).pipe(res)
}).listen(8290,'127.0.0.1',()=>console.log('http://127.0.0.1:8290/'))
