import {configureEyes} from './skin'
import {AnimationMixer, LoopOnce} from 'three'
import {pose} from './lip'

export class FaceController {
  constructor(root){
    this.meshes=[]
    root.traverse(o=>{if(o.morphTargetDictionary)this.meshes.push(o)})
    this.jaw=root.getObjectByName('Jaw')
  }
  update(job,blink,brow,smile){
    const [open=0,round=0,wide=0,tongue=0,bite=0]=pose(job)
    this.jaw.rotation.x=open*.198
    const weights={jawOpen:open,mouthPucker:round,mouthFunnel:round,mouthStretchLeft:wide,mouthStretchRight:wide,
      tongueOut:tongue,mouthRollLower:bite,mouthUpperUpLeft:open,mouthLowerDownLeft:open,
      eyeBlinkLeft:blink,eyeBlinkRight:blink,browOuterUpLeft:brow,browOuterUpRight:brow,
      mouthSmileLeft:smile,mouthSmileRight:smile,cheekPuff:round*.16}
    for(const m of this.meshes)for(const [key,i] of Object.entries(m.morphTargetDictionary))
      m.morphTargetInfluences[i]=weights[key]||0
  }
}
export class BehaviorController {
  constructor({scene,animations}){
    this.face=new FaceController(scene)
    this.gaze=configureEyes(scene)
    this.bone=name=>scene.getObjectByName(name)
    this.mixer=new AnimationMixer(scene)
    this.actions=Object.fromEntries(animations.map(c=>[c.name,this.mixer.clipAction(c)]))
    this.nextBlink=2
    this.turn=0
  }
  update(t,dt,state,job){
    if(state!==this.state){
      this.state=state
      this.since=t
      this.actions[state]?.reset().setLoop(LoopOnce,1).play()
    }
    this.mixer.update(dt)
    const age=t-this.since, speaking=state==='Speaking', thinking=state==='Thinking'
    const listening=state==='Listening'
    if(t>this.nextBlink+.21)this.nextBlink=t+2.3+Math.random()*3.8
    const blink=Math.max(0,1-Math.abs(t-this.nextBlink-.1)*10)
    const nod=listening?.064*Math.exp(-(((age-1.2)/.37)**2)):0
    this.turn+=((thinking?.103:listening?-.03:0)-this.turn)*Math.min(dt*4,1)
    const head=this.bone('Head')
    if(!this.actions[state]?.isRunning())head.rotation.set(.012*Math.sin(t*1.43)+nod,this.turn+.017*Math.sin(t*.78),this.turn*.47+.014*Math.cos(t))
    this.gaze.value=this.turn*.081+.0015*Math.sin(t*1.8)
    this.bone('Spine').scale.y=1+.005*Math.sin(t*1.67)
    this.bone('Spine').rotation.z=.009*Math.sin(.7*t)
    this.bone('HandR').rotation.z=speaking?.29*Math.exp(-(((age-.8)/.44)**2)):0
    this.face.update(job,blink,speaking?.37*Math.exp(-(((age-.45)/.36)**2)):0,
      ['Greeting','Closing','Reacting'].includes(state)?.87:.22)
  }
}
