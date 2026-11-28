import * as T from 'three'
import {projects} from './data'
import {wrap} from './lib/portfolio'
import {plate} from './lib/plates'

// One atlas, one instanced draw: distant scatter plus the six repeating focus cards.
export function createGallery(scene){
  const n=projects.length,c=document.createElement('canvas');c.width=512*3;c.height=352*Math.ceil(n/3)
  const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  let alive=true
  projects.forEach((p,i)=>{
    const img=new Image();img.onload=()=>{if(alive){ctx.drawImage(img,(i%3)*512,Math.floor(i/3)*352,512,352);tex.needsUpdate=true}}
    img.onerror=()=>{img.onerror=null;img.src=plate(i)};img.src=p.cover||plate(i)
  })
   const filler=360,total=filler+n,geo=new T.PlaneGeometry(1.45,1)
  const tiles=new T.InstancedBufferAttribute(new Float32Array(total),1)
  geo.setAttribute('tile',tiles)
  const rows=Math.ceil(n/3)
  const mat=new T.ShaderMaterial({uniforms:{atlas:{value:tex},alpha:{value:1}},transparent:true,
    vertexShader:`attribute float tile;varying vec2 vUv;varying float vTile;void main(){vUv=uv;vTile=tile;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D atlas;uniform float alpha;varying vec2 vUv;varying float vTile;void main(){vec2 cell=vec2(mod(vTile,3.),${rows-1}.0-floor(vTile/3.));vec3 col=texture2D(atlas,(cell+clamp(vUv,.003,.997))/vec2(3.,${rows}.0)).rgb;gl_FragColor=vec4(col,alpha);
    #include <colorspace_fragment>
    }`})
  const mesh=new T.InstancedMesh(geo,mat,total);mesh.frustumCulled=false;scene.add(mesh)
  const dummy=new T.Object3D(),pt=new T.Vector3(),random=i=>{const v=Math.sin(i*54.53+3.7)*3487.6;return v-Math.floor(v)}
  const seeds=Array.from({length:filler},(_,i)=>[random(i+1),random(i+500),random(i+2000),random(i+900)])
  const write=(i,x,y,z,size,tile)=>{dummy.position.set(x,y,z);dummy.scale.setScalar(size);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);tiles.setX(i,tile)}
  return {update(flight,blend,time,focus,camera,hit,host){
    mesh.visible=blend>.004;if(!mesh.visible)return
    mat.uniforms.alpha.value=blend
    const period=78
    const isMobile = camera.aspect < 0.85
    const cardScale = isMobile ? 1.32 : 1.04
    const xSpread = isMobile ? 0.22 : 0.57
    const yOffset = isMobile ? 0.35 : 0
    const spreadW = isMobile ? 18 : 30
    const spreadH = isMobile ? 14 : 19
    seeds.forEach(([a,b,k,s],i)=>{
      const depth=((k*period-flight*4)%period+period)%period
      write(i,(a-.5)*spreadW+Math.sin(time*.16+i)*.18,(b-.5)*spreadH,-depth-2-(1-blend)*22,.08+s*.38,i%n)
    })
    for(let id=0;id<n;id++){
      const d=id-flight,k=id
      const x=Math.sin(id*1.53)*xSpread+Math.sin(time*.28+id)*.04*xSpread+Math.max(0,-d)**2*(id%2?2:-2)
      const y=Math.cos(id*1.61)*.18+yOffset
      const z=-d*5.3-(flight<0?(1-blend)*9:0)
      write(filler+id,x,y,z,cardScale,k)
      if(k===focus && hit){
        pt.set(x,y,z).project(camera)
        const vFovRad=(camera.fov*Math.PI)/360
        const dist=Math.max(.4,camera.position.z-z)
        const height=host.clientHeight*cardScale/(2*Math.tan(vFovRad)*dist)
        hit.style.setProperty('--x',`${(pt.x+1)*50}%`);hit.style.setProperty('--y',`${(1-pt.y)*50}%`)
        hit.style.setProperty('--w',`${height*1.45}px`)
      }
    }
    mesh.instanceMatrix.needsUpdate=true;tiles.needsUpdate=true
  },dispose(){alive=false;scene.remove(mesh);geo.dispose();mat.dispose();tex.dispose();mesh.dispose()}}
}
