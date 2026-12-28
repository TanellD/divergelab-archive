import {fields} from './fields.js'
const $=s=>document.querySelector(s)
const lessons=location.pathname==='/lessons'
const discipline=$('#discipline')
const grid=$('#grid'),search=$('#search')
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.saved||'[]'))}catch{}
function toggleSave(id){
 if(saved.has(id))saved.delete(id)
 else saved.add(id)
 try{localStorage.saved=JSON.stringify([...saved])}catch{alert('Browser storage is unavailable. This bookmark lasts until you leave the page.')}
}
const reader=$('#reader')
if(reader){
 const id=reader.dataset.id,button=$('#saveStudy')
 function sync(){
  button.textContent=saved.has(id)?'Saved':'Save'
  button.setAttribute('aria-pressed',saved.has(id))
 }
 button.onclick=()=>{toggleSave(id);sync()}
 sync()
}else if(grid){
const categories=[...Object.values(fields).flat(),'Other']
const icons=['brain','table-2','chart-no-axes-combined','scan-eye','settings-2','bot','sparkles','brain','sigma','terminal','shield','flask-conical']
const headlines={
 '':['Great ideas that','didn\u2019t converge'],
 ml:['Models that','didn\u2019t converge'],
 math:['Proofs that','fell short'],
 software:['Builds that','broke'],
 security:['Defenses that','didn\u2019t hold']
}
function updateHero(){
 const field=discipline.value
 $('#lessons').href='/lessons'+(field?'?discipline='+field:'')
 $('h1').innerHTML=(lessons?['Lessons from','the archive']:headlines[field]).join('<br>')+'<span>.</span>'
 document.title=(lessons?'Lessons | ':'')+discipline.selectedOptions[0].text+' | Diverge Lab'
 if(lessons){
   $('section p').classList.add('lessonIntro')
   $('section p').textContent='Browse short takeaways. Open an experiment to see the evidence, methods and limits behind each one.'
   search.placeholder='Search lessons, topics, or tags...'
 }
}
discipline.value=new URL(location.href).searchParams.get('discipline')||''
if(discipline.selectedIndex<0)discipline.value=''
discipline.onchange=()=>{
 const url=new URL(location.href)
 if(discipline.value)url.searchParams.set('discipline',discipline.value)
 else url.searchParams.delete('discipline')
 history.replaceState(null,'',url)
 updateHero()
 $('#archive').href='/'+url.search
 switchView(onlySaved)
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=name=>`<img src="/icons/${name}.svg" alt="">`

let onlySaved=new URLSearchParams(location.search).get('saved')==='1',topic='',offset=0
const pageSize=20
const all=await fetch('/archive.json').then(r=>r.json()).catch(()=>null)
const date=e=>new Date(e.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
const tags=e=>'<div class="tags">'+e.tags.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>'
function area(e){
 const i=categories.indexOf(e.category)
 return `<i>${icon(icons[i]||icons.at(-1))}</i>${esc(e.category)}`
}

function render(start=0){
 if(!all){grid.textContent='Could not load the archive. Please reload.';return}
 const field=discipline.value
 const terms=search.value.trim().toLowerCase().split(/\s+/)
 const pool=all.filter(e=>!field||field===e.discipline)
 const entries=pool.filter(e=>(!onlySaved||saved.has(e.id))&&(!topic||topic===e.category)&&terms.every(t=>Object.values(e).join(' ').toLowerCase().includes(t)))
 entries.sort([ (a,b)=>b.date.localeCompare(a.date),(a,b)=>a.date.localeCompare(b.date),(a,b)=>a.title.localeCompare(b.title) ][$('#sort').selectedIndex])
 if(start>=entries.length)start=Math.max(0,start-pageSize)
 const list=entries.slice(start,start+pageSize)
 const data={total:entries.length,next:start+pageSize<entries.length?start+pageSize:null,categories:[...new Set(pool.map(e=>e.category))]}
 offset=start
 $('#count').textContent=data.total
 $('#pages').innerHTML=(start?'<button id="prev">← Previous</button>':'')+
   (data.total>pageSize?'<span>'+ (start+1)+'–'+(start+list.length)+' of '+data.total+'</span>':'')+
   (data.next!==null?'<button id="next">Next →</button>':'')
 $('#heading').textContent=onlySaved?'Saved experiments':lessons?'Lessons':'Experiments'
 $('#saved').classList.toggle('active',onlySaved)
 $('#archive').classList.toggle('active',!onlySaved&&!lessons)
 $('#lessons').classList.toggle('active',lessons&&!onlySaved)
 grid.classList.toggle('compact',lessons&&!onlySaved)
 grid.setAttribute('aria-label', $('#heading').textContent)
 $('#filters').innerHTML=icon('sliders-horizontal')+'Filters'+(topic?' (1)':'')
 const topics=data.categories.filter(c=>!field||fields[field].includes(c))
 $('#filters').hidden=!!field&&topics.length<2
 $('#topics').innerHTML=['',...topics].map(c=>`<button class="${topic===c?'chosen':''}" data-topic="${esc(c)}">${esc(c||'All areas')}</button>`).join('')
 grid.innerHTML=list.map(e=>`<article data-id="${esc(e.id)}">
 <div class="row c${categories.indexOf(e.category)%3}">${area(e)}<button class="save ${saved.has(e.id)?'on':''}" aria-pressed="${saved.has(e.id)}" aria-label="Save ${esc(e.title)}">${icon('bookmark')}</button></div>
 <h3><a href="/experiments/${encodeURIComponent(e.id)}">${esc(e.title)}</a></h3><p>${esc(lessons&&!onlySaved?e.takeaway:e.summary)}</p>${tags(e)}
 <div class="meta"><span class="origin">${e.kind==='experiment'?'Original experiment':'Paper summary'}</span>${icon('file-text')}${esc(e.author)}<time>${date(e)}</time></div></article>`).join('')||
 '<div class="empty">'+(field&&!onlySaved&&!topic&&!search.value.trim()?'No experiments here yet. <a href="/policies#contribute">Suggest a paper</a>':onlySaved&&!saved.size?'Use the bookmark on any experiment to save it in this browser.':'No experiments found. Try another search or research area.')+'</div>'
}
$('#pages').onclick=e=>{
 if(!e.target.matches('button'))return
 render(e.target.id==='next'?offset+pageSize:Math.max(0,offset-pageSize))
 $('.bar').scrollIntoView()
}
function switchView(state){
 onlySaved=state
 topic=search.value=''
 $('#topics').hidden=true
 $('#filters').setAttribute('aria-expanded','false')
 render()
}

 grid.onclick=e=>{
  const button=e.target.closest('.save')
  if(button){toggleSave(button.closest('article').dataset.id);render(offset)}
  else if(!e.target.closest('a')&&!window.getSelection()?.toString())e.target.closest('article')?.querySelector('h3 a').click()
 }
 $('#saved').onclick=()=>{
  const url=new URL(location.href)
  if(onlySaved)url.searchParams.delete('saved')
  else url.searchParams.set('saved','1')
  history.replaceState(null,'',url)
  switchView(!onlySaved)
 }
 $('#topics').onclick=e=>{
   if(e.target.dataset.topic===undefined)return
   topic=e.target.dataset.topic
   render()
 }
 $('#filters').onclick=()=>{
   $('#topics').hidden=!$('#topics').hidden
   $('#filters').setAttribute('aria-expanded',!$('#topics').hidden)
 }
 $('#sort').onchange=()=>render()
 search.oninput=()=>render()
 document.onkeydown=e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&e.target!==search){e.preventDefault();search.focus()}
 }
 updateHero()
 render()
}
