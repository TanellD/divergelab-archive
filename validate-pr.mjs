import {execFileSync} from 'node:child_process'
import {writeFileSync,appendFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const here=fileURLToPath(new URL('.',import.meta.url))
const git=(...args)=>execFileSync('git',args,{cwd:here,maxBuffer:1024*256,encoding:'utf8',windowsHide:true})
export function proposal(base,head){
 if(![base,head].every(s=>/^(HEAD|[0-9a-f]{40})$/.test(s)))throw Error('Invalid revision')
 const diff=git('diff','--no-renames','--name-only','-z',base+'...'+head).split('\0').filter(Boolean)
 if(!diff.length)throw Error('No changes')
 if(!diff.some(path=>path.startsWith('entries/'))){
  for(const path of diff){
   const mode=git('ls-tree',head,'--',':(literal)'+path)
   if(mode&&!mode.startsWith('100644 blob '))throw Error('Use regular files only.')
   if(/(^|\/)(\.env.*|\.divergelab|dist|node_modules|.*\.(pem|key|sqlite.*))($|\/)/i.test(path))throw Error('Private or generated file')
  }
  return {site:true}
 }
 if(diff.length!==1||!/^entries\/[a-z0-9][a-z0-9.-]{2,65}\.md$/.test(diff[0]))throw Error('Change exactly one entries/*.md file.')
 const [file]=diff
 if(!git('ls-tree',head,'--',file).startsWith('100644 blob '))throw Error('Use a regular Markdown file. Deletions are not allowed.')
 const text=git('show',head+':'+file).replaceAll('\r\n','\n')
 if(text.length>8000||/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff<>]|(.)\1{12}|(?:https?:\/\/|www\.|@)/i.test(text.replace(/^(url|repo): https:\/\/[^\s@]+$/gm,'')))throw Error('Remove hidden characters, repeated text, markup, email or inline links.')
 if(text.split('\n').filter(s=>s.startsWith('## ')).length!==3)throw Error('Use the three template sections.')
 for(const field of ['Finding','Context','Takeaway']){
  const body=text.split('## '+field+'\n')[1]?.split('\n## ')[0].trim()
  if(!body||new Set(body.toLowerCase().match(/[\p{L}\p{N}]+/gu)).size<5)throw Error('Provide a specific '+field+' in your own words.')
 }
 for(const [,link] of text.matchAll(/^(?:url|repo): (.+)$/gm)){
  const u=new URL(link)
  if(u.protocol!=='https:'||u.port||!u.hostname.includes('.')||/(\.local|\.internal|\.localhost|\.invalid|\.\d+)$/i.test(u.hostname)||u.username||u.password||u.search||u.hash)throw Error('Use a public canonical HTTPS source.')
 }
 return {file,text}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const {site,file,text}=proposal(...process.argv.slice(2))
 if(!site)writeFileSync(file,text)
 if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'track='+(site?'site':'research')+'\n')
}
