const shapes = {
  rest:[0], MBP:[0], FV:[.25,0,0,0,1], A:[.85], E:[.49,0,.64],
  I:[.32,0,.8], O:[.76,.77], U:[.41,1], L:[.33,0,.18,.55],
  TH:[.33,0,.13,1], S:[.2,0,.47], CH:[.35,.46], K:[.49], neutral:[.36]
}
const classes = [
  [/^[mpbɓ]/,'MBP'], [/^[fv]/,'FV'], [/^[θð]/,'TH'], [/^(tʃ|dʒ|ʃ|ʒ)/,'CH'],
  [/^[lnɲdtɖɗ]/,'L'], [/^[sz]/,'S'], [/^[aɑɐæʌ]/,'A'], [/^[ɛeɜəɤ]/,'E'],
  [/^[iɪjyɯ]/,'I'], [/^[oɔɒ]/,'O'], [/^[uʊw]/,'U'], [/^[kɡgŋx]/,'K']
]
export function timeline(marks,duration){
  return marks.flatMap(([start,phone],i)=>{
    const end=marks[i+1]?.[0]??duration
    if(end<=start)return []
    const ipa=phone.replace(/[ːˈˌ]/gu,'')
    const parts=/^[aeoɑɔəɪʊuɯ][iɪʊəuɑa]/u.test(ipa)?[...ipa]:[ipa]
    return parts.map((sound,j)=>({
      phone, start:start+(end-start)*j/parts.length,end:start+(end-start)*(j+1)/parts.length,
      viseme:sound==='_'?'rest':classes.find(([re])=>re.test(sound))?.[1]||'neutral'
    }))
  })
}
// Hold closures, glide across very short syllable boundaries and reach
// neutral before a sustained pause. Key times use the media clock in seconds.
function keysFor(list){
  const keys=[]
  function add(t,viseme){keys.push({t,value:shapes[viseme]})}
  for(const {start,end,viseme} of list){
    const d=end-start
    if(viseme==='rest'){
      if(d>=.065){
        add(start,'rest')
        add(end,'rest')
      }
      continue
    }
    const close=viseme==='MBP'
    const attack=Math.min(close?.012:.061,d*(close?.18:.42))
    const release=Math.min(close?.016:.066,d*(close?.23:.46))
    add(start+attack,viseme)
    add(end-release,viseme)
  }
  return keys
}

const cache=new WeakMap()
export function pose(job){
  if(job?.preview)return shapes[job.preview]??[]
  if(!job?.running||job.audio.paused||!job.list?.length)return []
  const time=job.audio.currentTime,list=job.list
  if(time<list[0].start||time>=list.at(-1).end)return []
  if(!cache.has(list))cache.set(list,keysFor(list))
  const keys=cache.get(list)
  let lo=0,hi=keys.length
  while(lo<hi){
    const mid=(lo+hi)>>>1
    if(keys[mid].t<=time)lo=mid+1
    else hi=mid
  }
  const a=keys[lo-1]??{t:list[0].start,value:shapes.rest}
  const b=keys[lo]??{t:list.at(-1).end,value:shapes.rest}
  const u=(time-a.t)/Math.max(.00001,b.t-a.t)
  const w=u*u*(3-2*u)
  return [0,1,2,3,4].map(k=>(a.value[k]||0)*(1-w)+(b.value[k]||0)*w)
}
