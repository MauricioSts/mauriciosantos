import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { IoArrowDown, IoArrowForward, IoLocationSharp, IoMail, IoBagHandle, IoLogoGithub, IoLogoLinkedin, IoFolder, IoPaperPlane } from 'react-icons/io5'
import { useTranslation } from '../hooks/useTranslation'
import { useLanguage } from '../contexts/LanguageContext'
import AnimatedContent from './AnimatedContent'
import { glassEvents } from './glass'
import './Intro.css'

const Grainient = lazy(() => import('./Grainient'))

function LocalTime() {
  const { language } = useLanguage()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])
  const time = now.toLocaleTimeString(language === 'pt' ? 'pt-BR' : 'en-US', {
    timeZone: 'America/Fortaleza', hour: '2-digit', minute: '2-digit'
  })
  return <span className="local-time"><IoLocationSharp />Natal, RN <span>·</span> {time}</span>
}

// Curva de ampliação do Dock do React Bits, com molas via CSS e links nativos.
// https://reactbits.dev/components/dock
function magnify(event) {
  glassEvents.onPointerMove(event)
  if (event.pointerType !== 'mouse') return
  const dock = event.currentTarget
  const x = event.clientX - dock.getBoundingClientRect().left
  for (const item of dock.children) {
    const distance = Math.abs(item.offsetLeft + item.offsetWidth / 2 - x)
    const weight = Math.cos(Math.min(distance / 100, 1) * Math.PI / 2) ** 2
    item.style.setProperty('--lift', weight)
  }
}

function Dock({ go, links, mail }) {
  const t = useTranslation()
  const labels = t.contact.labels
  const shortcuts = [
    { key: 'work', name: t.nav.projects, Icon: IoFolder, action: () => go('projetos') },
    { key: 'store', name: labels.store, Icon: IoBagHandle, href: links.store },
    { key: 'github', name: labels.github, Icon: IoLogoGithub, href: links.github },
    { key: 'linkedin', name: labels.linkedin, Icon: IoLogoLinkedin, href: links.linkedin },
    { key: 'mail', name: labels.email, Icon: IoMail, href: 'mailto:' + mail }
  ]
  return <nav className="shortcuts lg" aria-label={t.hero.shortcuts}
    onPointerMove={magnify}
    onPointerLeave={event => {
      glassEvents.onPointerLeave(event)
      for (const item of event.currentTarget.children) item.style.removeProperty('--lift')
    }}>
    {shortcuts.map(item => {
      const { key, name, Icon, href, action } = item
      const content = <>
        <span className={'app-icon app-' + key}><Icon aria-hidden="true" /></span>
        <span className="app-label">{name}</span>
      </>
      if (action) return <button key={key} onClick={action}>{content}</button>
      return <a key={key} href={href} target={key === 'mail' ? undefined : '_blank'} rel="noopener noreferrer">{content}</a>
    })}
  </nav>
}

export default function Intro({ go, mail, links }) {
  const t = useTranslation()
  const backdrop = useRef(null)
  const shift = event => {
    if (event.pointerType !== 'mouse') return
    const x = (event.clientX / innerWidth - 0.5) * 32
    const y = (event.clientY / innerHeight - 0.5) * 24
    backdrop.current.style.translate = `${x}px ${y}px`
  }
  return <div className="intro" onPointerMove={shift} onPointerLeave={() => { backdrop.current.style.translate = '' }}>
    <div className="intro-light" ref={backdrop} aria-hidden="true">
      <Suspense fallback={null}><Grainient /></Suspense>
    </div>
    <AnimatedContent className="identity" trigger="mount" stagger={0.085} blur={9} distance={20} duration={0.9}>
      <div className="intro-avatar" title={t.hero.phone.live}>
        <div><img src="/profile.jpeg" alt="Mauricio Santos" fetchPriority="high" /></div>
        <span role="img" aria-label={t.hero.phone.live} />
      </div>
      <h1>Mauricio Santos</h1>
      <p>{t.hero.role}</p>
      <div className="intro-actions">
        <button onClick={() => go('projetos')}>{t.hero.ctaProjects} <IoArrowForward /></button>
        <a className="lg" {...glassEvents} href="#contato" onClick={event => {
          event.preventDefault()
          go('contato')
        }}><IoPaperPlane />{t.hero.ctaTalk}</a>
      </div>
    </AnimatedContent>
    <div className="intro-bottom">
      <LocalTime />
      <Dock go={go} links={links} mail={mail} />
      <button className="explore" onClick={() => go('sobre')}>{t.hero.scrollCue}<IoArrowDown /></button>
    </div>
  </div>
}
