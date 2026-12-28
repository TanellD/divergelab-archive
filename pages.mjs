import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const project=process.env.ARCHIVE_REPO?.split('/')[1]
if(!/^[a-zA-Z0-9_-]+$/.test(project))throw Error('Set ARCHIVE_REPO to owner/project')
const prefix='/'+project
for(const file of readdirSync('dist',{recursive:true})){
 if(!/(\.html$|^archive\.js$|^llms\.txt$|^SKILL\.md$)/.test(file))continue
 const path='dist/'+file
 let source=readFileSync(path,'utf8')
 if(file.endsWith('.html')||file==='archive.js'){
  source=source.replace(/((?:href|src)=")\/(?!\/)/g,'$1'+prefix+'/')
  if(file==='archive.js')source=source.replaceAll("'/lessons'","'"+prefix+"/lessons'").replace("href='/'","href='"+prefix+"/'").replace("fetch('/archive.json')","fetch('"+prefix+"/archive.json')")
  if(file.endsWith('.html'))source=source.replace('<head>','<head><meta name="referrer" content="no-referrer">').replaceAll('<code>/','<code>'+prefix+'/')
 }else if(file==='llms.txt')source=source.replace(/\/(index\.json|contribution\.json|experiment\.md|archive\.json|entries\/|experiments\/|template\.md|SKILL\.md)/g,prefix+'/$1')
 writeFileSync(path,source)
}
