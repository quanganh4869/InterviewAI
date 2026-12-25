import {timeline} from './lip'

function chunks(text){
  const parts=[]
  for(const phrase of text.match(/[^.!?。\n]+[.!?。]*/gu)||[]){
    let rest=phrase.trim()
    while(rest.length>170){
      const cut=rest.lastIndexOf(' ',170)
      const size=cut>0?cut:170
      parts.push(rest.slice(0,size))
      rest=rest.slice(size).trim()
    }
    if(rest)parts.push(rest)
  }
  return parts
}

export async function stream(job,api,text,voice,language,notify){
  const {signal}=job.controller
  const queue=chunks(text)
  if(!queue.length)throw Error('Empty')
  async function fetchPart(part){
    const response=await fetch(api+'/timed',{method:'POST',signal,
      headers:{'Content-Type':'application/json'},body:JSON.stringify({text:part,voice,language})})
    if(!response.ok)throw Error('Synthesis failed')
    return response.json()
  }
  job.total=queue.length
  let pending=fetchPart(queue.shift())
  for(job.index=0;pending;job.index++){
    const data=await pending
    signal.throwIfAborted()
    pending=queue.length?fetchPart(queue.shift()):null
    pending?.catch(()=>{}) // Await after the current buffer finishes.
    const audio=job.audio=new Audio('data:audio/wav;base64,'+data.audio)
    job.timing=data.timing
    job.list=[]
    audio.playbackRate=job.rate
    await new Promise((resolve,reject)=>{
      const cancel=()=>{audio.pause();reject(signal.reason)}
      signal.addEventListener('abort',cancel,{once:true})
      audio.onloadedmetadata=()=>{job.list=timeline(data.marks,audio.duration)}
      audio.onplaying=()=>{job.running=true;notify(true)}
      audio.onpause=audio.onwaiting=()=>{job.running=false;notify(false)}
      audio.onerror=()=>reject(Error('Audio error'))
      audio.onended=()=>{
        signal.removeEventListener('abort',cancel)
        job.running=false
        notify(false,!!pending)
        resolve()
      }
      audio.play().catch(reject)
    })
  }
}
