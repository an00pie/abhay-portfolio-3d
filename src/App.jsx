import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { profile, projects } from './data'
import { colors, count, number, readLocation, wrap } from './lib/portfolio'
import Panels from './Panels'
import {plate} from './lib/plates'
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
  const position = useRef(view.index)
  const hit = useRef(null)
  const [use3d,setUse3d]=useState(false),[ready,setReady]=useState(false)
  const onReady=useCallback(()=>setReady(true),[])
  const onFail=useCallback(()=>{setReady(false);setUse3d(false)},[])
  useEffect(()=>{
    const mq=matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)')
    const update=()=>{setReady(false);setUse3d(mq.matches)}
    update();mq.addEventListener('change',update);return ()=>mq.removeEventListener('change',update)
  },[])
  const opener = useRef(null)
  const project = projects[focus]
  const go = useCallback((work, panel = '', index = wrap(Math.round(position.current)), replace = false) => {
    const url = panel === 'project' ? `/work/${projects[index].id}` : `/${panel ? '#'+panel : work ? '#work' : '#top'}`
    const state = { work, panel, index }
    if(!replace && location.hash==='#work') history.replaceState({portfolio:{work:true,index:wrap(Math.round(position.current))}},'')
    if (panel && !document.querySelector('dialog[open]')) opener.current = document.activeElement
    history[replace ? 'replaceState' : 'pushState']({portfolio: state}, '', url)
    position.current += wrap(index - Math.round(position.current) + Math.floor(count/2)) - Math.floor(count/2)
    setFocus(index); setView(state)
  }, [])
  const close = () => go(view.work, '', focus, true)
  const step = useCallback(delta => {
    position.current += delta
    setFocus(wrap(Math.round(position.current)))
  }, [])
  useEffect(() => {
    const pop = () => { const v = readLocation(); position.current = v.index; setFocus(v.index); setView(v) }
    window.addEventListener('popstate',pop); window.addEventListener('hashchange',pop)
    return () => { window.removeEventListener('popstate',pop); window.removeEventListener('hashchange',pop) }
  }, [])
  useEffect(() => {
    if (view.panel) return
    const wheel = e => {
      if (!e.deltaY || e.ctrlKey) return
      e.preventDefault()
      if (!view.work) { if(e.deltaY > 0) go(true,'',0); return }
      step(Math.max(-1,Math.min(1,e.deltaY * (e.deltaMode ? 16 : 1) / 460)))
    }
    const key = e => {
      if (!view.work || e.altKey || e.ctrlKey || e.metaKey) return
      if (['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)) {
        e.preventDefault(); step(['ArrowRight','ArrowDown'].includes(e.key) ? 1 : -1)
      }
    }
    window.addEventListener('wheel',wheel,{passive:false}); window.addEventListener('keydown',key)
    return () => { window.removeEventListener('wheel',wheel); window.removeEventListener('keydown',key) }
  }, [view.work,view.panel,go,step])
  const link=(e,work,panel,index) => { if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return; e.preventDefault();go(work,panel,index) }
  return <div className={'portfolio '+(view.work?'in-work':'at-home')+(ready?' scene-ready':'')}>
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
        <a ref={hit} className="focus-card" data-title="Open project" aria-label={'Open '+project.title} href={'/work/'+project.id} onClick={e=>link(e,true,'project',focus)} style={{'--card':colors[focus],'--art':`url("${project.cover||plate(focus)}")`}}/>
        <div className="work-bar"><div className="caption"><em>{number(focus)}</em><div><h1>{project.title}</h1><small>{project.tag}</small></div></div>
          <div className="browse"><button aria-label="Previous project" onClick={()=>step(-1)}>←</button><small>{focus+1} of {count} works</small><button aria-label="Next project" onClick={()=>step(1)}>→</button><button className="pill" onClick={()=>go(false,'',0)}>Back to home</button></div></div>
      </>}
    </main>
    {view.panel && <Panels panel={view.panel} project={project} onClose={close} onSelect={i=>go(true,'',i)} onNav={p=>go(view.work,p,focus,true)} opener={opener}/>}
    <div className="loader" aria-hidden="true"><Mark/></div>
  </div>
}
