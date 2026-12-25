import {useEffect,useState} from 'react'
import Character from './Character'
import {useVieNeu} from '../features/interview/session/useVieNeu'
import './lab.css'

const examples=['Mời bạn giới thiệu về mình. Bạn đã phát triển sản phẩm nào?', 'Welcome! Please tell me about your favorite project.']
export default function Lab(){
  const [text,edit]=useState(examples[0]),[voice,choose]=useState('espeak:vi')
  const [rate,speed]=useState(1),[speaking,say]=useState(false)
  const [ready,loaded]=useState(false),[state,set]=useState('Greeting')
  const [preview,inspect]=useState('')
  const [frame,tick]=useState(null)
  const player=useVieNeu(say)
  useEffect(()=>{
    const timer=setInterval(()=>{
      const j=player.current.current
      if(j?.list?.length)tick({time:j.audio.currentTime,duration:j.audio.duration,list:j.list,
        label:j.timing+' · '+(j.index+1)+'/'+j.total})
    },40)
    return ()=>clearInterval(timer)
  },[player.current])
  useEffect(()=>{
    if(!ready||!['Greeting','Reacting','Closing'].includes(state))return
    const id=setTimeout(()=>set('Idle'),2100)
    return ()=>clearTimeout(id)
  },[ready,state])
  const active=speaking?'Speaking':player.generating?'Thinking':state
  const job=player.current.current
  const current=job&&frame?.list.find(f=>f.start<=frame.time&&frame.time<f.end)
  function interrupt(next='Listening'){player.stop();set(next);tick(null);inspect('')}
  const sample=preview?{current:{preview}}:player.current
  return <main className="lan-lab">
    <header><h1>Phòng thử nhân vật</h1><a href="/">Trang chủ ↗</a></header>
    <div className="lan-grid">
      <section>
        <div className="lan-stage">
          <Character player={sample} state={active} onReady={()=>loaded(true)}/>
          <strong>Lan · {ready?active:'Đang tải GLB'}</strong>
        </div>
        <div className="lan-panel">
          <div className="lan-track" aria-label="Xem từng khẩu hình">
            {['MBP','FV','A','E','I','O','U'].map(v=><button key={v} aria-pressed={preview===v}
              disabled={!!job} onClick={()=>inspect(preview===v?'':v)}>{v}</button>)}
          </div>
          <small>{preview?'Đang giữ khẩu hình '+preview+' · Nhấn lại để thả':'Chọn một âm để xem khẩu hình khi chưa phát.'}</small>
          <div>{frame?.label||'Âm thanh'} · {frame?.time.toFixed(2)||0} / {frame?.duration.toFixed(2)||0} s</div>
          <input type="range" aria-label="Vị trí phát" min="0" max={frame?.duration||1} step=".01" value={frame?.time||0}
            disabled={!job?.audio} onChange={e=>job.audio.currentTime=+e.target.value}/>
          <p>Âm vị <b>{current?.phone||'—'}</b>　Khẩu hình <b>{current?.viseme||'rest'}</b></p>
          <div className="lan-track">{frame?.list.map(f=><button key={f.start} aria-current={f===current}
            onClick={()=>{if(job?.audio)job.audio.currentTime=f.start}} disabled={!job?.audio}>
            {f.start.toFixed(2)}s · {f.phone} → {f.viseme}</button>)}</div>
        </div>
      </section>
      <aside className="lan-panel">
        <label>Giọng đọc<select value={voice} onChange={e=>{
          interrupt('Idle');choose(e.target.value)
          if(examples.includes(text))edit(examples[+e.target.value.startsWith('espeak:en')])
        }}>
          <option value="espeak:vi">Tiếng Việt · eSpeak NG</option>
          <option value="espeak:en-us">English US · eSpeak NG</option>
          <option value="espeak:en-gb">English UK · eSpeak NG</option>
          {player.voices.map(v=><option key={v.id} value={v.id}>VieNeu · {v.label}</option>)}
        </select></label>
        <label>Nội dung<textarea value={text} rows={5} onChange={e=>edit(e.target.value)}/></label>
        <label>Tốc độ · {rate.toFixed(2)}×<input type="range" min=".5" max="2" step=".05" value={rate}
          onChange={e=>{const r=+e.target.value;speed(r);if(job){job.rate=r;if(job.audio)job.audio.playbackRate=r}}}/></label>
        <div className="lan-controls">
          <button disabled={!ready||!text.trim()} onClick={()=>{inspect('');tick(null);set('Listening');player.play(text,voice,rate)}}>Phát</button>
          <button disabled={!job?.audio||player.generating} onClick={()=>speaking?job.audio.pause():job.audio.play()}>{speaking?'Tạm dừng':'Tiếp tục'}</button>
          <button onClick={()=>interrupt()}>Ngắt lời</button>
        </div>
        <label>Thử cử chỉ<select value={active} onChange={e=>interrupt(e.target.value)}>
          {['Idle','Greeting','Listening','Thinking','Speaking','Reacting','Closing'].map(s=><option key={s} disabled={s==='Speaking'}>{s}</option>)}
        </select></label>
        <small>{voice.startsWith('espeak')?'Mốc IPA trực tiếp từ eSpeak NG.':'Mốc ước lượng bằng DTW, có thể lệch âm vị.'}</small>
        {player.error&&<p role="alert">{player.error}</p>}
        {player.catalogError&&<p>{player.catalogError}</p>}
      </aside>
    </div>
  </main>
}
