(()=>{
 const key='mg.theme'
 const themes=['lavender','pine','apricot','midnight']
 const names=['Lavender dusk','Pine mist','Apricot sunset','Midnight iris']
 const root=document.documentElement
 function preference(){
   try{return localStorage.getItem(key)}catch{return null}
 }
 let choice=preference(),select,canvas,frame,animation
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let visible=false
 function animate(){
   clearInterval(animation)
   if(!frame)return
   if(motion.matches)frame(0)
   else if(visible&&!document.hidden)animation=setInterval(()=>frame(performance.now()/1000),80)
 }
 function apply(){
   if(!themes.includes(choice))choice='auto'
   const hour=new Date().getHours()
   const automatic=hour<6||hour>=21?'midnight':hour<12?'pine':hour<17?'apricot':'lavender'
   const theme=choice==='auto'?automatic:choice
   const changed=root.dataset.theme!==theme
   root.dataset.theme=theme
   if(!select)return
   const index=themes.indexOf(theme)
   select.value=choice
   select.options[0].textContent='Automatic · '+names[themes.indexOf(automatic)]
   select.title='Theme · '+select.selectedOptions[0].textContent
   if(!canvas)return
   const field=canvas.dataset.scene??document.querySelector('#discipline')?.value??''
   if(changed||!frame||canvas.dataset.field!==field){
     canvas.dataset.field=field
     frame=paintScene(canvas,index,field)
     animate()
   }
 }
 apply()
 document.addEventListener('DOMContentLoaded',()=>{
   canvas=document.querySelector('canvas')
   document.querySelector('#discipline')?.addEventListener('change',apply)
   const holder=document.createElement('div')
   holder.className='theme-picker'
   holder.innerHTML='<select aria-label="Color theme"><option value="auto">Automatic</option></select>'
   select=holder.firstChild
   themes.forEach((id,i)=>select.add(new Option(names[i],id)))
   document.querySelector('[data-theme-menu]').append(holder)
   select.onchange=()=>{
     choice=select.value
     try{localStorage.setItem(key,choice)}catch{}
     apply()
   }
   apply()
   if(canvas)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;animate()}).observe(canvas)
   motion.addEventListener('change',animate)
   document.addEventListener('visibilitychange',()=>{apply();animate()})
   window.addEventListener('storage',e=>{if(!e.key||e.key===key){choice=preference();apply()}})
   setInterval(apply,30000)
 })
})()
