import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync,cpSync,existsSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const cwd=mkdtempSync('.check-')
const build=()=>spawnSync(process.execPath,['build.mjs'],{cwd,encoding:'utf8'})
try{
 for(const file of ['assets','entries','build.mjs','package.json','browse.html','agent.html','policies.html','_headers','template.md','llms.txt','SKILL.md'])cpSync(file,cwd+'/'+file,{recursive:true})
 writeFileSync(cwd+'/assets/private.txt','private')
 const result=build()
 assert.equal(result.status,0,result.stderr)
 const exists=f=>existsSync(cwd+'/dist/'+f)
 for(const path of ['private.txt','admin.html','account.js','lab.html','archive.sqlite','.env','api','passkeys.js'])assert(!exists(path),path)
 const entries=JSON.parse(readFileSync(cwd+'/dist/archive.json'))
 assert.equal(new Set(entries.map(e=>e.discipline)).size,4)
 for(const e of entries){
  assert(exists('entries/'+e.id+'.md'))
  assert(exists('experiments/'+e.id+'.html'))
 }
 const path=cwd+'/entries/'+entries[0].id+'.md'
 const original=readFileSync(path,'utf8')
 for(const invalid of ['bad',original.replace('https://','javascript:'),original.replace('title: ','title: <script>'),original.replace(/date: .+/,'date: 2026-02-31')]){
  writeFileSync(path,invalid)
  assert.equal(build().status,1)
 }
 console.log('Public files, routes, disciplines and invalid submissions checked.')
}finally{rmSync(cwd,{recursive:true,force:true})}
