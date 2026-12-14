// Source 2 stores a protobuf CDemoFileInfo at the offset named in the header.
// Limit reads to metadata. Never upload replay bytes.
function matchNumber(value){
 const raw=value.trim()
 if(/^[1-9]\d{0,15}$/.test(raw))return raw
 let u
 try{u=new URL(raw)}catch{return null}
 if(!['https:','http:'].includes(u.protocol)||!/(^|\.)(opendota\.com|dotabuff\.com|stratz\.com|dota2\.com)$/.test(u.hostname))return null
 return u.pathname.match(/\/(?:match|matches|matchdetails)\/([1-9]\d{0,15})(?:\/|$)/)?.[1]||null
}
function reader(data){
 let n=0
 function take(count){
   if(!Number.isSafeInteger(count)||count<0||n+count>data.length)throw Error('size')
   n+=count
   return data.subarray(n-count,n)
 }
 function integer(){
   let x=0n
   for(let j=0n;j<70n;j+=7n){
    const b=take(1)[0]
    x|=BigInt(b&127)<<j
    if(b<128)return x
   }
   throw Error('integer')
 }
 return {take,integer,left:()=>n<data.length}
}
function uncompress(bytes){
 const r=reader(bytes),size=Number(r.integer())
 if(size>1048576)throw Error('size')
 const out=new Uint8Array(size)
 let n=0
 function little(k){return r.take(k).reduceRight((v,b)=>v*256+b,0)}
 while(r.left()){
  const tag=little(1),kind=tag&3,q=tag>>2
  if(!kind){
   const count=1+(q<60?q:little(q-59))
   out.set(r.take(count),n);n+=count
  }else{
   const count=kind===1?4+(q&7):q+1
   const distance=kind===1?(q>>3)*256+little(1):little(kind===2?2:4)
   if(!distance||distance>n||n+count>size)throw Error('offset')
   for(let j=0;j<count;j++,n++)out[n]=out[n-distance]
  }
 }
 if(n!==size)throw Error('length')
 return out
}
function field(data,id,type){
 const r=reader(data)
 while(r.left()){
  const key=Number(r.integer()),kind=key%8
  if(![0,1,2,5].includes(kind))throw Error('wire')
  const value=kind===0?r.integer():r.take(kind===1?8:kind===5?4:Number(r.integer()))
  if(key===id*8+type)return value
 }
 throw Error('missing')
}
async function replayId(file){
 const h=await file.slice(0,16).arrayBuffer()
 if(h.byteLength!==16||new TextDecoder().decode(new Uint8Array(h,0,8))!=='PBDEMS2\0')throw Error('header')
 const off=new DataView(h).getUint32(8,true)
 if(off<16||off>=file.size)throw Error('offset')
 const r=reader(new Uint8Array(await file.slice(off,off+1048576).arrayBuffer()))
 const command=Number(r.integer())
 if(command!==2&&command!==66)throw Error('command')
 r.integer()
 const bytes=r.take(Number(r.integer()))
 const info=command===66?uncompress(bytes):bytes
 const id=field(field(field(info,4,2),4,2),1,0).toString()
 if(!matchNumber(id))throw Error('id')
 return id
}
