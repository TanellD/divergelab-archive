import {createServer} from 'node:http'
import {readFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('./dist/',import.meta.url)))
const mime={html:'text/html',css:'text/css',js:'text/javascript',md:'text/plain',txt:'text/plain',json:'application/json',woff2:'font/woff2',svg:'image/svg+xml'}
const headers=Object.fromEntries(readFileSync('_headers','utf8').trim().split('\n').slice(1).map(line=>line.trim().split(': ')))
createServer((req,res)=>{
 const path=req.url.split('?')[0].slice(1)||'index'
 let file=path
 if(!/^(?:(?:experiments|icons|entries)\/)?[a-zA-Z0-9][\w.-]*$/.test(path)||!['HEAD','GET'].includes(req.method))file='404.html'
 else if(existsSync(path+'.html'))file=path+'.html'
 else if(!Object.hasOwn(mime,path.split('.').at(-1))||!existsSync(path))file='404.html'
 res.writeHead(file==='404.html'?404:200,{...headers,'Content-Type':mime[file.split('.').at(-1)]})
 res.end(readFileSync(file))
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
