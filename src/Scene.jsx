import {useEffect,useRef} from 'react'
import * as T from 'three'
import {journey} from './lib/journey'
import {createGallery} from './gallery'

const vert=`
attribute vec3 origin; attribute float noise;
uniform float assemble,scatter,dpr,clock,aspect; uniform vec2 cursor;
varying vec3 tint; varying float opacity;
void main(){
 vec3 p=mix(origin,position,assemble);
 vec2 delta=p.xy-cursor;
 float push=exp(-dot(delta,delta)*13.)*.30;
 p.xy+=normalize(delta+vec2(.0001))*push;
 p+=vec3(sin(noise*48.+clock*.4),cos(noise*75.+clock*.4),0.)*.004;
 p+=origin*scatter*2.6;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_PointSize=min(6.,(1.35+noise*1.3)*dpr*(1.+scatter));
 tint=color; opacity=1.-smoothstep(.18,1.,scatter);
}`
const frag=`varying vec3 tint; varying float opacity;void main(){gl_FragColor=vec4(tint,opacity);}`

export default function Scene({work,panel,position,onReady,onFail,hit}) {
  const mount=useRef(null),live=useRef({})
  live.current={work,panel}
  useEffect(()=>{
    const host=mount.current,renderer=new T.WebGLRenderer({alpha:true,antialias:false,powerPreference:'high-performance'})
    host.appendChild(renderer.domElement)
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,1,.1,160)
    camera.position.z=4
    const dpr=Math.min(devicePixelRatio,2);renderer.setPixelRatio(dpr)
    const uniforms={assemble:{value:0},scatter:{value:0},dpr:{value:dpr},clock:{value:0},aspect:{value:1},cursor:{value:new T.Vector2(20,20)}}
    const geom=new T.BufferGeometry(),mat=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,vertexColors:true,transparent:true,depthWrite:false})
    const points=new T.Points(geom,mat)
    const getFov = aspect => {
      if (aspect < 1.15) {
        const targetHalfWidth = 1.75
        const halfFovRad = Math.atan(targetHalfWidth / (4 * Math.max(0.38, aspect)))
        return Math.min(88, Math.max(42, 2 * halfFovRad * (180 / Math.PI)))
      }
      return 42
    }
    const updateLayout = () => {
      const isMobile = camera.aspect < 0.85
      points.position.y = isMobile ? 0.38 : 0
      points.position.x = isMobile ? 0.10 : 0
    }
    const resize=()=>{
      const w=host.clientWidth,h=host.clientHeight
      renderer.setSize(w,h)
      camera.aspect=w/h
      camera.fov=getFov(camera.aspect)
      camera.updateProjectionMatrix()
      uniforms.aspect.value=camera.aspect
      updateLayout()
    }
    const obs=new ResizeObserver(resize);obs.observe(host);resize()
    let alive=true, raf, start=performance.now(),last=start,loaded=false
    const pic=new Image()
    pic.onload=()=>{
      if(!alive)return
      const c=document.createElement('canvas');c.width=244;c.height=252
      const ctx=c.getContext('2d');ctx.drawImage(pic,0,0,c.width,c.height)
      const pixels=ctx.getImageData(0,0,c.width,c.height).data, pos=[],origin=[],color=[],noise=[]
      for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
        const i=(y*c.width+x)*4, n=Math.random(), lum=.3*pixels[i]+.59*pixels[i+1]+.11*pixels[i+2]
        if(pixels[i+3]<160||n>(.30+.83*lum/255)*(1-Math.pow(y/c.height,3)))continue
        pos.push((x/c.width-.55)*2.17,(.61-y/c.height)*2.3,(n-.5)*.045)
        origin.push((Math.random()-.5)*7,(Math.random()-.5)*5,(Math.random()-.5)*4)
        const gray=.19+lum/300
        if(Math.random()<.20){const rgb=[.40+n*.42,.44+n*.32,.54+n*.35];rgb[Math.floor(Math.random()*3)]=.99;color.push(...rgb)}
        else color.push(gray*.78+pixels[i]/1170,gray*.77+pixels[i+1]/1150,gray*.78+pixels[i+2]/1170)
        noise.push(n)
      }
      for(const [key,arr,size] of [['position',pos,3],['origin',origin,3],['color',color,3],['noise',noise,1]])geom.setAttribute(key,new T.Float32BufferAttribute(arr,size))
      scene.add(points);loaded=true;start=performance.now();onReady()
    }
    pic.onerror=onFail;pic.src='/images/portrait-cutout.webp'
    const trailCanvas=document.createElement('canvas'),ctx=trailCanvas.getContext('2d')
    trailCanvas.className='trail';host.appendChild(trailCanvas)
    const path=[],target=new T.Vector2(20,20)
    const move=e=>{
      if(live.current.work||live.current.panel)return
      const clientX = e.clientX ?? (e.touches && e.touches[0]?.clientX)
      const clientY = e.clientY ?? (e.touches && e.touches[0]?.clientY)
      if (clientX == null || clientY == null) return
      const vFovRad = (camera.fov * Math.PI) / 360
      const hh = camera.position.z * Math.tan(vFovRad)
      target.set(
        (2 * clientX / host.clientWidth - 1) * hh * camera.aspect - points.position.x,
        (1 - 2 * clientY / host.clientHeight) * hh - points.position.y
      )
      path.push([clientX, clientY, performance.now()]);if(path.length>120)path.shift()
    }
    const leave=()=>target.set(20,20)
    window.addEventListener('pointermove',move);window.addEventListener('touchmove',move,{passive:true})
    document.addEventListener('pointerleave',leave)
    const gallery=createGallery(scene),lost=e=>{e.preventDefault();onFail()}
    renderer.domElement.addEventListener('webglcontextlost',lost)
    const draw=now=>{
      raf=requestAnimationFrame(draw)
      if(document.hidden)return
      const dt=Math.min(.08,(now-last)/1000);last=now
      const {flight,blend,index}=journey(position.current)
      uniforms.assemble.value=1-Math.pow(1-Math.min(1,Math.max(0,(now-start-320)/1490)),3)
      uniforms.scatter.value=blend;uniforms.clock.value=now/1000
      uniforms.cursor.value.lerp(target,1-Math.exp(-dt*10))
      points.visible=loaded&&blend<.999
      gallery.update(flight,blend,now*.001,index,camera,hit.current,host)
      renderer.render(scene,camera)
      if(trailCanvas.width!==host.clientWidth||trailCanvas.height!==host.clientHeight){trailCanvas.width=host.clientWidth;trailCanvas.height=host.clientHeight}
      if(path.length) ctx.clearRect(0,0,trailCanvas.width,trailCanvas.height)
      while(path.length&&now-path[0][2]>800)path.shift()
      if(!live.current.work&&!live.current.panel)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=`rgba(255,255,255,${.67*Math.max(0,1-(now-a[2])/800)})`;ctx.lineWidth=.8;ctx.stroke()}
    }
    raf=requestAnimationFrame(draw)
    return ()=>{alive=false;pic.onload=pic.onerror=null;cancelAnimationFrame(raf);obs.disconnect();window.removeEventListener('pointermove',move);window.removeEventListener('touchmove',move);document.removeEventListener('pointerleave',leave);renderer.domElement.removeEventListener('webglcontextlost',lost);gallery.dispose();geom.dispose();mat.dispose();renderer.dispose();host.replaceChildren()}
  },[position,onReady,onFail,hit])
  return <div className="scene-host" ref={mount}/>
}
