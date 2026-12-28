const palettes=[
 ['Lavender dusk','1D1A2C 6942BA B7A5F4 EEEAFF F8F8FC',''],
 ['Pine mist','132E2A 176454 88C4B0 E2F2E9 F7FAF7','88c4b0 e7e8b7 ffdf9d fff2ce b2ceb4 78a795 50877b 34685e 244a44 112e2b 24463f 417a66 265346 9cd5a1 64ad89 427955 ffd36d'],
 ['Apricot sunset','34202D 9C3F26 FFAB80 FFE7D4 FFFAF4','ffab80 ffc183 ffe399 fff4bb eb9788 cb7580 9f586c 764458 4e3144 301e30 593049 94526a 60374b ffaa80 d97768 9c5563 ffe6a0'],
 ['Midnight iris','F4F1FF C3AEFF 7965DE 292443 18162A','352d74 7763cf d48ac7 f0a59f 6752aa 534491 42357d 332860 241f4b 100f25 262048 3d346d 251d4b 958ae4 806add 5544a7 65e3d7']
]
const original='b7a5f4 f5cdeb ffdebc ffefcf c5a1d9 a084c6 7862a5 524177 392e59 211b39 46335f 634784 402e60 b186d7 9463bc 694589 f694c8'.split(' ')

function paintScene(c,i,field=""){
 const p=palettes[i]
 const map={'#eeeaff':'#'+p[1].split(' ')[3]}
 if(i) p[2].split(' ').forEach((v,j)=>map['#'+original[j]]='#'+v)
 if(i===3)Object.assign(map,{'#fff7cc':'#e5edff','#fff2f49c':'#aba2ed55','#fff4edaa':'#bcb2fc55','#fff4ed88':'#bcb2fc44'})
 return draw(c,field,color=>typeof color==='string'?map[color]||((map[color.slice(0,7)]||color.slice(0,7))+color.slice(7)):color)

}
function draw(canvas,field,tint){
 const layer=()=>{
   const c=document.createElement('canvas')
   c.width=canvas.width
   c.height=canvas.height
   return c.getContext('2d')
 }
 const background=layer(),clouds=layer(),foreground=layer()
 let ctx=background
let seed=41
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function box(x,y,w,h,color){
 ctx.fillStyle=tint(color)
 ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function oval(x,y,w,h,c){
 for(let j=-h;j<=h;j++){
  let r=Math.round(w*Math.sqrt(1-j*j/(h*h)))
  box(x-r,y+j,r*2+1,1,c)
 }
}
function sprite(x,y,rows,color){
 rows.split('/').forEach((row,j)=>[...row].forEach((v,i)=>{if(v=='#')box(x+i,y+j,1,1,color)}))
}
const ink='#211b39',purple='#524177'
const sky=ctx.createLinearGradient(0,0,0,125)
sky.addColorStop(0,tint('#b7a5f4'))
sky.addColorStop(.55,tint('#f5cdeb'))
sky.addColorStop(.82,tint('#ffdebc'))
sky.addColorStop(1,tint('#ffefcf'))
box(0,0,540,144,sky)
oval(355,74,23,23,'#fff7cc')
function cloud(x,y,w,h){
 for(let i=0;i<w;i++){
  let a=i/w
  let height=Math.round((Math.sin(a*3.14)**2*.65+Math.sin(a*11)**4*.17+rand()*.08)*h/2)*2
  box(x+i,y-height,1,height,'#fff2f49c')
 }
 box(x-5,y,w+8,1,'#fff4edaa')
 box(x+w*.55,y+3,w*.6,1,'#fff4ed88')
}
ctx=clouds
cloud(221,40,78,17);cloud(300,65,48,8);cloud(361,28,37,6);cloud(457,49,89,22);cloud(268,82,62,11)
ctx=foreground
function pine(x,y,h,c){
 box(x,y-h,1,h,c)
 for(let i=2;i<h*.9;i++){
  let w=Math.floor(i*.22*(1-i%Math.ceil(h/6)/h*2.8)+rand()*1.7)
  box(x-w,y-h+i,2*w+1,1,c)
 }
}
for(let j=0;j<3;j++){
 let c=['#c5a1d9','#a084c6','#7862a5'][j]
 for(let i=0;i<540;i++){
  let y=94+j*12+9*Math.sin(i*.038+j*2)+4*Math.sin(i*.092+j)+2*Math.sin(i*.18)+rand()*2
  box(i,y,1,70,c)
  if(j&&rand()<.34) pine(i,y+4,5+Math.floor(rand()*13),c)
 }
}
const light='#fff7cc',mid='#7862a5',dark='#392e59',rim='#f5cdeb',glow='#ffdebc'
function line(x,y,a,b,c){
 const n=Math.max(Math.abs(x-a),Math.abs(y-b),1)
 for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,1,1,c)
}
function slab(x,y,w,h){
 box(x,y,w,h,ink);box(x+1,y+1,w-5,h-2,mid)
 box(x+1,y+1,w-6,1,rim);box(x+1,y+2,2,h-3,'#c5a1d9')
}
function city(){
 for(let j=0;j<2;j++){
  for(let x=278;x<550;){
   const w=8+Math.floor(rand()*15),y=Math.floor(50+j*24+rand()*34)
   const col=j?purple:'#a084c6'
   box(x,y,w,58,col);box(x+2,y-3,w-6,4,col)
   if(rand()<.6){box(x+4,y-13,1,14,col);box(x+4,y-13,1,2,light)}
   box(x+w-4,y,4,56,j?dark:mid)
   for(let a=x+2;a<x+w-5;a+=4)for(let b=y+3;b<112;b+=5)
    if(rand()<.6)box(a,b,2,2,rand()<.4?glow:'#c5a1d9')
   x+=w+1
  }
 }
}
function terminal(){
 for(let x of [338,497,530]){
  const y=x===497?40:61
  box(x,y,4,80,ink);box(x-6,y+6,16,2,ink)
  for(let i=-5;i<=7;i+=6)box(x+i,y+3,2,4,ink)
 }
 for(let k=0;k<2;k++)for(let i=0;i<160;i++){
  const t=i/159
  box(338+i,67-21*t+(25+k*9)*4*t*(1-t),1,1,ink)
 }
 slab(368,104,110,12)
 slab(401,95,43,10)
 box(387,47,76,51,ink);box(390,44,70,56,ink)
 box(390,47,68,49,mid);box(390,46,64,48,'#c5a1d9')
 box(390,46,63,2,light);box(389,49,2,42,rim)
 box(394,51,56,37,purple);box(396,53,52,33,ink)
 for(let y=55;y<86;y+=3)box(397,y,50,1,dark)
 sprite(402,60,'##/..##/....##/......##/....##/..##/##',light)
 box(413,65,7,2,'#f694c8')
 for(let i=0;i<3;i++){
  box(402,72+4*i,8,2,'#f694c8');box(412,72+4*i,[24,16,21][i],2,rim)
 }
 box(395,90,15,2,purple);box(443,90,5,2,light)
 for(let i=0;i<6;i++)box(456,54+i*4,4,2,dark)
 for(let i=0;i<3;i++)box(374+i,100+i,46,1,ink)
 box(375,101,41,1,rim)
 box(466,91,10,12,ink);box(467,92,7,9,'#f694c8');box(476,93,3,6,ink)
}
function ruins(){
 for(const [x,y,w] of [[332,63,12],[480,51,16],[510,69,10],[379,38,7]]){
  for(let j=0;j<w;j++)box(x-w+j,y+j,2*(w-j),2,j<3?mid:purple)
  box(x-w,y,w*2,2,rim);box(x-3,y-9,6,9,mid);box(x-4,y-10,8,2,glow)
 }
 for(let i=0;i<4;i++)slab(386-i*5,94+i*5,76+i*10,6)
 for(const [x,y] of [[354,75],[379,50],[456,58],[493,81]]){
  slab(x-2,99,18,8);slab(x,y,14,100-y);slab(x-3,y-5,20,7)
  for(let i=0;i<3;i++)box(x+3+i*3,y+4,1,92-y,purple)
 }
 slab(403,88,42,7);slab(409,81,30,8)
}
// Render each part of the trail at its own depth as it crosses the crystal.
function comet(t,y,front){
 for(let i=22;i>=0;i--){
  const a=t*2-i*.044
  const depth=Math.sin(a)
  if((depth>=0)!==front)continue
  const x=Math.round(424+31*Math.cos(a))
  const b=Math.round(y+9*depth-9*Math.cos(a))
  ctx.globalAlpha=(1-i/23)**1.4
  if(i===0){
   oval(x,b,3,3,'#ffbf6877')
   oval(x,b,2,2,light)
   box(x-1,b-1,2,2,'#ffffff')
  }else if(i<7)oval(x,b,1,1,light)
  else box(x,b,1,1,glow)
 }
 ctx.globalAlpha=1
}
function crystal(t){
 const y=52+Math.round(Math.sin(t*2)*3)
 comet(t,y,false)
 for(let i=-20;i<=25;i++){
  const w=Math.round((25-Math.abs(i))*.79)
  box(424-w,y+i,2*w+1,1,ink)
  if(w>1){
   box(425-w,y+i,w-1,1,i<0?rim:mid)
   box(424,y+i,w,1,i<0?'#f694c8':purple)
  }
 }
 line(420,y-20,404,y,light);line(424,y-20,424,y+24,light)
 box(419,y-20,11,1,ink)
 crow(424,y-20,t)
 line(404,y,424,y+6,light);line(424,y+6,444,y,light)
 comet(t,y,true)
}
function fortress(){
 function tower(x,y,w,h){
  box(x,y,w,h,ink);box(x+1,y+3,w-6,h-3,purple)
  box(x+1,y+3,3,h-3,mid)
  for(let j=y+6;j<y+h-2;j+=5)box(x+3+Math.floor(rand()*(w-10)),j,4,2,dark)
  box(x-2,y-2,w+4,7,ink);box(x-1,y-1,w-2,3,mid)
  for(let i=x-2;i<x+w;i+=7){box(i,y-6,5,6,ink);box(i,y-6,4,2,rim)}
  for(let i=x+5;i<x+w-4;i+=8)box(i,y+10,2,6,glow)
 }
 tower(409,51,32,53)
 box(433,25,2,25,ink);box(432,24,4,2,ink)
 box(410,45,11,3,ink);box(410,45,11,1,rim)
 sprite(435,27,'############/###########/##########/#########/##########/###########/############','#f694c8')
 tower(383,66,84,46);tower(375,52,23,61);tower(451,52,23,61)
 for(let x of [375,451]){
  for(let j=0;j<23;j++){
   const w=Math.floor(j*.56)
   box(x+11-w,25+j,2*w+1,1,ink);box(x+11-w,25+j,w,1,mid)
  }
  box(x+11,22,1,5,glow)
 }
 oval(424,94,15,15,ink);box(409,94,31,17,ink)
 for(let i=-10;i<=10;i+=5)box(424+i,85,1,19-Math.abs(i),mid)
 box(414,89,21,1,mid)
 for(let i=0;i<17;i++){
  const w=i<9?10:18-i
  box(424-w,59+i,w*2+1,1,glow)
  if(w>2&&i>1)box(426-w,59+i,w*2-3,1,dark)
 }
 oval(424,66,2,2,light);box(423,66,3,5,light)
 for(let i=0;i<4;i++)slab(412-i*3,105+i*3,25+i*6,4)
}
// Preview alternatives with ?discipline=ml&scene=robot or &scene=tree.
const option=new URLSearchParams(location.search).get('scene')
const machine=field==='ml'
const variant=machine&&['robot','tree'].includes(option)?option:'chip'
const signal='#6fffe4',amber='#ffcc66'
function crow(x,base,t){
 const y=base-18
 if(tint('#b7a5f4')==='#352d74'){
   sprite(x-9,y-1,'...........####/..........#....# /.........#......#/........#........###/........#/.......#/.....##/....#/...#/.##/#',rim)
 }
 sprite(x-9,y,'...........####/..........######/.........#######/.........###########/........##########/.......#########/.....###########/....############/...#############/.##############/##############/...##########/..######.##/.####..#..#',ink)
 sprite(x-5,y+6,'....####/..####/.###/##',mid)
 if(t%4<3.8)box(x+4,y+2,1,1,light)
 for(const foot of [x-2,x+1]){
   box(foot,y+13,1,5,ink)
   box(foot-1,base-1,4,1,ink)
 }
}
function circuitHill(){
 for(let i=0;i<7;i++){
  const y=111+i*5
  for(const s of [-1,1]){
   const x=425+s*(33+i*8)
   line(x,y,x+s*20,y-20,dark)
   line(x+s*20,y-20,x+s*20,y-58+i*4,dark)
   oval(x+s*20,y-58+i*4,3,3,ink)
   oval(x+s*20,y-58+i*4,1,1,amber)
  }
 }
}
function chip(){
 circuitHill()
 for(let i=0;i<11;i++){
  const x=394+i*6,y=41+i*6
  for(let a of [28,104]){
   box(x,a,4,10,ink);box(x+1,a+1,2,8,amber)
  }
  for(let a of [378,459]){
   box(a,y,12,4,ink);box(a+1,y+1,10,2,amber)
  }
 }
 box(421,28,10,1,ink)
 box(386,38,78,67,ink);box(389,35,72,73,ink)
 box(389,38,71,66,mid);box(389,38,69,64,dark)
 box(389,37,68,1,rim);box(388,39,1,62,rim)
 box(393,42,61,56,ink)
 for(let x of [390,456])for(let y of [40,100])box(x,y,2,2,light)
 for(let i=0;i<4;i++)box(418+i*4,100,2,1,signal)
}
function network(t){
 const layers=[[401,3],[416,4],[431,3],[446,2]]
 const node=(x,n,i)=>[x,70+(i-(n-1)/2)*13]
 for(let k=1;k<layers.length;k++){
  const [x,n]=layers[k-1],[a,m]=layers[k]
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const p=node(x,n,i),q=node(a,m,j)
   const active=i===k-1&&j===k%m
   if(!active&&Math.abs(p[1]-q[1])>17)continue
   line(...p,...q,active?amber:'#90b7cd')
   const f=t*1.35-k+1
   if(active&&f>=0&&f<1)oval(x+(a-x)*f,p[1]+(q[1]-p[1])*f,2,2,light)
  }
 }
 for(const [k,[x,n]] of layers.entries())for(let i=0;i<n;i++){
  const p=node(x,n,i)
  oval(...p,4,4,ink);oval(...p,3,3,i===k%n?amber:signal)
  box(x-1,p[1]-1,2,2,'#ffffff')
 }
}
function robot(){
 for(let s of [-1,1]){
  const x=424+39*s
  slab(x-9,97,19,22)
  box(x-6,56,13,25,ink);box(x-4,59,9,18,mid)
  for(let i=0;i<3;i++)box(x-2,63+4*i,5,2,signal)
  box(x,35,2,22,ink)
  oval(x+1,34,4,4,ink);oval(x+1,34,2,2,amber)
 }
 slab(396,91,57,25);box(406,97,34,12,ink)
 for(let i=0;i<8;i++)box(409+i*4,100,2,6,i<5?signal:purple)
 box(386,48,77,38,ink);box(390,44,69,46,ink);box(396,40,57,54,ink)
 box(389,49,70,35,mid);box(393,46,63,41,rim);box(397,43,54,47,rim)
 box(395,47,54,2,light)
 box(394,55,59,22,ink);box(398,52,51,28,ink)
 for(let i=0;i<4;i++)box(418+i*3,83,2,4,dark)
 for(let x of [400,443])box(x,81,5,2,'#f694c8')
}
function tree(t){
 for(const [x,y,r] of [[425,40,10],[387,52,8],[463,52,8],[365,69,6],[403,68,6],[447,68,6],[485,69,6]]){
   const root=r===6?(x<425?387:463):425
   const h=r===6?81:96
   for(let d=-2;d<=2;d++){
    line(root+d,h,x+d,h-Math.abs(x-root)*.55,ink)
    line(x+d,h-Math.abs(x-root)*.55,x+d,y,ink)
   }
   line(root,h,x,h-Math.abs(x-root)*.55,mid)
   line(x,h-Math.abs(x-root)*.55,x,y,mid)
   oval(x,y,r+2,r+2,ink);oval(x,y,r,r,dark)
   oval(x,y,r-2,r-2,Math.sin(t*3+x)>.45?amber:signal)
   box(x-2,y-3,3,2,light)
 }
 for(let i=0;i<16;i++)box(420-i,95+i,11+i*2,1,ink)
 box(420,28,11,2,ink)
}
const graveyard=!field
if(field==='software'||(machine&&variant!=='tree'))city()
else{
for(let [x,y,h] of [[494,112,55],[516,112,82],[534,108,63],[290,129,32],[304,131,48],[315,131,35]])pine(x,y,h,purple)
for(let [x,y,h] of [[527,130,84],[506,124,53],[539,132,111],[280,140,40],[293,134,28]])pine(x,y,h,'#392e59')
}
function cross(x,y,s,c){
 box(x-s,y-s*8,2*s,s*9,c);box(x-s*3,y-s*6,6*s,s*2,c)
}
if(graveyard){
 // Bury the posts behind the uneven hillside.
 for(const [x,y,s] of [[326,123,2],[477,109,3]]){
  cross(x,y,s,purple)
  box(x-s,y,2*s,144-y,purple)
 }
}
for(let i=0;i<540;i++){
 let y=137-33*Math.exp(-(((i-435)/91)**2))+Math.sin(i*.057)*2
 if(graveyard&&(i>461||i>334&&i<394)){
   box(i,y-11,1,1,ink);box(i,y-5,1,1,ink)
   if(i%6===0){box(i,y-15,1,19,ink);box(i-1,y-14,3,2,ink)}
 }
 box(i,y-rand()*3,1,65,'#46335f')
}
function grave(x,center,w,base,c,face){
 oval(x,center,w,w,c)
 box(x-w,center,2*w+1,base-center,c)
 oval(x-2,center,w-2,w-2,face)
 box(x-w,center,2*w-3,base-center,face)
}
if(field==='math')ruins()
if(field==='software')terminal()
if(field==='security')fortress()
if(machine&&variant==='chip')chip()
if(machine&&variant==='robot')robot()
if(graveyard){
grave(370,104,9,144,ink,'#8571aa')
cross(368,113,1,'#51416f')
grave(496,104,10,144,ink,'#736197')
cross(494,115,1,'#463763')
grave(428,71,26,111,ink,'#5e507d')
grave(423,69,24,109,ink,'#b2a3cf')
oval(421,69,20,21,'#e2d7f1')
box(401,69,41,39,'#e2d7f1')
oval(422,70,19,20,'#b9a9d4')
box(403,70,39,37,'#b9a9d4')
for(let i=0;i<92;i++)box(405+rand()*34,63+rand()*42,1+rand()*2,1,rand()<.5?'#aa99c7':'#cbbce2')
sprite(409,66,'######...######..######/##...##....##....##...##/##...##....##....##...##/##...##....##....##...##/######.....##....######/####.......##....##/##.##......##....##/##..##.....##....##/##...##..######..##','#52456d')
box(412,80,19,1,'#9988b5')
sprite(412,85,'#..........##/#.........#..#/#...##...#....#/#..#..#.#......#..#/#.#....#........##/##/#/####################','#68547e')
sprite(434,54,'....##/...##/..##/.##/..##/...#../..#/.#','#766390')
box(397,111,58,12,ink)
box(395,105,62,8,ink);box(397,106,52,6,'#9583b2');box(397,106,52,2,'#ccbcdf')
}
for(let [x,y] of (field?[[305,55],[466,21]]:[[383,38],[363,32],[335,48],[469,61]]))sprite(x,y,'##.....##/..##.##/....#',ink)
for(let k=0;k<3;k++){
 for(let i=0;i<540;i++){
  let y=145+k*7-32*Math.exp(-(((i-435)/98)**2))+Math.sin(i*.093+k)*3-rand()*4
  let c=['#634784','#402e60',ink][k]
  box(i,y,1,54,c)
  for(let z=0;z<3;z++){
   let x=i+rand()*6, b=y+rand()*9
   box(x,b,1+rand()*3,1,['#b186d7','#9463bc','#694589'][k])
   if(rand()<.23)sprite(x,b-4,'#..#/.#.#/.##/..#',c)
  }
  if(rand()<.075){
    let f=y-2-rand()*6
    box(i,f,1,y-f+2,c)
    sprite(i-1,f,'.#./###/.#.',rand()<.5?'#f694c8':'#ffe4ad')
  }
 }
}
const mist=ctx.createLinearGradient(0,0,360,0)
mist.addColorStop(0,tint('#eeeaff'));mist.addColorStop(.42,tint('#eeeaff'));mist.addColorStop(.63,tint('#eeeaffed'));mist.addColorStop(.92,tint('#eeeaff00'))
box(0,0,540,144,mist)
ctx=canvas.getContext('2d')
function frame(seconds){
 ctx.drawImage(background.canvas,0,0)
 ctx.drawImage(clouds.canvas,Math.round(10*Math.sin(seconds/7)),0)
 for(const [x,y] of [[309,27],[322,35],[348,43],[486,17],[263,60],[391,16]]){
   ctx.globalAlpha=seconds===0?1:0.65+0.35*Math.cos(seconds*2.4+x)
   box(x,y-2,1,5,'#fffbe9');box(x-1,y,3,1,'#fffbe9')
 }
 ctx.globalAlpha=1
 const flight=seconds%19-2
 if(flight>=0&&flight<9){
   const x=545-flight*27
   const y=12+Math.sin(flight*.5)*5
   sprite(x,y,Math.floor(seconds*5)%2?'##.....##/..##.##/....#':'...###/..#...#/.#.....#',ink)
 }
 ctx.drawImage(foreground.canvas,0,0)
 if(field==='math')crystal(seconds)
 if(field==='software'){
   if(Math.floor(seconds*2)%2)box(413,65,7,2,ink)
   for(let j=0;j<3;j++){
     const t=(seconds*6+5*j)%15
     box(470+2*Math.sin(t*.6),89-t,2,3,'#fff7ccaa')
   }
 }
 if(field==='security'){
   for(let x of [403,445]){
     box(x-1,91,3,10,ink)
     oval(x,89,2,3,glow)
     box(x+Math.round(Math.sin(seconds*7)),84+Math.round(Math.cos(seconds*9+x)),1,6,light)
   }
 }
 if(graveyard)crow(423,46,seconds)
 if(field==='software')crow(434,44,seconds)
 if(field==='security')crow(415,45,seconds)
 if(machine){
   if(variant==='chip'){
     network(seconds%3)
     crow(426,28,seconds)
   }else if(variant==='robot'){
     for(const x of [410,436]){
       const h=seconds%3.6>3.4?1:6
       oval(x+Math.round(2*Math.sin(seconds*1.4)),66,4,h,signal)
     }
     crow(424,40,seconds)
   }else{
     tree(seconds)
     crow(425,28,seconds)
   }
 }
}
frame(0)
return frame
}
