(()=>{
 const links=[...document.querySelectorAll('#mg-local a[href^="#"]')]
 const head=document.getElementById('mg-head')
 function update(){
   let current=null
   for(const a of links){
     const el=document.getElementById(a.hash.slice(1))
     if(el&&!el.hidden&&el.getBoundingClientRect().top<=head.offsetHeight+55)current=a
   }
   for(const a of links){
     if(a===current)a.setAttribute('aria-current','location')
     else a.removeAttribute('aria-current')
   }
 }
 addEventListener('scroll',update,{passive:true})
 addEventListener('hashchange',update)
 addEventListener('load',update)
 update()
})()

const receipt=document.querySelector('#rabbit-hole details.backward-receipt')
if(receipt){
 const desktop=matchMedia('(min-width:1001px)')
 function adapt(){receipt.open=desktop.matches}
 adapt()
 desktop.addEventListener('change',adapt)
 document.querySelectorAll('#rabbit-hole button').forEach(button=>button.addEventListener('click',adapt))
}
