import { NodeIO } from '@gltf-transform/core'
import { EXTMeshoptCompression } from '@gltf-transform/extensions'
import { MeshoptEncoder } from 'meshoptimizer'
const low=process.argv.includes('--low')
import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import {writeFileSync} from 'node:fs'
globalThis.FileReader=class {
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
}
const scene=new T.Scene(), V=T.Vector3, pi=Math.PI
function bone(name,parent,x,y,z){
  const b=new T.Bone()
  b.name=name;b.position.set(x,y,z);parent.add(b)
  return b
}
const pelvis=bone('Pelvis',scene,0,-1.7,0)
const torso=bone('Spine',pelvis,0,.6,0)
const head=bone('Head',torso,0,1.128,0)
const jaw=bone('Jaw',head,0,.22,.06)
const skin=0xd39a7e,hair=0x261a19,suit=0x1e3041
const mats=new Map()
function mesh(parent,g,color,xyz=[0,0,0],targets={}){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:color===skin?.61:.78,side:T.DoubleSide}))
  const pos=g.attributes.position
  if(Object.keys(targets).length){
    g.morphAttributes.position=Object.entries(targets).map(([name,fn])=>{
      const delta=pos.clone();delta.name=name
      for(let i=0;i<pos.count;i++)delta.setXYZ(i,...fn(pos.getX(i),pos.getY(i),pos.getZ(i),i))
      return delta
    })
    g.morphTargetsRelative=true
  }
  const obj=new T.Mesh(g,mats.get(color))
  obj.position.set(...xyz);parent.add(obj)
  return obj
}
function oval(p,c,x,y,z,w,h,d,t){
  return mesh(p,new T.SphereGeometry(1,low?16:32,low?12:22).scale(w,h,d),c,[x,y,z],t)
}
function path(p,c,r,points,t){
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new V(...a))),low?12:24,r,low?5:8)
  if(c===0x9d5148||c===0xb75f55||c===0x482c23){
    const pos=tube.attributes.position, sides=low?6:9
    for(let i=0;i<pos.count;i++){
      const u= Math.floor(i/sides)/(low?12:24)
      const center=tube.parameters.path.getPointAt(u)
      const scale=c===0x482c23?1.08-.85*u*u:1-.86*Math.pow(Math.abs(2*u-1),2)
      pos.setY(i,center.y+(pos.getY(i)-center.y)*scale)
      pos.setZ(i,center.z+(pos.getZ(i)-center.z)*scale)
    }
    tube.computeVertexNormals()
  }
  return mesh(p,tube,c,undefined,t)
}
function rings(p,c,rows,warp=()=>0,targets={}){
  const points=[],idx=[],N=p===head?(low?112:200):(low?36:64)
  for(const [j,[y,w,d,center=0]] of rows.entries())for(let i=0;i<N;i++){
    const a=2*pi*i/N,x=w*Math.sin(a),z=Math.cos(a)
    points.push(x,y,center+d*z+Math.max(z,0)*warp(x,y))
    const k=j*N+i,l=j*N+(i+1)%N
    if(j)idx.push(k-N,l-N,k,k,l-N,l)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals()
  return mesh(p,g,c,undefined,targets)
}
const exp=(x,y)=>Math.exp(-x*x-y*y)
const profile=[
 [0,.045,.08,.17],[.018,.131,.155,.128],[.06,.197,.224,.081],[.116,.265,.28,.032],
 [.175,.304,.304,.014],[.23,.327,.325,0],[.286,.348,.332,0],[.35,.37,.345,-.008],
 [.4,.383,.355,-.021],[.455,.39,.363,-.038],[.5,.387,.37,-.046],
 [.55,.382,.379,-.05],[.59,.381,.393,-.05],[.64,.386,.401,-.051],
 [.735,.38,.396,-.05],[.82,.354,.368,-.05],[.916,.283,.31,-.05],
 [.99,.184,.24,-.05],[1.036,.01,.01,-.05]]
const smooth=new T.CatmullRomCurve3(profile.map(([y,w,d,c])=>new V(y,w,d)))
const offsetCurve=new T.CatmullRomCurve3(profile.map(([y,w,d,c],i)=>new V(i,c,0)) ,false,'catmullrom')
const refined=smooth.getPoints(low?64:108).map(({x:y,y:w,z:d})=>{
  const i=Math.max(1,profile.findIndex(row=>row[0]>=y))
  const a=profile[i-1],b=profile[i]
  return [y,w,d,offsetCurve.getPoint((i-1+(y-a[0])/(b[0]-a[0]))/(profile.length-1)).y]
})
const face=rings(head,skin,refined,
 (x,y)=>.073*exp(x/.049,(y-.408)/.14)
   +.066*exp(x/.05,(y-.338)/.039)+.045*exp((Math.abs(x)-.057)/.028,(y-.32)/.027)
   -.014*exp(x/.09,(y-.282)/.015)+.032*exp((Math.abs(x)-.198)/.09,(y-.403)/.075)-.029*exp((Math.abs(x)-.158)/.093,(y-.52)/.046),
 {jawOpen:(x,y,z)=>[0,-.053*Math.max(0,1-y/.24)*Math.max(0,z+.13)*2.4,0],
 cheekPuff:(x,y,z)=>[0,0,z>0?.05*exp((Math.abs(x)-.2)/.105,(y-.32)/.12):0]})
face.name='Face'
// Parametric patches share landmarks along the eyelid and lip seams.
function patch(parent,color,point,shapes={},segments=low?28:48){
  const g=new T.PlaneGeometry(2,1,segments,10),pos=g.attributes.position
  const coords=Array.from({length:pos.count},(_,i)=>[pos.getX(i),pos.getY(i)+.5])
  for(let i=0;i<pos.count;i++)pos.setXYZ(i,...point(...coords[i]))
  g.computeVertexNormals()
  // Degenerate strips (closed teeth and tongue) need a forward rest normal.
  const normals=g.attributes.normal
  for(let i=0;i<pos.count;i++){
    if(normals.getZ(i)<.1)normals.setXYZ(i,0,0,1)
  }
  return mesh(parent,g,color,undefined,Object.fromEntries(Object.entries(shapes).map(
    ([key,fn])=>[key,(x,y,z,i)=>fn(...coords[i],x,y,z)])))
}
for(const s of [-1,1]){
  const side=s<0?'Right':'Left'

  oval(head,0x825040,.05*s,.309,.395,.015,.005,.007)
  oval(head,skin,.381*s,.401,-.036,.061,.111,.05)
  oval(head,0xa46553,.397*s,.4,-.003,.027,.068,.022)
  oval(head,0xe2bf80,.399*s,.302,.006,.023,.024,.022)
  const x=.155*s
  const eye=bone('Eye'+side,head,x,.512,.32)
  const blink='eyeBlink'+side
  const seam=u=>.009*u*s-.019*(1-u*u)
  const arch=u=>.053*(1-u*u)
  const depth=u=>.016-.024*u*u-.018*u*s
  const white=patch(eye,0xf6e9de,(u,v)=>[u*.091,seam(u)+v*arch(u),depth(u)+.003*Math.sin(v*pi)],
    {[blink]:(u,v)=>[0,-v*arch(u),0]})
  white.name='Iris'+side
  for(const top of [false,true]){
    const edge=(u,v)=>[u*.091,seam(u)+(top?arch(u):0)+(top?1:-1)*v*(top?.009:.003)*(1-u*u),depth(u)+.001]
    patch(eye,top?0x361f1a:0x995f50,edge,top?{[blink]:u=>[0,-arch(u),0]}:{})
  }
  path(head,0x513229,.009,[[s*.069,.601,.348],[s*.135,.605,.328],[s*.216,.614,.289],[s*.272,.591,.243]],
    {['browOuterUp'+side]:()=>[0,.026,0],['browDown'+side]:()=>[0,-.021,0]})
}
// Shared contour prevents the teeth and tongue from escaping the aperture.
const lipLine=u=>.196+.009*u*u-.003*exp(u/.22,0)
const lipZ=u=>.351-.043*u*u
const corners={
  mouthPucker:u=>[-.067*u,-.015*u*u,.024],
  mouthStretchLeft:u=>[.018*Math.max(u,0),0,0],
  mouthStretchRight:u=>[.018*Math.min(u,0),0,0],
  mouthSmileLeft:u=>[0,.018*Math.max(u,0)**2,0],
  mouthSmileRight:u=>[0,.018*Math.min(u,0)**2,0]
}
const aperture=(u,v)=>[0,(.072*v-.06)*(1-u*u),0]
patch(head,0x371219,(u,v)=>[.139*u,lipLine(u)+.002*(v-.5),lipZ(u)],
  {...corners,jawOpen:aperture})
for(const top of [true,false]){
  patch(head,top?0x9e514a:0xbe6860,(u,v)=>{
    const w=(1-u*u)*(top?.016+.008*exp((Math.abs(u)-.28)/.2,0):.026)
    return [.139*u,lipLine(u)+(top?1:-1)*(v*w-.0006),
      lipZ(u)+.003+(.013*Math.sin(pi*v)-.011*v)*(1-u*u)]
  },{...corners,jawOpen:u=>aperture(u,top?1:0),
    mouthRollLower:(u,v)=>[0,top?0:.011*(1-u*u),top?0:-.007*(1-u*u)]})
}
// Teeth stay inside the opening, even on rounded vowels.
for(let i=-4;i<=4;i++){
  const local=u=>(i+.49*u)/5*.72
  patch(head,0xdac5b8,(x,v)=>{
    const u=local(x)
    return [.139*u,lipLine(u)+.0002*v,lipZ(u)+.001]
  },{...Object.fromEntries(Object.entries(corners).map(([k,fn])=>[k,x=>fn(local(x))])),
    mouthFunnel:()=>[0,0,-.008],
    jawOpen:(x,v)=>[0,(.012-.026*(1-v)*(1-.19*x*x))*(1-local(x)**2),.001],
    mouthRollLower:(x,v)=>[0,-.009*(1-v),.001]},6)
}
patch(head,0xa84c52,(x,v)=>[.139*x*.49,lipLine(x*.49)+.0002*v,lipZ(x*.49)+.0005],
  {...Object.fromEntries(Object.entries(corners).map(([k,fn])=>[k,x=>fn(x*.49)])),
   jawOpen:(x,v)=>[0,(-.06+.012*v*(1-x*x))*(1-.24*x*x),0],
   tongueOut:(x,v)=>[0,.017*v*(1-x*x),.001]})
// Jaw bone carries the underside of the chin.
oval(jaw,skin,0,-.138,.133,.143,.075,.09)
oval(head,hair,0,.783,-.127,.425,.337,.457)
oval(head,hair,0,.534,-.245,.422,.506,.29)
oval(head,hair,0,.269,-.504,.284,.276,.251)
for(const s of [-1,1]){
  oval(head,hair,s*.335,.311,-.16,.155,.607,.25).rotation.z=s*.065
  for(let i=0;i<30;i+=low?3:1){
    const k=i/30
    path(head,[hair,0x38201b,0x321e1a][i%3],.024,[
      [-.149,.861+.167*k,.325-.125*k],[s*.226,(s>0?.735:.779)+.223*k,.318-.145*k],
      [s*(.361+.037*k),.669+.14*k,.138-.105*k],[s*(.394+.019*k),.512,.019-.12*k],[s*(.395+.055*k),.231,-.015],[s*(.351+.108*k),-.12,.125],[s*(.286+.138*k),-.39+.139*k,.218]])
  }
}
rings(torso,skin,[[.685,.267,.23],[.89,.176,.18],[1.39,.19,.184]])
rings(torso,suit,[[-.79,.57,.328],[-.2,.516,.297],[.26,.587,.363],[.608,.655,.278],[.743,.52,.226],[.847,.236,.201]])
oval(torso,0xc7a471,0,.039,.354,.029,.029,.013)
rings(torso,0xe7edef,[[.106,.01,.015,.372],[.35,.156,.066,.319],[.542,.231,.091,.264],[.795,.27,.082,.15],[.838,.212,.046,.176]])
for(const s of [-1,1]){
  // Folded satin lapel, tapering into the button line.
  patch(torso,0x293d50,(u,v)=>{
    const t=(u+1)/2
    return [s*(.044+.187*v+.136*t*Math.sin(pi*v)),.126+.676*v-.077*t,
      .406-.175*v*v-.043*t+.013*Math.sin(t*pi)]
  })

  oval(torso,suit,s*.64,.178,0,.177,.506,.219).rotation.z=s*.167
  path(torso,suit,.135,[[s*.715,-.22,0],[s*.626,-.238,.35],[s*.366,-.234,.57]])
  const hand=bone('Hand'+(s>0?'L':'R'),torso,s*.366,-.234,.57)
  oval(hand,skin,-s*.099,0,.054,.165,.073,.104).rotation.y=s*.4
  for(let i=0;i<5;i++)oval(hand,skin,-s*(.238-.022*i),0,.051+i*.041,.114,.031,.027).rotation.y=s*.32
}
// Bind the continuous head surface to the skeletal root in its rest pose.
scene.updateMatrixWorld(true)
const geo=face.geometry,n=geo.attributes.position.count
geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Uint16Array(n*4),4))
geo.setAttribute('skinWeight',new T.Float32BufferAttribute(Float32Array.from({length:n*4},(_,i)=>+(i%4===0)),4))
const skinned=new T.SkinnedMesh(geo,face.material)
skinned.name='Face';head.remove(face);head.add(skinned);scene.updateMatrixWorld(true)
skinned.bind(new T.Skeleton([head,jaw,torso,pelvis]))
const animations=[['Greeting',.1],['Reacting',.054],['Closing',.13]].map(([name,a])=>
 new T.AnimationClip(name,.84,[new T.QuaternionKeyframeTrack('Head.quaternion',[0,.32,.84],
 [0,a,0].flatMap(x=>new T.Quaternion().setFromEuler(new T.Euler(x,0,0)).toArray()))]))
const glb=await new GLTFExporter().parseAsync(scene,{binary:true,animations})
await MeshoptEncoder.ready
const io=new NodeIO().registerExtensions([EXTMeshoptCompression])
  .registerDependencies({'meshopt.encoder':MeshoptEncoder})
const doc=await io.readBinary(new Uint8Array(glb))
doc.createExtension(EXTMeshoptCompression).setRequired(true)
writeFileSync(low?'public/interviewer/lan-low.glb':'public/interviewer/lan.glb',await io.writeBinary(doc))
