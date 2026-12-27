const fs=require('fs'),http=require('http')
const html=fs.readFileSync(__dirname+'/game/First-Business-5.2-Qwen.html')
http.createServer((req,res)=>{
 if(req.url!=='/First-Business-5.2-Qwen.html'){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 res.end(html)
}).listen(52732,'127.0.0.1')

