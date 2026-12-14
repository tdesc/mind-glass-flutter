const fs=require('fs'),vm=require('vm'),assert=require('assert')
const html=fs.readFileSync(process.argv[2]+'/index.html','utf8')
const el=()=>({children:[],focus(){},getContext(){return {fillRect(){}}},style:{setProperty(k,v){this[k]=v}},removeAttribute(k){delete this[k]},setAttribute(k,v){this[k]=v},append(b){this.children.push(b)},before(b){buttons.push(b)},replaceChildren(){this.children=[]},showModal(){this.open=true},close(){this.open=false}})
let buttons=[],nodes={},q=s=>nodes[s]??=el(),texts=[el(),el()]
const context={window:{addEventListener(){}},location:{hash:''},matchMedia:()=>({matches:true}),document:{body:el(),querySelector:q,querySelectorAll:s=>s==='text'?texts:[...q('nav').children.slice(0,5),q('#about'),...buttons],createElement:el}}
vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],context)
for(let i=0;i<4;i++){buttons[i].onclick();assert.equal(q('h1')['aria-label'],q('nav').children[i].textContent);q('#play').onclick();assert.equal(q('#answers').children.length,2);for(let b of q('#answers').children){b.onclick();assert(q('#result').textContent.length>50)}q('dialog').close();console.log(q('h1')['aria-label'],q('#heading').textContent)}
q('#next').onclick();q('#play').onclick()
for(let i=0;i<8;i++){console.log(q('#heading').textContent);assert.equal(q('#answers').children[0].children.length,8);q('#answers').children.at(-1).onclick()}
assert.equal(q('#heading').textContent,'Boundary');q('dialog').close()
q('#about').onclick();assert.equal(q('#count').textContent,'06 / 06');q('#play').onclick();assert.equal(q('#answers').children[0].id,'sketch');q('dialog').close()
q('#next').onclick();assert.equal(q('#count').textContent,'01 / 06')
context.onkeydown({key:'ArrowLeft'});assert.equal(q('#count').textContent,'06 / 06')
q('main').ontouchstart({touches:[{clientX:150,clientY:50}]});q('main').ontouchend({changedTouches:[{clientX:50,clientY:55}]});assert.equal(q('#count').textContent,'01 / 06')
for(const [index,button] of buttons.entries()){
  button.onclick()
  assert.equal(q('#hero').style['--trim'],index===4?'5%':'0%')
  assert(button.style.cssText.includes('--trim:'+(index===4?'5%':'0%')))
}
console.log('Verified six hero clips and six thumbnail clips')
