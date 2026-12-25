import assert from 'node:assert/strict'
import {timeline,pose} from '../src/interviewer/lip.js'
import {nextTurn,conversationState} from '../src/interviewer/conversation.js'
import {NodeIO} from '@gltf-transform/core'
import {EXTMeshoptCompression} from '@gltf-transform/extensions'
import {MeshoptDecoder} from 'meshoptimizer'
await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions([EXTMeshoptCompression]).registerDependencies({'meshopt.decoder':MeshoptDecoder})
for(const suffix of ['','-low']){
  const doc=await io.read('public/interviewer/lan'+suffix+'.glb')
  const root=doc.getRoot()
  assert.ok(root.listSkins().length)
  assert.equal(root.listAnimations().length,3)
  const keys=new Set(root.listMeshes().flatMap(m=>m.getExtras().targetNames||[]))
  for(const key of ['jawOpen','eyeBlinkRight','mouthPucker','tongueOut','mouthRollLower'])assert.ok(keys.has(key),key)
}
const phones=['m','b','p','f','v','ˈaː','ɛ','i','o','u','_','aɪ']
const list=timeline(phones.map((v,i)=>[i,v]),phones.length)
assert.deepEqual(list.map(f=>f.viseme),'MBP MBP MBP FV FV A E I O U rest A I'.split(' '))
const job={list,running:true,audio:{currentTime:.5}}
assert.equal(pose(job)[0],0)
job.audio.currentTime=3.5
assert.equal(pose(job)[4],1)
job.audio.currentTime=5.5
assert.ok(pose(job)[0]>.8)
job.audio.paused=true
assert.deepEqual(pose(job),[])
assert.deepEqual(pose(null),[])
const q=[{id:1,question_text:'Hello'}]
assert.equal(nextTurn(q,[],0,-1,()=>true).text,'Hello')
assert.equal(nextTurn(q,[],0,0,()=>true),null)
assert.equal(nextTurn(q,[{question_id:1}],0,0,()=>true).id,'closing')
assert.equal(conversationState({recording:true,speaking:true}),'Listening')
console.log('Rig, timeline, poses and interview transitions OK')

// Short word boundaries must not produce a single-frame jaw snap.
const phrase=timeline([[0,'a'],[.14,'_'],[.16,'i'],[.29,'m'],[.36,'u'],[.50,'_']],.72)
function at(t){return pose({list:phrase,running:true,audio:{currentTime:t}})}
assert.ok(at(.15)[0]>.25)
assert.equal(at(.32)[0],0)
assert.equal(at(.43)[1],1)
assert.equal(at(.6)[0],0)
for(let i=1;i<720;i++){
  assert.ok(Math.abs(at(i/1000)[0]-at((i-1)/1000)[0])<.04)
}
console.log('Transition and silence checks OK')
