// Two independent layers. A late decode can only replace its own preview.
const hero=$('#hero')
const mirror=document.createElement('div')
mirror.id='mirror'
hero.before(mirror)
let mirrorPending=false
const portraits=new Map()
function presentScene(i){
 mirror.hidden=i!==0
 hero.hidden=i===0
 if(i===0){
   if(mirror.shadowRoot||mirrorPending)return
   if(window.mountThoughtMirror){window.mountThoughtMirror(mirror);return}
   mirrorPending=true
   const loader=document.createElement('script')
   loader.src='/shared/thought-mirror.v1.js?v=targets-1'
   loader.onload=()=>{mirrorPending=false;window.mountThoughtMirror(mirror)}
   loader.onerror=()=>{mirrorPending=false;mirror.onclick=()=>presentScene(0)}
   document.head.append(loader)
   return
 }
 let tile=portraits.get(i)
 if(!tile){
   const atlas=[1,3,5].includes(i),name=atlas?'atlas':'crew'
   tile=document.createElement('span')
   tile.className='portrait'
   tile.dataset.index=i
   const small=new Image(),large=new Image()
   small.alt=large.alt=''
   small.src=new URL('/',document.baseURI).href+name+'-thumb.webp'
   tile.append(small)
   portraits.set(i,tile)
   large.src=new URL('/',document.baseURI).href+name+'.webp'
   large.decode().then(()=>tile.replaceChildren(large)).catch(()=>{})
 }
 if(hero.firstChild!==tile)hero.replaceChildren(tile)
}
