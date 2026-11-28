import {useEffect,useRef,useState} from 'react'
import {profile,projects,services,socials,tools} from './data'
import {number} from './lib/portfolio'
import {plate} from './lib/plates'

const email=profile.email && profile.email!=='hello@yourdomain.com' ? profile.email : ''
const phone=profile.phone || ''
const publicSocials=socials.filter(s=>s.href&&!s.href.includes('yourhandle'))
const budget=['Still exploring','Under $2k','$2k–5k','$5k+']
function Brief(){
  const [draft,setDraft]=useState(''),[status,setStatus]=useState('')
  async function submit(e){
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const text=[`${data.get('name')} <${data.get('email')}>`,data.get('company'),data.getAll('service').join(', '),data.get('budget'),data.get('message')].filter(Boolean).join('\n\n')
    if(phone){
      const waUrl=`https://wa.me/${phone.replace(/[^0-9]/g,'')}?text=${encodeURIComponent('Hi Abhay, project brief:\n\n'+text)}`
      window.open(waUrl,'_blank')
      setStatus('Opening WhatsApp to send your project brief.')
    }else if(email){
      location.href=`mailto:${email}?subject=${encodeURIComponent('Project brief from '+data.get('name'))}&body=${encodeURIComponent(text)}`
      setStatus('Continue in your email app to send your brief.')
    }else{
      try{await navigator.clipboard.writeText(text);setStatus('Brief copied.')}catch{setDraft(text);setStatus('Select the brief below to copy it.')}
    }
  }
  return <form onSubmit={submit}><h2 id="panel-heading">Let’s make it real.</h2>
    <p>Share your idea for a render, an animation, or something in between.</p>
    {phone&&<div style={{display:'flex',flexWrap:'wrap',gap:'14px',margin:'-6px 0 16px',fontSize:'13px',color:'var(--soft)'}}>
      <span>Phone: <a href={`tel:${phone.replace(/\s+/g,'')}`} style={{color:'var(--fg)',textDecoration:'underline'}}>{phone}</a></span>
      <span>Instagram: <a href="https://instagram.com/abhay.hq" target="_blank" rel="noreferrer" style={{color:'var(--fg)',textDecoration:'underline'}}>@abhay.hq</a></span>
    </div>}
    <div className="fields"><label>Name<input autoComplete="name" name="name" required/></label><label>Email<input autoComplete="email" type="email" name="email" required/></label><label className="wide">Company <small>(optional)</small><input autoComplete="organization" name="company"/></label></div>
    <fieldset><legend>What do you need?</legend><div className="chips">{services.map(s=><label key={s.id}><input type="checkbox" name="service" value={s.name}/><span>{s.name}</span></label>)}</div></fieldset>
    <fieldset><legend>Budget <small>· USD</small></legend><div className="chips">{budget.map(v=><label key={v}><input type="radio" name="budget" value={v}/><span>{v}</span></label>)}</div></fieldset>
    <label>Your idea<textarea name="message" required rows="3"/></label>
    <div className="submit-row"><button className="pill">{phone?'Send via WhatsApp':email?'Open email draft':'Copy project brief'}</button><small>{phone?'Connects directly on WhatsApp.':email||'Save a copy to share.'}</small></div>
    <p role="status">{status}</p>{draft&&<textarea readOnly value={draft} aria-label="Copyable brief" onFocus={e=>e.target.select()}/>}
  </form>
}
function Footer({onNav,about=false}){
  return <footer className="panel-footer"><p>Have an idea?<br/><em>Let’s make it real.</em></p><button className="pill" onClick={()=>onNav('contact')}>Start a project</button>{!about&&<button className="ghost" onClick={()=>onNav('about')}>Meet Abhay</button>}</footer>
}
export default function Panels({panel,project,onClose,onSelect,onNav,opener}) {
  const dialog=useRef(null),heading=useRef(null)
  const [linkStatus,setLinkStatus]=useState('')
  useEffect(()=>{
    const d=dialog.current; d.showModal()
    return ()=>{ d.close(); (opener.current?.isConnected ? opener.current : document.querySelector('.mark'))?.focus() }
  },[opener])
  useEffect(()=>{dialog.current.scrollTop=0;heading.current.focus();setLinkStatus('')},[panel,project.id])
  const i=projects.indexOf(project)
  return <dialog className="glass" ref={dialog} aria-labelledby="panel-heading" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===dialog.current){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)onClose()}}}>
    <div className="panel-top"><button ref={heading} className="ghost" onClick={onClose}>×　Close</button>{panel==='project'?<button className="ghost" onClick={async()=>{try{await navigator.clipboard.writeText(location.href);setLinkStatus('Link copied')}catch{setLinkStatus(location.href)}}}>{linkStatus||'Copy link'}</button>:<small>{panel==='selected'?'Project index':panel==='about'?'About Abhay':'Project enquiries'}</small>}</div>
    {panel==='selected'?<><h2 id="panel-heading">Selected work.</h2><div className="index">{projects.map((p,i)=><button className="list-row" key={p.id} onClick={()=>onSelect(i)}><img src={p.cover||plate(i)} alt=""/><span><strong>{p.title}</strong><small>{p.tag}</small></span><i>{number(i)}</i></button>)}</div></>:
    panel==='project'?<><div className="project-type">{project.tag}</div><h2 id="panel-heading">{project.title}</h2><p>{project.blurb}</p>
    <img className="project-cover" src={project.cover||plate(i)} alt={project.cover?project.title:''}/>
    <dl className="facts">{project.info.filter(([,v])=>v&&v!=='—').map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    {project.media.map((m,j)=><div key={j} className="media-item">{m.title&&<div className="media-caption">{m.title}</div>}{m.type==='video'?<video className="project-cover" controls playsInline preload="metadata" src={m.src}/>:<img key={j} className="project-cover" loading="lazy" src={m.src} alt={m.alt||m.title||`${project.title}, view ${j+1}`}/>}</div>)}
    <Footer onNav={onNav}/></>:
    panel==='about'?<><h2 id="panel-heading">The artist behind the render.</h2><p>I’m a 3D artist and animator working mainly in Blender. Cinematic visuals, product ads, car renders, surreal loops, characters and environments, then cut together in After Effects and DaVinci Resolve.</p><p>Always learning, always experimenting. Every project pushes the craft a little further.</p>
    <div className="about-cols"><section><h3>Practice</h3>{services.map(s=><div key={s.id}>{s.name}</div>)}</section><section><h3>Tools</h3>{tools.map(t=><div key={t.name}>{t.name}<small>{t.role}</small></div>)}</section>{publicSocials.length>0&&<section><h3>Elsewhere</h3>{publicSocials.map(s=><a href={s.href} key={s.label} target="_blank" rel="noreferrer">{s.label}</a>)}</section>}{(phone||email)&&<section><h3>Contact</h3>{phone&&<a href={`tel:${phone.replace(/\s+/g,'')}`}>{phone}</a>}{phone&&<a href={`https://wa.me/${phone.replace(/[^0-9]/g,'')}`} target="_blank" rel="noreferrer">WhatsApp Chat</a>}{email&&<a href={`mailto:${email}`}>{email}</a>}</section>}</div><Footer onNav={onNav} about/></>:
    <Brief/>}
  </dialog>
}
