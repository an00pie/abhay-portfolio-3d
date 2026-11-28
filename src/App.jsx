import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { profile, projects } from './data'
import { colors, count, number, readLocation } from './lib/portfolio'
import Panels from './Panels'
import {plate} from './lib/plates'
import {clampTravel,destination,journey} from './lib/journey'
const Scene=lazy(()=>import('./Scene'))
class SceneBoundary extends Component {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.onFail()}
  render(){return this.state.failed?null:this.props.children}
}

function Mark() {
  return <svg viewBox="0 0 40 36" aria-hidden="true"><path fill="currentColor" d="M1 32 17 3h6L9 32zm14-8 7-13 13 21h-9l-4-8z"/><circle cx="33" cy="7" r="3" fill="currentColor"/></svg>
}

function Clock() {
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', ...(profile.timeZone && {timeZone: profile.timeZone}) })
  const [now,setNow] = useState(() => new Date())
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(id) }, [])
  return <div><span>{profile.location ? 'Based in' : 'Clock'}</span>{profile.location || 'Your local time'} · {fmt.format(now)}</div>
}

export default function App() {
  const [view, setView] = useState(readLocation)
  const [focus, setFocus] = useState(view.index)
  const position = useRef(view.work ? view.index+1 : 0)
  const target=useRef(position.current), frame=useRef(0), previous=useRef(0)
  const root=useRef(null), active=useRef(view)
  const sync=useCallback(t=>{
    const s=journey(t), old=active.current
    root.current?.style.setProperty('--journey',String(s.blend))
    if(old.panel || (old.work===s.work && old.index===s.index))return
    const next={work:s.work,index:s.index,panel:''}
    active.current=next
    setFocus(s.index);setView(next)
    history.replaceState({portfolio:next},'',s.work?'/#work':'/#top')
  },[])
  const animate=useCallback(to=>{
    target.current=clampTravel(to)
    if(target.current===position.current && !frame.current)return
    if(frame.current)return
    previous.current=performance.now()
    const tick=now=>{
      const dt=Math.min(.08,(now-previous.current)/1000);previous.current=now
      const diff=target.current-position.current
      position.current=Math.abs(diff)<.001 || matchMedia('(prefers-reduced-motion: reduce)').matches ? target.current : position.current+diff*(1-Math.exp(-dt*9))
      sync(position.current)
      frame.current=position.current===target.current?0:requestAnimationFrame(tick)
    }
    frame.current=requestAnimationFrame(tick)
  },[sync])
  useEffect(()=>{sync(position.current);return ()=>cancelAnimationFrame(frame.current)},[sync])
  const hit = useRef(null)
  const [use3d,setUse3d]=useState(false),[ready,setReady]=useState(false)
  const onReady=useCallback(()=>setReady(true),[])
  const onFail=useCallback(()=>{setReady(false);setUse3d(false)},[])
  useEffect(()=>{
    const mq=matchMedia('(prefers-reduced-motion: no-preference)')
    const update=()=>{setReady(false);setUse3d(mq.matches)}
    update();mq.addEventListener('change',update);return ()=>mq.removeEventListener('change',update)
  },[])
  const opener = useRef(null)
  const project = projects[focus]
  const go = useCallback((work, panel = '', index = journey(position.current).index, replace = false) => {
    const url = panel === 'project' ? `/work/${projects[index].id}` : `/${panel ? '#'+panel : work ? '#work' : '#top'}`
    const state = { work, panel, index }
    if(!replace && location.hash==='#work') history.replaceState({portfolio:{work:true,index:journey(position.current).index}},'')
    if (panel && !document.querySelector('dialog[open]')) opener.current = document.activeElement
    history[replace ? 'replaceState' : 'pushState']({portfolio: state}, '', url)
    if(panel){
      cancelAnimationFrame(frame.current);frame.current=0;target.current=position.current
      active.current=state;setFocus(index);setView(state)
    }else{
      const current=journey(position.current)
      active.current={work:current.work,index:current.index,panel:''}
      setFocus(current.index);setView(active.current)
      animate(destination(work,index))
    }
  }, [animate])
  const close = () => go(view.work, '', focus, true)
  const step = useCallback(delta => {
    animate(Math.round(target.current)+delta)
  }, [animate])
  useEffect(() => {
    const pop = () => { const v = readLocation();cancelAnimationFrame(frame.current);frame.current=0;position.current=target.current=v.work?v.index+1:0;active.current=v;sync(position.current);setFocus(v.index);setView(v) }
    window.addEventListener('popstate',pop); window.addEventListener('hashchange',pop)
    return () => { window.removeEventListener('popstate',pop); window.removeEventListener('hashchange',pop) }
  }, [sync])
  useEffect(() => {
    if (view.panel) return
    const wheel = e => {
      if (!e.deltaY || e.ctrlKey) return
      e.preventDefault()
      const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
      animate(target.current+Math.max(-1,Math.min(1,pixels/600)))
    }
    let touchY=null, touchX=null
    const touchStart=e=>{
      if(e.touches.length===1){
        touchY=e.touches[0].clientY
        touchX=e.touches[0].clientX
      }
    }
    const touchMove=e=>{
      if(touchY===null||touchX===null||e.touches.length!==1)return
      const nextY=e.touches[0].clientY
      const nextX=e.touches[0].clientX
      const dy=touchY-nextY
      const dx=touchX-nextX
      const delta=Math.abs(dx)>Math.abs(dy)?dx:dy
      if(Math.abs(delta)>3 && e.cancelable) e.preventDefault()
      animate(target.current+delta/300)
      touchY=nextY; touchX=nextX
    }
    const touchEnd=()=>{
      touchY=null; touchX=null
      if(target.current>0.5) animate(Math.round(target.current))
    }
    const key = e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)) {
        e.preventDefault(); animate(Math.round(target.current)+(['ArrowRight','ArrowDown'].includes(e.key) ? 1 : -1))
      }
    }
    window.addEventListener('wheel',wheel,{passive:false}); window.addEventListener('keydown',key)
    window.addEventListener('touchstart',touchStart,{passive:true});window.addEventListener('touchmove',touchMove,{passive:false});window.addEventListener('touchend',touchEnd,{passive:true})
    return () => { window.removeEventListener('wheel',wheel); window.removeEventListener('keydown',key);window.removeEventListener('touchstart',touchStart);window.removeEventListener('touchmove',touchMove);window.removeEventListener('touchend',touchEnd) }
  }, [view.panel,animate])
  const link=(e,work,panel,index) => { if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return; e.preventDefault();go(work,panel,index) }
  return <div ref={root} className={'portfolio '+(view.work?'in-work':'at-home')+(ready?' scene-ready':'')}>
    <div className="world" aria-hidden="true"><img className="portrait-fallback" src="/images/portrait-cutout.webp" alt=""/>
    {use3d && <SceneBoundary onFail={onFail}><Suspense fallback={null}><Scene work={view.work} panel={view.panel} position={position} onReady={onReady} onFail={onFail} hit={hit}/></Suspense></SceneBoundary>}</div>
    <header><a className="mark" href="/#top" aria-label="Abhay — home" onClick={e=>link(e,false,'',0)}><Mark/></a>
      <div className="header-info"><span>Currently</span>3D artist &amp; animator</div>
      <div className="header-info"><Clock/></div>
      <nav><span>Navigation</span>{['Selected','Work','About','Contact'].map((label,i)=>{
        const k=label.toLowerCase(),active=view.panel===k || (k==='work'&&view.work&&!view.panel)
        return <span className="nav-item" key={k}>{i>0?', ':''}<a aria-current={active?'location':undefined} href={'/#'+k} onClick={e=>link(e,k==='work'||view.work,k==='work'?'':k)}>{label}</a></span>
      })}</nav>
    </header>
    <main>
      {!view.work ? <div className="hero-controls"><div className="hero-row"><p>I’m a 3D artist and animator working mainly in Blender. I create cinematic visuals, animations and digital experiences.</p><button className="pill" onClick={()=>go(true,'',0)}>Explore my work <b>↓</b></button></div>
      <h1 aria-label={profile.name}><svg viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true"><text x="0" y="170" textLength="989" lengthAdjust="spacingAndGlyphs">{profile.name}</text></svg></h1></div> : <>
        <a ref={hit} className="focus-card" data-title="Open project" aria-label={'Open '+project.title} href={'/work/'+project.id} onClick={e=>link(e,true,'project',focus)} style={{'--card':colors[focus % colors.length],'--art':`url("${project.cover||plate(focus)}")`}}/>
        <div className="work-bar"><div className="caption"><em>{number(focus)}</em><div><h1>{project.title}</h1><small>{project.tag}</small></div></div>
          <div className="browse"><button aria-label={focus===0?'Zoom out to portrait':'Previous project'} onClick={()=>step(-1)}>←</button><small>{focus+1} of {count} works</small><button aria-label="Next project" disabled={focus===count-1} onClick={()=>step(1)}>→</button><button className="pill" onClick={()=>go(false,'',0)}>Back to home</button></div></div>
      </>}
    </main>
    {view.panel && <Panels panel={view.panel} project={project} onClose={close} onSelect={i=>go(true,'',i)} onNav={p=>go(view.work,p,focus,true)} opener={opener}/>}
    <div className="loader" aria-hidden="true"><Mark/></div>
  </div>
}
