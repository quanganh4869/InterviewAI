import {ShaderChunk} from 'three'

// Approximate warm subsurface scatter with channel-dependent wrapped diffuse.
// Noise is anchored in bind space so the detail follows the animated skin.
export function configureSkin(material){
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 skinPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n skinPoint=position;')
    shader.fragmentShader='varying vec3 skinPoint;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p=fract(floor(skinPoint*360.0)*vec3(.1031,.1030,.0973));
        p+=dot(p,p.yzx+33.33);
        float grain=fract((p.x+p.y)*p.z)-.5;
        float detail=1.0-smoothstep(.002,.009,length(fwidth(skinPoint)));
        diffuseColor.rgb*=1.0+.09*detail*grain;
      `)
      .replace('#include <lights_physical_pars_fragment>',ShaderChunk.lights_physical_pars_fragment.replace(
        'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );',
        `vec3 wrap=vec3(.29,.12,.06);
        float nl=dot(geometryNormal,directLight.direction);
        vec3 softLight=directLight.color*max(vec3(0.),(nl+wrap)/(1.+wrap));
        reflectedLight.directDiffuse += mix(irradiance,softLight,.5)*diffuseBRDF*(1.-F);`))
  }
}

export function configureEyes(root){
  const eyes=['Left','Right'].map(side=>root.getObjectByName('Iris'+side))
  const gaze={value:0}
  eyes[0].material.onBeforeCompile=shader=>{
    shader.uniforms.gaze=gaze
    shader.vertexShader='varying vec2 iris;\n'+shader.vertexShader.replace(
      '#include <morphtarget_vertex>','#include <morphtarget_vertex>\n iris=transformed.xy;')
    shader.fragmentShader='varying vec2 iris; uniform float gaze;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      vec2 p=(iris-vec2(gaze,.008))/.033;
      float r=length(p);
      float edge=max(.03,fwidth(r)*.5);
      vec3 brown=mix(vec3(.014,.006,.004),vec3(.124,.052,.019),smoothstep(.42,.7,r)*(1.-smoothstep(.77,1.,r)));
      diffuseColor.rgb=mix(brown,diffuseColor.rgb*.81,smoothstep(1.-edge,1.+edge,r));
      diffuseColor.rgb+=vec3(.99)*(1.-smoothstep(.09,.25,length(p-vec2(-.31,.34))));
      `)
  }
  return gaze
}
