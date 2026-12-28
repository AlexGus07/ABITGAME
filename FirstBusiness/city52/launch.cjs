/** Build the current game and open it in the default Windows browser. */
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const { spawn, spawnSync } = require('node:child_process')

const port = 52733
const url = `http://127.0.0.1:${port}/First-Business-5.2-Qwen.html`
const health = `http://127.0.0.1:${port}/launcher-health`
const game = path.join(__dirname, 'game', 'First-Business-5.2-Qwen.html')
const marker = 'firstbusiness-city52-launcher'

function isRunning() {
  return new Promise(resolve => {
    const request = http.get(health, response => {
      let body = ''
      response.setEncoding('utf8')
      response.on('data', chunk => { body += chunk })
      response.on('end', () => resolve(response.statusCode === 200 && body === marker))
    })
    request.setTimeout(800, () => request.destroy())
    request.on('error', () => resolve(false))
  })
}

async function launch() {
  if (process.argv.includes('--serve')) {
    http.createServer((request, response) => {
      if (request.url === '/launcher-health') {
        response.end(marker)
      } else if (request.url === '/' || request.url === '/First-Business-5.2-Qwen.html') {
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
        fs.createReadStream(game).on('error', () => response.destroy()).pipe(response)
      } else {
        response.writeHead(404).end()
      }
    }).listen(port, '127.0.0.1')
    return
  }

  const build = spawnSync(process.execPath, [path.join(__dirname, 'build.cjs')], { stdio: 'inherit' })
  if (build.error || build.status !== 0) throw new Error('Сборка игры не удалась')
  if (!await isRunning()) {
    const server = spawn(process.execPath, [__filename, '--serve'], {
      detached: true, stdio: 'ignore', windowsHide: true
    })
    server.unref()
    for (let attempt = 0; attempt < 30 && !await isRunning(); attempt++) {
      await new Promise(resolve => setTimeout(resolve, 200))
    }
    if (!await isRunning()) throw new Error(`Не удалось запустить сервер на порту ${port}`)
  }
  const browser = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], {
    detached: true, stdio: 'ignore', windowsHide: true
  })
  browser.on('error', error => { console.error(error.message); process.exitCode = 1 })
  browser.unref()
  console.log(url)
}

launch().catch(error => { console.error(error.message); process.exitCode = 1 })
