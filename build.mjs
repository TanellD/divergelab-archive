import {readFileSync,writeFileSync,readdirSync,mkdirSync,rmSync,lstatSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {fields} from './assets/fields.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>{
 if(!lstatSync(f).isFile())throw Error('Expected a regular file '+f)
 return readFileSync(f,'utf8').replaceAll('\r\n','\n').trim()
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const repo=process.env.ARCHIVE_REPO??'TanellD/divergelab-archive'
if(repo&&!/^[\w-]+\/[\w.-]+$/.test(repo))throw Error('Expected owner/repo')
function parse(file){
 const invalid=reason=>{throw Error(file+' — '+reason)}
 if(!/^[a-z0-9][a-z0-9.-]{2,65}\.md$/.test(file))invalid('invalid filename')
 const text=read('entries/'+file)
 if(text.length>8000||/[<>\u0000-\u0009\u202a-\u202e]/.test(text))invalid('plain text only')
 const match=/^---\n(.+?)\n---\n\n## Finding\n(.+?)\n\n## Context\n(.+?)\n\n## Takeaway\n(.+)$/s.exec(text)
 if(!match)invalid('follow template.md')
 const [,header,summary,lesson,takeaway]=match
 const e={id:file.slice(0,-3),summary,lesson,takeaway}
 const keys='title date category author source url tags repo section kind'.split(' ')
 for(const line of header.split('\n')){
  const [key,...rest]=line.split(': ')
  if(!keys.includes(key)||key in e)invalid('unknown or repeated field '+key)
  e[key]=rest.join(': ').trim()
 }
 e.kind??='paper'
 if(!['paper','experiment'].includes(e.kind))invalid('unknown kind')
 for(const k of [...keys,'summary','lesson','takeaway']){
  if(e.kind==='experiment'&&['source','url'].includes(k)&&!(k in e))continue
  if(['repo','section'].includes(k)&&!(k in e))continue
  if(!e[k]?.trim()||e[k].length>({title:110,summary:350,takeaway:280,lesson:4000}[k]||300))invalid('check '+k)
 }
 e.discipline=Object.keys(fields).find(k=>fields[k].includes(e.category))
 if(!e.discipline)invalid('unknown category')
 if(!/^\d{4}-\d\d-\d\d$/.test(e.date)||!Number.isFinite(Date.parse(e.date))||new Date(e.date).toISOString().slice(0,10)!==e.date)invalid('invalid date')
 for(const link of [e.url,e.repo].filter(Boolean)){
  const u=new URL(link)
  if(!link.startsWith('https://')||u.username||u.password||u.search||u.hash||/\s/.test(link))invalid('use canonical HTTPS links')
 }
 e.tags=e.tags.split(',').map(t=>t.trim())
 if(e.tags.length>5||e.tags.some(t=>!t||t.length>36))invalid('check tags')
 return e
}
const entries=readdirSync('entries').map(parse).sort((a,b)=>b.date.localeCompare(a.date))
function sourceKey(e){
 if(!e.url)return 'experiment:'+e.title.toLowerCase().replace(/\s+/g,' ')
 const u=new URL(e.url)
 if(/^(www\.)?arxiv\.org$/.test(u.hostname))return u.pathname.replace(/^\/(abs|pdf)\//,'arxiv:').replace(/(v\d+)?(\.pdf)?\/?$/,'')
 return u.href.replace(/\/$/,'').toLowerCase().replace('https://dx.doi.org/','https://doi.org/')
}
if(!entries.length||new Set(entries.map(sourceKey)).size!==entries.length)throw Error('Missing or duplicate sources')
const out='dist/'
mkdirSync(out,{recursive:true})
if(!lstatSync('dist').isDirectory())throw Error('Expected local dist directory')
for(const child of readdirSync(out))rmSync(out+child,{force:true,recursive:true})
for(const path of ['icons','experiments','entries'])mkdirSync(out+path,{recursive:true})
const emit=(file,data)=>writeFileSync(out+file,data)
const assets='archive.js crow.svg curated.css fields.js inter-license.txt inter.woff2 jetbrains-mono-license.txt jetbrains-mono.woff2 lucide-license.txt reading.css safety.css scene.js space-grotesk-license.txt space-grotesk.woff2 style.css theme.css theme.js'.split(' ')
const icons='plus search shield-check sliders-horizontal chevron-down brain table-2 chart-no-axes-combined scan-eye settings-2 bot sparkles sigma terminal shield flask-conical bookmark file-text arrow-left arrow-up-right'.split(' ')
for(const path of [...assets,...icons.map(i=>'icons/'+i+'.svg')]){
  if(!lstatSync('assets/'+path).isFile())throw Error(path)
  emit(path,readFileSync('assets/'+path))
}
function page(path,title,body){
 emit(path+'.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | Diverge Lab</title><link rel="icon" href="/crow.svg">
<script src="/theme.js"></script><script defer src="/scene.js"></script><script type="module" src="/archive.js"></script>
${['theme','style','safety','reading','curated'].map(s=>`<link rel="stylesheet" href="/${s}.css">`).join('')}
<link rel="alternate" type="application/json" href="/archive.json"></head><body>
<header><div class="wrap"><a class="brand" href="/"><img src="/crow.svg" alt="">Diverge Lab</a>
<nav data-theme-menu><a id="archive" href="/">Archive</a><a id="lessons" href="/lessons">Lessons</a>
${['index','lessons'].includes(path)?'<button id="saved">Saved</button>':'<a href="/?saved=1">Saved</a>'}
<a href="/agent">Agent mode</a></nav>
<a class="primary" href="/policies#contribute"><img src="/icons/plus.svg" alt="">Contribute</a></div></header>
${body}
<footer class="wrap"><a href="/policies">About</a><a href="/policies#terms">Terms of use</a><a href="/policies#copyright">Copyright &amp; reports</a><a href="/policies#privacy">Privacy</a><a href="mailto:hello@divergelab.org">hello@divergelab.org</a></footer></body></html>`)
}
page('index','Archive',read('browse.html'))
page('lessons','Lessons',read('browse.html'))
for(const e of entries){
 const t=esc(e.title)
 emit('entries/'+e.id+'.md',read('entries/'+e.id+'.md')+'\n')
 page('experiments/'+e.id,e.title,`<main id="reader" data-id="${e.id}">
 <div class="readingTools wrap"><a id="return" href="/?discipline=${e.discipline}">← Back to archive</a><button id="saveStudy">Save</button></div>
 <div class="readingHero"><canvas width="540" height="144" data-scene="${e.discipline}" aria-hidden="true"></canvas>
 <div class="wrap"><div class="kicker">${esc(e.category)} / ${e.kind==='experiment'?'Original experiment':'Paper summary'}</div><h1>${t}</h1>
 <div class="byline">${esc(e.author)} · ${e.date}</div><div class="tags">${e.tags.map(tag=>`<span>${esc(tag)}</span>`).join('')}</div></div></div>
 <div class="wrap readingLayout"><div class="prose"><p class="abstract">${esc(e.summary)}</p>
 <div class="study"><h2>What the study found</h2><p>${esc(e.lesson)}</p></div>
 <div class="study"><h2>Editorial takeaway</h2><p>${esc(e.takeaway)}</p></div></div>
 <aside class="readingPanel references"><h2>${e.kind==='experiment'?'Contributor report':'Original research'}</h2>
 ${e.kind==='experiment'?'<p>Self-reported results. Independent replication has not been verified.</p>':''}
 ${e.url?`<a href="${esc(e.url)}">${esc(e.source||'Supporting evidence')} ↗</a>`:''}
 ${e.section?`<p>See ${esc(e.section)}</p>`:''}
 ${e.repo?`<a href="${esc(e.repo)}">Code repository ↗</a>`:''}
 <a href="/entries/${e.id}.md" download>Download Markdown ↓</a>
 <a href="/policies#copyright">Report an issue</a></aside></div></main>`)
}
page('policies','About & publishing',read('policies.html').replace('<!-- repo -->',repo?`<p><a href="https://github.com/${repo}">Open the contribution repository ↗</a></p>`:'<p>Public submissions are paused. You can prepare a draft locally.</p>'))
page('agent','Agent mode',read('agent.html'))
page('404','Page unavailable','<main class="guide wrap"><h1>Page unavailable</h1><a href="/">Browse the archive</a></main>')
emit('archive.json',JSON.stringify(entries))
emit('index.json',JSON.stringify(entries.map(({id,title,discipline,tags,kind})=>({id,title,discipline,tags,kind}))))
for(const f of ['template.md','experiment.md','contribution.json','llms.txt','SKILL.md','_headers'])emit(f,read(f)+'\n')
console.log('Built',entries.length,'entries in curated/dist')
