import {configureSkin} from './skin'
import React,{useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {BehaviorController} from './animation'

function office(scene){
  function box(x,y,z,w,h,d,color){
    const obj=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
    obj.position.set(x,y,z)
    obj.receiveShadow=true
    scene.add(obj)
    return obj
  }
  box(0,-1.465,.91,7,.12,1.8,0x825e49)
  box(0,-.79,-.51,1.59,1.94,.24,0x283939)
  box(0,0,-3,22,9,.1,0xc9d1cd)
  for(let i=0;i<26;i++)box(-4+i*.12,0,-2.8,.091,7,.14,0x86614c)
  for(let i=0;i<4;i++){
    box(1.5+i*1.14,0,-2.77,1.08,7,.11,0xe0f2ff).material.emissive.set(0x8397ad)
  }
  box(2,-1.68,-1.68,2.5,.96,.76,0x584532)
  box(1.47,-1,-1.63,.33,.45,.33,0xe5ded4)
  for(let i=0;i<14;i++){
    const leaf=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshStandardMaterial({color:i%2?0x265346:0x48765c}))
    leaf.scale.set(.085,.45,.042)
    leaf.position.set(1.48+.31*Math.sin(i),-.61+.11*Math.cos(i*4),-1.63+.14*Math.cos(i))
    leaf.rotation.z=-Math.sin(i)*.92
    scene.add(leaf)
  }
  scene.add(new T.HemisphereLight(0xfffaff,0xd4bda9,1.56))
  const key=new T.DirectionalLight(0xffebd9,2)
  key.position.set(-2,3,4);key.castShadow=true
  Object.assign(key.shadow.camera,{left:-2,right:2,bottom:-2,top:2})
  key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.003
  const rim=new T.DirectionalLight(0xd4ecff,2.1)
  rim.position.set(2,2,-2)
  scene.add(key,rim)
}
export default function Character({player,state,onReady}){
  const host=useRef(),live=useRef(),[error,setError]=useState('')
  live.current={player,state,onReady}
  useEffect(()=>{
    const el=host.current
    let renderer,dead=false,behavior
    try{renderer=new T.WebGLRenderer({antialias:true})}
    catch{setError('Không thể khởi tạo WebGL 2.');return}
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFShadowMap
    renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
    el.append(renderer.domElement)
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,30)
    camera.position.set(0,.54,4.68);camera.lookAt(0,-.17,0)
    office(scene)
    const resize=new ResizeObserver(()=>{
      const w=el.clientWidth,h=el.clientHeight
      if(!w||!h)return
      renderer.setSize(w,h)
      camera.aspect=w/h
      camera.fov=Math.max(35,2*Math.atan(.21/camera.aspect)*180/Math.PI)
      camera.updateProjectionMatrix()
    })
    resize.observe(el)
    function dispose(root){
      root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.skeleton?.dispose()})
    }
    const low=el.clientWidth<520||navigator.hardwareConcurrency<=4
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(low?'/interviewer/lan-low.glb':'/interviewer/lan.glb',model=>{
      if(dead){dispose(model.scene);return}
      model.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false}})
      configureSkin(model.scene.getObjectByName('Face').material)
      scene.add(model.scene)
      behavior=new BehaviorController(model)
      live.current.onReady?.()
    },undefined,()=>{if(!dead)setError('Không tải được mô hình GLB.')})
    let prev=0
    renderer.setAnimationLoop(ms=>{
      const {state,player}=live.current
      behavior?.update(ms/1000,Math.min(.1,(ms-prev)/1000),state,player.current)
      prev=ms
      renderer.render(scene,camera)
    })
    return ()=>{dead=true;resize.disconnect();renderer.setAnimationLoop(null);dispose(scene);renderer.dispose();renderer.domElement.remove()}
  },[])
  return <div style={{position:'absolute',inset:0,overflow:'hidden'}} ref={host}>{error}</div>
}
