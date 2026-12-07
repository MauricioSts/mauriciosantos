import { useState, useEffect, useRef, useLayoutEffect, useMemo, useCallback } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { useLanguage } from './contexts/LanguageContext'
import { useTranslation } from './hooks/useTranslation'
import TechScan from './components/TechScan'
import ModalCard from './components/ModalCards'
import Device from './components/Device'
import MacbookScroll from './components/MacbookScroll'
import PhoneScroll from './components/PhoneScroll'

const MAIL = 'contatomauriciosts@gmail.com'
const LINKS = {
  github: 'https://github.com/MauricioSts',
  linkedin: 'https://linkedin.com/in/mauriciosts',
  store: 'https://jerseyandbits.vercel.app/',
}

/* No celular a barra de URL some/aparece durante o scroll e muda innerHeight a cada
   frame, o que fazia o notebook "pular". Congelamos a altura em telas de toque e só
   remedimos quando a largura muda (rotação / redimensionamento real). */
const COARSE = typeof window !== 'undefined' && window.matchMedia('(pointer:coarse)').matches
let vpW = typeof window !== 'undefined' ? window.innerWidth : 1280
let vpH = typeof window !== 'undefined' ? window.innerHeight : 800
function viewport() {
  if (window.innerWidth !== vpW || !COARSE) { vpW = window.innerWidth; vpH = window.innerHeight }
  return { w: vpW, h: vpH }
}
/* no celular o detalhe abre como folha do iOS, subindo de baixo */
const SHEET = typeof window !== 'undefined' ? matchMedia('(max-width:900px)') : { matches: false }
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion:reduce)').matches

/* ---------------- dados (conteúdo real do repo) ---------------- */
function useProjects() {
  const t = useTranslation()
  const p = t.projects
  return useMemo(() => [
    {
      id: 'patchmap', num: '01', name: 'PatchMap', year: '2026',
      images: ['/patchmap02.png'],
      tags: ['React Native', 'Expo', 'TypeScript', 'Django', 'PostgreSQL'],
      href: 'https://patchmap.mauriciosts.com/',
      accent: '#04162c', glow: '#1f6fd0', ...p.patchMap,
    },
    {
      id: 'cadsol', num: '02', name: 'CADSOL-RN', year: '2026',
      images: ['/cadsol.png'],
      tags: ['React.js', 'TypeScript', 'Clean Architecture', 'GitHub Actions'],
      href: 'https://cadsol.sethas.rn.gov.br/',
      accent: '#04222c', glow: '#0891b2', ...p.cadsol,
    },
    {
      id: 'bridgeandbits', num: '03', name: 'BridgeAndBits', year: '2025',
      images: ['/bridge.png'], tags: ['React.js', 'PostgreSQL', 'Tailwind CSS'],
      href: 'https://bridgeandbits.mauriciosts.com/',
      accent: '#0b2545', glow: '#1c5b9c', ...p.bridgeAndBits,
    },
    {
      /* rainbow: o único jogo da lista. Colore só o rótulo do tipo, que é onde
         está escrito o que ele é; o título fica igual ao dos outros projetos. */
      id: 'comidas-da-copa', num: '04', name: 'Comidas da Copa', year: '2026',
      images: ['/comidas-da-copa-2.png', '/comidas-da-copa-3.png'],
      tags: ['Next.js 16', 'Supabase', 'Realtime', 'TypeScript'],
      href: 'https://cupfoods.mauriciosts.com/',
      accent: '#3b2c0c', glow: '#9a7724', rainbow: true, ...p.comidasDaCopa,
    },
    {
      id: 'jerseyandbits', num: '05', name: 'JerseyAndBits', year: '2025',
      images: ['/jersey.jpeg'], tags: ['React.js', 'Firebase', 'Tailwind CSS'],
      href: 'https://jerseyandbits.vercel.app/',
      accent: '#06312a', glow: '#0f7a63', ...p.jerseyAndBits,
    },
    {
      id: 'salviano-burguer', num: '06', name: 'Salviano Burguer', year: '2024',
      images: ['/salvianoburguer.png'], tags: ['JavaScript', 'Tailwind CSS', 'WhatsApp API'],
      href: 'https://salvianoburguer.vercel.app/',
      accent: '#3d1410', glow: '#8a3a2c', ...p.salvianoBurguer,
    },
    {
      id: 'chovinista', num: '07', name: 'Chovinista', year: '2024',
      images: ['/chovinista.jpeg'], tags: ['React.js', 'Tailwind CSS'],
      href: null,
      accent: '#241a3d', glow: '#5b3f8f', ...p.chovinista,
    },
  ], [p])
}

function useExperiences() {
  const t = useTranslation()
  const { language } = useLanguage()
  const e = t.experience, k = e.kinds
  const now = language === 'pt' ? '2025 até hoje' : '2025 to present'
  return useMemo(() => [
    { when: now, kind: k.internship, org: 'SETHAS', tags: ['React Native', 'TypeScript', 'Django'], ...e.sethas },
    { when: '2025', kind: k.scholarship, org: 'IFRN', tags: ['Flutter', 'Dart'], ...e.ifrnFlutter },
    { when: '2025', kind: k.freelance, org: 'Inspire Logic', tags: ['React.js', 'PostgreSQL'], ...e.inspireLogic },
    { when: '2024', kind: k.scholarship, org: 'IFRN', tags: ['Unity', 'C#', 'AR', 'VR'], ...e.ifrnAR },
    {
      when: '2023', kind: k.internship,
      org: language === 'pt' ? 'Secretaria de Infraestrutura do RN' : 'Infrastructure Department of RN',
      tags: [language === 'pt' ? 'Suporte de TI' : 'IT Support'], ...e.secretaria,
    },
  ], [e, k, now, language])
}

/* Apps que só existem no celular. O PLP fica fora da lista de projetos
   de propósito: abrem o mesmo modal de detalhe, mas não entram no carrossel
   nem na navegação anterior/próximo dele. O PatchMap aponta para o índice da
   lista, então continua sendo o mesmo projeto em todo lugar. */
function useMobileApps() {
  const projects = useProjects()
  const t = useTranslation()
  const p = t.projects
  const m = t.mobile
  return useMemo(() => {
    const patchmap = projects.findIndex(x => x.id === 'patchmap')
    return [
      {
        id: 'plp', name: 'Programa Leite Potiguar', tag: m.maintained,
        image: '/plp-login.jpg',
        target: {
          id: 'plp', num: '07', name: 'Programa Leite Potiguar', year: '2026',
          images: ['/plp-login.jpg'], portrait: true,
          tags: ['React Native', 'TypeScript'],
          href: 'https://play.google.com/store/apps/details?id=com.colaborador_pontt',
          accent: '#111a45', glow: '#c2447c', ...p.plp,
        },
      },
      {
        id: 'patchmap', name: 'PatchMap', tag: m.built,
        image: '/patchmap-app.png', target: patchmap,
      },
    ]
  }, [projects, p, m])
}

/* Só framework, linguagem e plataforma. HTML, CSS, Tailwind, Vite, Expo e GitHub
   saíram: são pressupostos de qualquer front-end, e listá-los dilui o que pesa. */
function useStacks() {
  const g = useTranslation().stack.groups
  return useMemo(() => ({
    [g.web]: [['React', '⚛'], ['TypeScript', 'TS'], ['JavaScript', 'JS']],
    [g.mobile]: [['React Native', '⚛'], ['Flutter', '◇'], ['Dart', '◑']],
    [g.backend]: [['Node.js', '⬡'], ['Django', 'dj'], ['Docker', '⛴'], ['Git', 'G'], ['Vercel', '▲']],
    [g.database]: [['PostgreSQL', 'P'], ['Firebase', 'F'], ['Supabase', 'S']],
  }), [g])
}

/* Stacks principais. Antes isto era contado automaticamente pelas tags dos projetos,
   e a contagem bruta media a coisa errada: Tailwind aparecia em 4 dos 6 repositórios
   e liderava, enquanto React Native e Django — que sustentam o trabalho do dia a dia
   no estágio — mal pontuavam. A lista é curada; o peso é o quanto cada uma carrega
   hoje, e o rótulo diz onde ela é usada de verdade. */
function useCoreStack() {
  const c = useTranslation().stack.core
  return useMemo(() => [
    { k: 'React.js', w: 100, where: c.react },
    { k: 'React Native', w: 88, where: c.reactNative },
    { k: 'Django', w: 76, where: c.django },
    { k: 'TypeScript', w: 70, where: c.typescript },
    { k: 'PostgreSQL', w: 58, where: c.postgres },
  ], [c])
}

/* ---------------- reveal ---------------- */
const EASE = 'cubic-bezier(.32,.72,0,1)'
const TRANS = `opacity 1s ${EASE}, transform 1.1s ${EASE}, filter 1s ${EASE}`
/* Entrada na tela: nasce visível e só esconde o que está abaixo da dobra; quando
   chega a 90% da altura, entra. Usado pelo Reveal, pelos títulos e contadores. */
function useEnter(ref) {
  const [st, setSt] = useState('show')
  useLayoutEffect(() => {
    const el = ref.current
    if (el && el.getBoundingClientRect().top > viewport().h * 0.9) setSt('pre')
  }, [ref])
  useEffect(() => {
    if (st !== 'pre') return
    const check = () => {
      const el = ref.current; if (!el) return
      const r = el.getBoundingClientRect()
      if (r.top < viewport().h * 0.9 && r.bottom > -40) { setSt('in'); off() }
    }
    const off = () => { removeEventListener('scroll', check); removeEventListener('resize', check); clearTimeout(tm) }
    addEventListener('scroll', check, { passive: true }); addEventListener('resize', check)
    const tm = setTimeout(() => { setSt('in'); off() }, 2600) // rede de segurança: nada fica em branco
    check()
    return off
  }, [st, ref])
  return st
}

function Reveal({ as = 'div', className = '', style, delay = 0, y = 26, children, ...rest }) {
  const ref = useRef(null)
  const hidden = useEnter(ref) === 'pre'
  const Tag = as
  return <Tag ref={ref} className={className} {...rest}
    style={{ ...style, opacity: hidden ? 0 : 1, transform: hidden ? `translateY(${y}px)` : 'none', filter: hidden ? 'blur(10px)' : 'none', transition: TRANS, transitionDelay: (hidden ? 0 : delay) + 'ms' }}>
    {children}
  </Tag>
}

/* Blur Text (React Bits), do jeito da Apple: o título entra palavra por palavra,
   cada uma saindo do desfoque e subindo um pouco. Terminada a entrada, nenhuma
   palavra fica com filtro ou transform, então o texto volta a ser vetor nítido. */
function BlurTitle({ title, dim }) {
  const ref = useRef(null)
  const st = useEnter(ref)
  let n = 0
  const words = (txt) => txt.split(' ').map((w, k) => {
    const i = n++
    return <span key={k} className="bw" style={{ transitionDelay: st === 'in' ? i * 55 + 'ms' : '0ms' }}>{w}{' '}</span>
  })
  return <h2 ref={ref} className={'big btitle' + (st === 'pre' ? ' pre' : '')} aria-label={title + ' ' + dim}>
    <span aria-hidden="true">{words(title)}</span>
    <span className="dim" aria-hidden="true">{words(dim)}</span>
  </h2>
}

/* Count Up (React Bits): o número sobe de zero quando entra na tela, com a
   desaceleração do iOS. Sem movimento reduzido, mostra o valor final direto. */
function CountUp({ to, suffix = '' }) {
  const ref = useRef(null)
  const [v, setV] = useState(to)
  /* conta só quando o número aparece de verdade (60% visível); a rede de
     segurança do Reveal dispararia fora da tela e a contagem passaria sem ninguém ver */
  useEffect(() => {
    const el = ref.current; if (!el || reduced()) return
    if (el.getBoundingClientRect().top < viewport().h * 0.9) return // já estava na tela: fica o valor final
    setV(0)
    let raf, fin
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      let t0
      const step = (t) => {
        if (t0 == null) t0 = t
        const k = Math.min(1, (t - t0) / 1300)
        setV(Math.round(to * (1 - Math.pow(1 - k, 4))))
        if (k < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
      fin = setTimeout(() => setV(to), 1500) // aba em segundo plano pausa o rAF: o número final chega mesmo assim
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(fin) }
  }, [to])
  return <b ref={ref} className="cup">{v}{suffix}</b>
}

/* Parallax: o elemento anda em sentido contrário à rolagem, numa fração da
   distância percorrida, e o CSS lê o deslocamento em --py. Escrever uma variável
   (e não o transform inteiro) deixa a regra livre para compor com escala. */
function useParallax(rate = 0.18, max = 140) {
  const ref = useRef(null)
  useEffect(() => {
    if (reduced()) return
    let raf = null
    const frame = () => {
      raf = null
      const el = ref.current; if (!el) return
      const r = el.getBoundingClientRect()
      if (r.bottom < -200 || r.top > viewport().h + 200) return // fora de vista, não gasta quadro
      const mid = r.top + r.height / 2 - viewport().h / 2
      /* inteiro: meio pixel de deslocamento borraria o texto no antialiasing */
      const py = Math.round(Math.max(-max, Math.min(max, -mid * rate)))
      el.style.setProperty('--py', py + 'px')
    }
    const on = () => { if (raf == null) raf = requestAnimationFrame(frame) }
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    frame()
    return () => {
      removeEventListener('scroll', on); removeEventListener('resize', on)
      if (raf != null) cancelAnimationFrame(raf)
    }
  }, [rate, max])
  return ref
}

function useInView(threshold = 0.85) {
  const ref = useRef(null); const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (seen) return
    const check = () => {
      const el = ref.current; if (!el) return
      const r = el.getBoundingClientRect()
      if (r.top < viewport().h * threshold && r.bottom > 0) { setSeen(true); removeEventListener('scroll', check) }
    }
    addEventListener('scroll', check, { passive: true }); check()
    const tm = setTimeout(check, 400)
    return () => { removeEventListener('scroll', check); clearTimeout(tm) }
  }, [seen, threshold])
  return [ref, seen]
}

/* ---------------- mockup com screenshot real ---------------- */
function Shot({ src, alt, eager = false }) {
  return <div className="mini">
    <div className="dts"><i></i><i></i><i></i></div>
    <div className="shot"><img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" /></div>
  </div>
}

/* ---------------- tela do MacBook ---------------- */
/* Fundo da célula do retrato: aparece enquanto o JPEG não chegou, para não piscar um
   retângulo vazio no meio da abertura da tampa. Vetorial, então acompanha o --u. */
function Portrait() {
  return <svg className="avsvg" viewBox="0 0 120 150" preserveAspectRatio="xMidYMid slice"
    aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="pf-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#16283c" /><stop offset="1" stopColor="#0a0f16" />
      </linearGradient>
      <linearGradient id="pf-fg" x1=".2" y1="0" x2=".8" y2="1">
        <stop offset="0" stopColor="#5ac8fa" /><stop offset="1" stopColor="#2997ff" />
      </linearGradient>
    </defs>
    <rect width="120" height="150" fill="url(#pf-bg)" />
    <g fill="none" stroke="#2997ff" strokeOpacity=".18">
      <circle cx="60" cy="66" r="52" /><circle cx="60" cy="66" r="40" /><circle cx="60" cy="66" r="28" />
    </g>
    <path d="M60 108c-23 0-42 17-45 40v2h90v-2c-3-23-22-40-45-40z" fill="url(#pf-fg)" />
    <circle cx="60" cy="62" r="27" fill="url(#pf-fg)" />
  </svg>
}

/* A tela do notebook é um mini-site de verdade: a barra lateral troca o painel,
   a URL acompanha e os itens levam para o mesmo lugar que levariam na página
   (projeto abre o detalhe, experiência rola até a seção, contato manda e-mail).
   Tudo é dimensionado em em sobre --u, então cresce junto com a tela sem borrar. */
const MAC_PANES = ['projetos', 'sobre', 'stack', 'experiencia', 'contato']
const MAC_SLUG = { pt: MAC_PANES, en: ['projects', 'about', 'stack', 'experience', 'contact'] }

function MacScreen({ open, go, notes = [] }) {
  const t = useTranslation()
  const { language } = useLanguage()
  const [pane, setPane] = useState('sobre')
  const labels = { projetos: t.nav.projects, sobre: t.hero.aboutNav, stack: t.nav.stack, experiencia: t.nav.experience, contato: t.nav.contact }
  const slug = (MAC_SLUG[language] || MAC_SLUG.pt)[MAC_PANES.indexOf(pane)]
  return <div className="osx">
    <div className="tb">
      <i className="r"></i><i className="y"></i><i className="g"></i>
      <span className="url"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>mauriciosts.com/{slug}</span>
    </div>
    <div className="cols">
      <nav className="side" aria-label={t.hero.aboutNav}>
        <div className="av"><b>MS</b> Mauricio</div>
        {MAC_PANES.map(id => (
          <button key={id} className={'nv' + (pane === id ? ' on' : '')} onClick={() => setPane(id)}
            aria-current={pane === id ? 'page' : undefined}>{labels[id]}</button>
        ))}
      </nav>
      <div className="body" key={pane}>
        {pane === 'sobre' && <MacAbout />}
        {pane === 'projetos' && <MacProjects open={open} />}
        {pane === 'stack' && <MacStack />}
        {pane === 'experiencia' && <MacExperience go={go} />}
        {pane === 'contato' && <MacContact />}
      </div>
    </div>
    <MacNotes notes={notes} />
  </div>
}

/* Notificações do macOS no canto de baixo da tela: três de uma vez, e a cada
   poucos segundos chega uma nova no topo e as outras descem uma posição (a de
   baixo sai). Troca sozinha com o notebook na tela; com o mouse em cima, espera. */
function MacNotes({ notes }) {
  const t = useTranslation()
  const ref = useRef(null)
  const [start, setStart] = useState(0)
  const [seen, setSeen] = useState(false)
  const [hover, setHover] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!seen || hover || reduced() || notes.length <= 3) return
    const id = setInterval(() => setStart(k => (k - 1 + notes.length) % notes.length), 3600)
    return () => clearInterval(id)
  }, [seen, hover, notes.length])
  if (!notes.length) return null
  const slots = [0, 1, 2].map(i => notes[(start + i) % notes.length])
  return <div className="mnotes" ref={ref} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
    {slots.map((n, i) => (
      /* o vidro fica no lugar; o conteúdo entra de cima e sai por baixo */
      <button key={i} className="mn" onClick={n.onClick}>
        <AnimatePresence initial={false} mode="popLayout">
          <Motion.span key={n.id} className="mn-in"
            initial={{ opacity: 0, y: '-55%' }} animate={{ opacity: 1, y: '0%' }} exit={{ opacity: 0, y: '55%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            transformTemplate={({ y }) => (y === '0%' || y === 0 ? 'none' : `translateY(${y})`)}>
            <span className="mn-ico" style={{ background: n.color }}>{n.icon}</span>
            <span className="mn-t">
              <span className="mn-h"><b>{n.app}</b><i>{i === 0 ? t.hero.phone.now : `${i} ${t.hero.phone.min}`}</i></span>
              <span className="mn-b">{n.body}</span>
            </span>
          </Motion.span>
        </AnimatePresence>
      </button>
    ))}
  </div>
}

function MacAbout() {
  const t = useTranslation()
  return <>
    <div className="prof">
      {/* 750x1334 aguenta o mergulho: na tela cheia a célula pede ~710x1300 reais,
          então a foto é reduzida, nunca ampliada */}
      <div className="ph"><Portrait /><img src="/profile.jpeg" alt="Mauricio Santos" decoding="async" /></div>
      <div className="bio">
        <div className="h">{t.hero.aboutTitle}</div>
        <p dangerouslySetInnerHTML={{ __html: t.hero.aboutP1 }} />
        <p dangerouslySetInnerHTML={{ __html: t.hero.aboutP2 }} />
      </div>
    </div>
    <div className="sts">
      <div className="st"><CountUp to={9} />{t.hero.stats.projects}</div>
      <div className="st"><CountUp to={2} suffix="+" />{t.hero.stats.years}</div>
      <div className="st"><CountUp to={2} />{t.hero.stats.degrees}</div>
    </div>
  </>
}

function MacProjects({ open }) {
  const t = useTranslation()
  const projects = useProjects()
  return <>
    <div className="h">{t.nav.projects}</div>
    <div className="pgrid">
      {projects.slice(0, 6).map((p, i) => (
        <button key={p.id} className="pcard" style={{ '--acc': p.accent, '--glow': p.glow }} onClick={() => open(i)}>
          <span className="pimg"><img src={p.images[0]} alt="" loading="lazy" decoding="async" /></span>
          <b>{p.name}</b><span>{p.type}</span>
        </button>
      ))}
    </div>
  </>
}

function MacStack() {
  const t = useTranslation()
  const core = useCoreStack()
  const stacks = useStacks()
  const max = Math.max(...core.map(u => u.w))
  return <>
    <div className="h">{t.stack.usageTitle}</div>
    <div className="sbars">
      {core.map(u => (
        <div key={u.k}>
          <div className="sl"><span>{u.k}</span><i>{u.where}</i></div>
          <div className="st2"><i style={{ width: (u.w / max * 100) + '%' }} /></div>
        </div>
      ))}
    </div>
    <div className="sgroups">
      {Object.entries(stacks).map(([g, list]) => (
        <div key={g}><small>{g}</small><div>{list.map(([nm]) => <span key={nm}>{nm}</span>)}</div></div>
      ))}
    </div>
  </>
}

function MacExperience({ go }) {
  const t = useTranslation()
  const xs = useExperiences()
  return <>
    <div className="h">{t.nav.experience}</div>
    <div className="xlist">
      {xs.map((x, i) => (
        <button key={i} onClick={() => go('experiencia')}>
          <span className="xw">{x.when}</span>
          <span className="xm"><b>{x.role}</b><span>{x.org}</span></span>
          <span className="xk">{x.kind}</span>
        </button>
      ))}
    </div>
  </>
}

function MacContact() {
  const t = useTranslation()
  const [copied, setCopied] = useState(false)
  useEffect(() => { if (!copied) return; const tm = setTimeout(() => setCopied(false), 1600); return () => clearTimeout(tm) }, [copied])
  const copy = async () => { try { await navigator.clipboard?.writeText(MAIL); setCopied(true) } catch { location.href = 'mailto:' + MAIL } }
  return <div className="mcontact">
    <div className="hh">{t.contact.title}<span>{t.contact.dim}</span></div>
    <p>{t.contact.lede}</p>
    <div className="crow2">
      <a className="cbtn pri" href={'mailto:' + MAIL}>{t.contact.send}</a>
      <button className="cbtn" onClick={copy}>{copied ? t.contact.copied : t.contact.copy}</button>
    </div>
    <div className="clinks">
      <a href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub</a>
      <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
    </div>
  </div>
}

/* Gradual Blur (React Bits) nas bordas da tela, como o scroll edge effect do
   iOS: o conteúdo que passa por baixo da barra de cima (e da de abas, no
   celular) vai desfocando aos poucos em vez de cortar seco. São camadas de
   backdrop-filter com máscaras em degraus, cada uma desfocando mais. */
function ScrollEdges() {
  return <>
    <div className="edge top" aria-hidden="true"><i /><i /><i /></div>
    <div className="edge bot" aria-hidden="true"><i /><i /><i /></div>
  </>
}

/* ---------------- header ---------------- */
function Nav({ active, go }) {
  const t = useTranslation()
  const { language, toggleLanguage } = useLanguage()
  const items = [[t.nav.overview, 'home'], [t.nav.products, 'produtos'], [t.nav.projects, 'projetos'], [t.nav.stack, 'stack'], [t.nav.experience, 'experiencia']]
  return <>
    <div className="lnav lg">
      <div className="lnav-in">
        <button className="name" onClick={() => go('home')}>Mauricio Santos</button>
        <div className="right">
          {items.map(([lbl, id]) => (
            <button key={id} className={'lk' + (active === id ? ' on' : '')} onClick={() => go(id)}>{lbl}</button>
          ))}
          <button className="lang" onClick={toggleLanguage} aria-label="Trocar idioma">{language === 'pt' ? 'EN' : 'PT'}</button>
          <button className="pill" onClick={() => go('contato')}>{t.nav.contact}</button>
        </div>
      </div>
    </div>
    <TabBar active={active} go={go} />
  </>
}

/* Ícones no traço dos SF Symbols: 24px, linha 1.8, pontas redondas. */
const TAB_ICONS = {
  home: <path d="M3.8 10.4 12 3.6l8.2 6.8v9.1a1.4 1.4 0 0 1-1.4 1.4H15v-6.2H9v6.2H5.2a1.4 1.4 0 0 1-1.4-1.4z" />,
  produtos: <><rect x="3.6" y="3.6" width="7.2" height="7.2" rx="2.2" /><rect x="13.2" y="3.6" width="7.2" height="7.2" rx="2.2" />
    <rect x="3.6" y="13.2" width="7.2" height="7.2" rx="2.2" /><rect x="13.2" y="13.2" width="7.2" height="7.2" rx="2.2" /></>,
  projetos: <path d="M3.4 7.6A2.4 2.4 0 0 1 5.8 5.2h3.4l2 2.1h7a2.4 2.4 0 0 1 2.4 2.4v8.1a2.4 2.4 0 0 1-2.4 2.4H5.8a2.4 2.4 0 0 1-2.4-2.4z" />,
  stack: <><path d="M12 3.4 3.4 7.8 12 12.2l8.6-4.4z" /><path d="m3.4 12 8.6 4.4 8.6-4.4" /><path d="m3.4 16.2 8.6 4.4 8.6-4.4" /></>,
  experiencia: <><rect x="3.2" y="7.2" width="17.6" height="12.6" rx="2.6" /><path d="M9 7.2V5.6a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 5.6v1.6M3.2 12.6h17.6" /></>,
}
const TABS = ['home', 'produtos', 'projetos', 'stack', 'experiencia']

/* Barra de abas flutuante, de vidro, como no iOS: só no celular e no tablet.
   Rolando para baixo ela se recolhe na aba atual (o conteúdo ganha a tela);
   para cima, ou com um toque nela, volta inteira. */
function TabBar({ active, go }) {
  const t = useTranslation()
  const [min, setMin] = useState(false)
  useEffect(() => {
    let last = scrollY, raf = null
    const frame = () => {
      raf = null
      const y = scrollY, d = y - last
      if (Math.abs(d) < 6) return
      setMin(d > 0 && y > 240)
      last = y
    }
    const on = () => { if (raf == null) raf = requestAnimationFrame(frame) }
    addEventListener('scroll', on, { passive: true })
    return () => { removeEventListener('scroll', on); if (raf != null) cancelAnimationFrame(raf) }
  }, [])
  /* o contato não tem aba: enquanto ele está na tela, a lente fica na última */
  const cur = Math.max(0, TABS.indexOf(active === 'contato' ? 'experiencia' : active))
  const press = (id, i) => {
    if (min && i === cur) { setMin(false); return }
    go(id)
  }
  return <nav className={'tabbar lg' + (min ? ' min' : '')} style={{ '--i': cur }} aria-label="Seções">
    <span className="tab-lens" aria-hidden="true" />
    {TABS.map((id, i) => (
      <button key={id} className={'tab' + (i === cur ? ' on' : '')} onClick={() => press(id, i)}
        aria-current={i === cur ? 'true' : undefined} tabIndex={min && i !== cur ? -1 : 0}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{TAB_ICONS[id]}</svg>
        <span>{t.tabs[id]}</span>
      </button>
    ))}
  </nav>
}

/* ---------------- hero + notebook ---------------- */
function Hero({ go, open }) {
  const t = useTranslation()
  const { language } = useLanguage()
  const projects = useProjects()
  const { dc, mm } = useProducts()
  /* as notificações do iPhone: cada uma abre o projeto dela */
  const notes = useMemo(() => {
    const pm = projects.findIndex(x => x.id === 'patchmap')
    return [
      { id: 'patchmap', app: 'PatchMap', body: projects[pm]?.head, color: 'linear-gradient(160deg,#4aa8ff,#0a5cff)', onClick: () => open(pm),
        icon: <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><rect x="4" y="5" width="16" height="12" rx="2.5" /><path d="M8 9v4M12 9v4M16 9v4M9 21h6" /></svg> },
      { id: 'dc', app: dc.name, body: dc.head, color: 'linear-gradient(160deg,#9a7dff,#5b3df5)', onClick: () => open(dc),
        icon: <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 8 4 4-4 4M12 16h6" /></svg> },
      { id: 'mm', app: mm.name, body: mm.head, color: 'linear-gradient(160deg,#b8ff6a,#4fb81c)', onClick: () => open(mm),
        icon: <svg viewBox="0 0 24 24" fill="none" stroke="#0a1206" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 17l5-5 4 4 7-8" /><path d="M15 8h5v5" /></svg> },
      /* o resto dos projetos entra no rodízio, com o ícone na cor de cada um */
      ...projects.map((x, i) => ({ x, i })).filter(({ x }) => x.id !== 'patchmap').map(({ x, i }) => ({
        id: x.id, app: x.name, body: x.head, onClick: () => open(i),
        color: `linear-gradient(160deg,${x.glow},${x.accent})`,
        icon: <b>{x.name.charAt(0)}</b>,
      })),
    ]
  }, [projects, dc, mm, open])
  const cue = useRef(null)
  const intro = useParallax(0.22, 180)   // o bloco de abertura sobe mais devagar que a página

  /* o convite de rolagem some assim que a página sai do topo, para não competir
     com o notebook que abre logo abaixo */
  useEffect(() => {
    const on = () => { if (cue.current) cue.current.style.opacity = Math.max(0, 1 - scrollY / 200) }
    addEventListener('scroll', on, { passive: true }); on()
    return () => removeEventListener('scroll', on)
  }, [])

  return <section id="home" className="hero">
    <div className="wrap hero-in" ref={intro}>
      <Reveal className="kick" y={14}>{t.hero.kick}</Reveal>
      <Reveal as="h1" delay={60} y={18}>Mauricio Santos</Reveal>
      <Reveal className="sub" delay={130} y={18}><b dangerouslySetInnerHTML={{ __html: t.hero.role }} /></Reveal>
      <Reveal className="cta" delay={200} y={14}>
        <button className="btn" onClick={() => go('projetos')}>{t.hero.ctaProjects}<span className="bi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h13M13 6l6 6-6 6" /></svg></span></button>
        <a className="alink" href="#contato" onClick={(ev) => { ev.preventDefault(); go('contato') }}>
          {t.hero.ctaTalk}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M9 6l6 6-6 6" /></svg>
        </a>
      </Reveal>
      {/* convite para rolar até o notebook; o JS apaga assim que a rolagem começa */}
      <div className="scrollcue" ref={cue}>
        <span>{t.hero.scrollCue}</span>
        <i></i>
      </div>
    </div>

    <MacbookScroll title={t.hero.scrollHint}><MacScreen open={open} go={go} notes={notes} /></MacbookScroll>
    <PhoneScroll title={t.hero.phone.title} hint={t.hero.phone.hint} live={t.hero.phone.live} status={t.hero.phone.status}
      nowLabel={t.hero.phone.now} minLabel={t.hero.phone.min} notes={notes} photo="/profile.jpeg" locale={language === 'pt' ? 'pt-BR' : 'en-US'} />

    {/* no celular o notebook sai e o "sobre" entra como cartão de contato do iOS:
        foto grande com o título por cima, texto embaixo e os números em widgets */}
    <div className="mbio">
      <Reveal className="mposter" y={24}>
        <img src="/profile.jpeg" alt="Mauricio Santos" decoding="async" />
        <div className="mcap">
          <span>{t.hero.aboutNav}</span>
          <h3>{t.hero.aboutTitle}</h3>
        </div>
      </Reveal>
      <Reveal className="mtext" delay={60} y={16}>
        <p dangerouslySetInnerHTML={{ __html: t.hero.aboutP1 }} />
        <p dangerouslySetInnerHTML={{ __html: t.hero.aboutP2 }} />
      </Reveal>
      <Reveal className="mwid" delay={100} y={16}>
        <div><CountUp to={9} /><span>{t.hero.stats.projects}</span></div>
        <div><CountUp to={2} suffix="+" /><span>{t.hero.stats.years}</span></div>
        <div><CountUp to={2} /><span>{t.hero.stats.degrees}</span></div>
      </Reveal>
    </div>

    <div className="wrap hero-foot"><p className="foot">{t.hero.footNote}</p></div>
  </section>
}

/* ---------------- último lançamento ---------------- */
function Latest({ open }) {
  const t = useTranslation()
  const projects = useProjects()
  const i = projects.findIndex(p => p.id === 'patchmap')
  const p = projects[i]
  const [ref, seen] = useInView(0.95) // só baixa o vídeo de quem chegou perto dele
  const vid = useRef(null)

  useEffect(() => {
    if (!seen || reduced()) return
    const v = vid.current; if (!v) return
    v.muted = true // o Safari só aceita autoplay com a propriedade setada, não só o atributo
    v.play().catch(() => { }) // se o navegador recusar, fica o poster
  }, [seen])

  if (!p) return null
  return <TechScan><section id="ultimo" className="latest" ref={ref}>
    <div className="wrap">
      <Reveal className="chapter" y={14}>{t.latest.chapter}</Reveal>
      <BlurTitle title={t.latest.title} dim={t.latest.dim} />
      <Reveal className="lede" delay={110}>{p.head}</Reveal>
    </div>
    <Reveal className="lvwrap" delay={80}>
      <button className="lvideo" style={{ '--acc': p.accent, '--glow': p.glow }} onClick={() => open(i)}
        aria-label={`${t.latest.cta}: ${p.name}`}>
        <span className="lframe">
          {seen
            ? <video ref={vid} src="/patchmap-demo.mp4" poster="/patchmap-demo-poster.jpg"
              muted loop playsInline preload="metadata" tabIndex={-1} aria-hidden="true" />
            : <img src="/patchmap-demo-poster.jpg" alt="" />}
        </span>
        <span className="lbar">
          <span className="lmeta"><b>{p.name}</b><i>{p.num} · {p.type} · {p.year}</i></span>
          <span className="lcta">{t.latest.cta}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M9 6l6 6-6 6" /></svg>
          </span>
        </span>
      </button>
    </Reveal>
  </section></TechScan>
}

/* ---------------- projetos ---------------- */
function Highlights({ open }) {
  const t = useTranslation()
  const projects = useProjects()
  const rail = useRef(null)
  const [pos, setPos] = useState({ s: false, e: true })
  const upd = useCallback(() => {
    const el = rail.current; if (!el) return
    setPos({ s: el.scrollLeft > 8, e: el.scrollLeft < el.scrollWidth - el.clientWidth - 8 })
  }, [])
  useEffect(() => {
    const el = rail.current; if (!el) return
    el.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd)
    const tm = setTimeout(upd, 300)
    return () => { el.removeEventListener('scroll', upd); removeEventListener('resize', upd); clearTimeout(tm) }
  }, [upd])
  const nudge = (d) => {
    const el = rail.current; if (!el) return
    const card = el.querySelector('.hcard')
    el.scrollBy({ left: d * ((card?.offsetWidth || 320) + 20), behavior: 'smooth' })
  }
  return <TechScan><section id="projetos" className="projsec">
    <div className="gal-head">
      <Reveal as="h2" y={18}>{t.portfolio.title}</Reveal>
      <Reveal className="arrows" delay={80} y={0}>
        <button onClick={() => nudge(-1)} disabled={!pos.s} aria-label={t.portfolio.prev}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <button onClick={() => nudge(1)} disabled={!pos.e} aria-label={t.portfolio.next}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </Reveal>
    </div>
    <div className="rail" ref={rail}>
      {projects.map((p, i) => (
        <Reveal as="article" key={p.id} className="hcard" delay={Math.min(i, 3) * 70}>
          <button className="hopen" onClick={() => open(i)} onMouseMove={spot} aria-label={p.name}>
            <div className="top">
              <div className="n">{p.num} · <span className={p.rainbow ? 'rainbow' : undefined}>{p.type.toUpperCase()}</span></div>
              <h3>{p.head}</h3>
              <p className="d">{p.description}</p>
            </div>
            <div className="art" style={{ '--acc': p.accent, '--glow': p.glow }}>
              <Shot src={p.images[0]} alt={p.name} eager={i < 2} />
              <span className="plus">+</span>
            </div>
          </button>
        </Reveal>
      ))}
    </div>
  </section></TechScan>
}

/* ---------------- produtos próprios ---------------- */
/* DevConcursado e MINIMAU ficam fora da lista de projetos, como os apps mobile:
   abrem o mesmo modal de detalhe, mas não entram no carrossel. */
function useProducts() {
  const p = useTranslation().projects
  return useMemo(() => ({
    dc: {
      id: 'devconcursado', num: '01', name: 'DevConcursado', year: '2026',
      images: ['/devconcursado.jpg'],
      tags: ['React.js', 'TypeScript', 'Node.js', 'Prisma', 'PostgreSQL'],
      href: 'https://questoes.mauriciosts.com/',
      accent: '#100c26', glow: '#7c5cff', ...p.devConcursado,
    },
    mm: {
      id: 'minimau', num: '02', name: 'MINIMAU', year: '2026',
      /* telas do modo demonstração do próprio app, sem dado real */
      images: ['/minimau-1.jpg', '/minimau-2.jpg', '/minimau-3.jpg', '/minimau-4.jpg'], portrait: true,
      tags: ['React.js', 'Node.js', 'SQLite', 'Ollama', 'WebAuthn'],
      href: 'https://gastos.mauriciosts.com/',
      accent: '#0a1206', glow: '#9cff3a', ...p.minimau,
    },
  }), [p])
}

/* Luz que segue o cursor dentro do card: o CSS lê a posição em --mx/--my. */
function spot(ev) {
  const r = ev.currentTarget.getBoundingClientRect()
  ev.currentTarget.style.setProperty('--mx', (ev.clientX - r.left) + 'px')
  ev.currentTarget.style.setProperty('--my', (ev.clientY - r.top) + 'px')
}

function Products({ open }) {
  const t = useTranslation()
  const { dc, mm } = useProducts()
  const [ref, seen] = useInView(0.9)
  const [shot, setShot] = useState(0)

  /* o iPhone do MINIMAU troca de tela sozinho, só depois de entrar na tela */
  useEffect(() => {
    if (!seen || reduced()) return
    const id = setInterval(() => setShot(i => (i + 1) % mm.images.length), 2800)
    return () => clearInterval(id)
  }, [seen, mm.images.length])

  const Arrow = () => <span className="bi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h13M13 6l6 6-6 6" /></svg></span>

  return <TechScan><section id="produtos" className="prodsec" ref={ref}>
    <div className="wrap">
      <Reveal className="chapter" y={14}>{t.products.chapter}</Reveal>
      <BlurTitle title={t.products.title} dim={t.products.dim} />
      <Reveal className="lede" delay={110}>{t.products.lede}</Reveal>
    </div>
    <div className="bento">
      <Reveal as="article" className="bcard bcard-dc" delay={60} y={40}>
        <button className="bopen" style={{ '--acc': dc.accent, '--glow': dc.glow }} onMouseMove={spot}
          onClick={() => open(dc)} aria-label={`${t.products.open}: ${dc.name}`}>
          <span className="bmeta"><span className="live"><i></i>{t.products.live}</span><span>{dc.type}</span></span>
          <h3>{dc.name}</h3>
          <p className="bhead">{dc.head}</p>
          {/* no card vai a tela do celular, igual ao MINIMAU; o print do desktop fica no detalhe */}
          <span className="bphone">
            <Device image="/devconcursado-mobile.jpg" alt={dc.name} scale={0.86} parallaxStrength={8} rotateStrength={5} />
          </span>
          <span className="bfeat">{t.products.dcFeatures.map(f => <span key={f}>{f}</span>)}</span>
          <span className="bcta">{t.products.open}<Arrow /></span>
        </button>
      </Reveal>
      <Reveal as="article" className="bcard bcard-mm" delay={160} y={40}>
        <button className="bopen" style={{ '--acc': mm.accent, '--glow': mm.glow }} onMouseMove={spot}
          onClick={() => open(mm)} aria-label={`${t.products.open}: ${mm.name}`}>
          <span className="bmeta"><span className="live"><i></i>{t.products.live}</span><span>{mm.type}</span></span>
          <h3>{mm.name}</h3>
          <p className="bhead">{mm.head}</p>
          <span className="bphone">
            <Device scale={0.86} parallaxStrength={8} rotateStrength={5}>
              <span className="cycle">
                {mm.images.map((src, k) => (
                  <img key={src} src={src} alt={k === shot ? mm.name : ''} className={k === shot ? 'on' : ''}
                    loading="lazy" decoding="async" draggable="false" />
                ))}
              </span>
            </Device>
            <span className="dots" aria-hidden="true">
              {mm.images.map((src, k) => <i key={src} className={k === shot ? 'on' : ''}></i>)}
            </span>
          </span>
          <span className="bfeat">{t.products.mmFeatures.map(f => <span key={f}>{f}</span>)}</span>
          <span className="bcta">{t.products.open}<Arrow /></span>
        </button>
      </Reveal>
    </div>
  </section></TechScan>
}

/* ---------------- apps mobile ---------------- */
/* Com dois aparelhos o leque abre só as pontas; com três, o do meio fica na frente. */
const fanSlots = n => (n === 2 ? ['l', 'r'] : ['l', 'c', 'r'])

function MobileApps({ open }) {
  const t = useTranslation()
  const apps = useMobileApps()
  const slots = fanSlots(apps.length)
  return <TechScan><section id="mobile" className="mobsec">
    <div className="wrap">
      <Reveal className="chapter" y={14}>{t.mobile.chapter}</Reveal>
      <BlurTitle title={t.mobile.title} dim={t.mobile.dim} />
      <Reveal className="lede" delay={110}>{t.mobile.lede}</Reveal>
    </div>
    <Reveal className="fanwrap" delay={80} y={34}>
      <div className={'fanout' + (apps.length === 2 ? ' duo' : '')}>
        {apps.map((a, i) => (
          <button key={a.id} className={'fanit ' + slots[i]} onClick={() => open(a.target)}
            aria-label={`${t.mobile.open}: ${a.name}`}>
            <Device image={a.image} alt={a.name} scale={slots[i] === 'c' ? 1 : 0.86} parallaxStrength={10} rotateStrength={4} />
            <span className="fanlbl"><b>{a.name}</b><i>{a.tag}</i></span>
          </button>
        ))}
      </div>
    </Reveal>
  </section></TechScan>
}

/* ---------------- stack ---------------- */
function Bars() {
  const core = useCoreStack()
  const [ref, seen] = useInView(0.88)
  const max = Math.max(...core.map(u => u.w))
  return <div className="bars" ref={ref}>
    {core.map(u => (
      <div className="bar" key={u.k}>
        <div className="bl"><span>{u.k}</span><span>{u.where}</span></div>
        <div className="track"><div className="fill" style={{ width: seen ? (u.w / max * 100) + '%' : 0 }}></div></div>
      </div>
    ))}
  </div>
}

function Stack() {
  const t = useTranslation()
  const stacks = useStacks()
  const keys = Object.keys(stacks)
  const [tab, setTab] = useState(0)
  const firstKey = keys[0]
  useEffect(() => { setTab(0) }, [firstKey]) // troca de idioma reordena as abas
  return <TechScan><section id="stack">
    <div className="wrap">
      <Reveal className="chapter" y={14}>{t.stack.chapter}</Reveal>
      <BlurTitle title={t.stack.title} dim={t.stack.dim} />
      <Reveal className="lede" delay={110}>{t.stack.lede}</Reveal>
      <Reveal delay={80} style={{ marginTop: 56 }}>
        <div className="segwrap">
          <div className="seg" role="tablist">
            {keys.map((k, i) => (
              <button key={k} role="tab" aria-selected={i === tab} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>{k}</button>
            ))}
          </div>
        </div>
        <div className="chips">
          {(stacks[keys[tab]] || []).map(([nm, ic]) => <div className="chip" key={nm}><i>{ic}</i> {nm}</div>)}
        </div>
      </Reveal>
      <Reveal delay={60}>
        <div className="subhead" style={{ marginTop: 96 }}>{t.stack.usageTitle}</div>
        <Bars />
        <p className="foot">{t.stack.usageNote}</p>
      </Reveal>
    </div>
  </section></TechScan>
}

/* ---------------- experiência ---------------- */
function Experience() {
  const t = useTranslation()
  const experiences = useExperiences()
  const edu = [t.education.ifrn, t.education.estacio]
  const [open, setOpen] = useState(0)
  const [seen, setSeen] = useState(-1)
  const wrapRef = useRef(null), fillRef = useRef(null), itemRefs = useRef([])
  useEffect(() => {
    let raf = null
    const frame = () => {
      raf = null
      const w = wrapRef.current; if (!w) return
      const vh = viewport().h
      const r = w.getBoundingClientRect()
      if (fillRef.current) fillRef.current.style.height = Math.max(0, Math.min(r.height, vh * 0.6 - r.top)) + 'px'
      let last = -1
      itemRefs.current.forEach((el, i) => { if (el && el.getBoundingClientRect().top < vh * 0.72) last = i })
      setSeen(s => (last > s ? last : s)) // os pontos acendem e não apagam mais
    }
    const on = () => { if (raf == null) raf = requestAnimationFrame(frame) }
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); on()
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); if (raf != null) cancelAnimationFrame(raf) }
  }, [])
  return <TechScan><section id="experiencia">
    <div className="wrap">
      <Reveal className="chapter" y={14}>{t.experience.chapter}</Reveal>
      <BlurTitle title={t.experience.title} dim={t.experience.dim} />
      <Reveal className="lede" delay={110}>{t.experience.lede}</Reveal>
      <div className="exp" ref={wrapRef}>
        <div className="vrail"><i ref={fillRef}></i></div>
        {experiences.map((e, i) => (
          <div className={'xit' + (open === i ? ' open' : '') + (seen >= i ? ' seen' : '')} key={e.org + i}
            ref={(el) => { itemRefs.current[i] = el }}>
            <div className="xdot"></div>
            <button className="xhead" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
              <div className="xwhen">{e.when}</div>
              <div className="xmid">
                <div className="xrole">{e.role}</div>
                <div className="xorg">{e.org}</div>
                {e.place && <div className="xplace">{e.place}</div>}
              </div>
              <div className="xright">
                <span className="kindpill">{e.kind}</span>
                <span className="chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 9l6 6 6-6" /></svg></span>
              </div>
            </button>
            <div className="xdrop">
              <div className="xinner">
                <div className="xin">
                  <div>
                    <p className="xsum">{e.sum}</p>
                    <ul className="xb">{e.responsibilities.map(b => <li key={b}>{b}</li>)}</ul>
                    <div className="xtags">{e.tags.map(tg => <span className="xtag" key={tg}>{tg}</span>)}</div>
                  </div>
                  <div className="xmetric"><b>{e.tags[0]}</b><span>{t.experience.mainStack}</span></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Reveal className="subhead">{t.experience.eduTitle}</Reveal>
      <div className="edu">
        {edu.map((d, i) => (
          <Reveal className="educard" key={d.course} delay={i * 70}>
            <div className="st">{d.status}</div>
            <div className="c">{d.course}</div>
            <div className="s">{d.school}</div>
            <div className="w">{d.when}</div>
          </Reveal>
        ))}
      </div>
    </div>
  </section></TechScan>
}

/* ---------------- contato ---------------- */
const ICONS = {
  github: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.6 2 12.2c0 4.5 2.9 8.3 6.8 9.6.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.4-3.4-1.4-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .8.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.3 9.3 0 015 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5 3.9-1.3 6.8-5.1 6.8-9.6C22 6.6 17.5 2 12 2z" /></svg>,
  linkedin: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9h4v12H3zM10 9h3.8v1.7h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.5 4.78 5.76V21h-4v-5.6c0-1.34-.03-3.07-1.9-3.07-1.9 0-2.2 1.46-2.2 2.97V21h-4z" /></svg>,
  store: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 9l1-5h16l1 5M4 9v11h16V9M9 13h6" /></svg>,
  email: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 6h18v12H3zM3 7l9 6 9-6" /></svg>,
}

function Contact() {
  const t = useTranslation()
  const [copied, setCopied] = useState(false)
  useEffect(() => { if (!copied) return; const tm = setTimeout(() => setCopied(false), 1800); return () => clearTimeout(tm) }, [copied])
  const copy = async () => {
    try { await navigator.clipboard?.writeText(MAIL); setCopied(true) } catch { location.href = 'mailto:' + MAIL }
  }
  return <section id="contato" className="cta-sec">
    <div className="wrap">
      <BlurTitle title={t.contact.title} dim={t.contact.dim} />
      <Reveal className="lede" delay={110}>{t.contact.lede}</Reveal>
      <Reveal className="crow" delay={170}>
        <a className="btn" href={'mailto:' + MAIL}>{t.contact.send}<span className="bi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h13M13 6l6 6-6 6" /></svg></span></a>
        <button className="btn ghost" onClick={copy}>{copied ? t.contact.copied : t.contact.copy}</button>
      </Reveal>
      <Reveal className="foot" delay={220} style={{ textAlign: 'center' }}>{MAIL}</Reveal>
      <Reveal className="social" delay={260}>
        <a href={LINKS.github} target="_blank" rel="noopener noreferrer" aria-label={t.contact.labels.github}>{ICONS.github}</a>
        <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label={t.contact.labels.linkedin}>{ICONS.linkedin}</a>
        <a href={LINKS.store} target="_blank" rel="noopener noreferrer" aria-label={t.contact.labels.store}>{ICONS.store}</a>
        <a href={'mailto:' + MAIL} aria-label={t.contact.labels.email}>{ICONS.email}</a>
      </Reveal>
    </div>
  </section>
}

/* ---------------- detalhe do projeto ---------------- */
/* O brilho do fundo do modal vem do próprio projeto: a cor clara do gradiente
   do card, que é a última do `accent`. */
function glowOf(accent) {
  const hex = accent && accent.match(/#[0-9a-f]{3,8}/gi)
  return hex ? hex[hex.length - 1] : '#0a84ff'
}

function Detail({ index, close, goto }) {
  const t = useTranslation()
  const projects = useProjects()
  const open = index != null
  /* Número é projeto da lista; objeto é app que só vive na seção mobile. */
  const p = open ? (typeof index === 'number' ? projects[index] : index) : null
  const topRef = useRef(null)
  /* Trocar de projeto pelo par anterior/próximo mantém o modal aberto, então a
     rolagem precisa voltar ao topo na mão. */
  useEffect(() => { topRef.current?.scrollTo({ top: 0 }) }, [index])
  return <ModalCard
    open={open}
    onClose={close}
    scrollRef={topRef}
    gradientColor={p?.glow || glowOf(p?.accent)}
    animationVariant={SHEET.matches ? 'sheet' : 'scale'}
    animationSpeed="normal"
    springStiffness={240}
    springDamping={28}
    ariaLabel={p ? p.name : t.detail.project}
    closeLabel={t.detail.back}
    backdropGradientPosition="50% 8%"
  >
    {p && <DetailContent p={p} index={index} close={close} goto={goto} />}
  </ModalCard>
}

function DetailContent({ p, index, close, goto }) {
  const t = useTranslation()
  const projects = useProjects()
  const listed = typeof index === 'number'
  const prev = listed ? (index - 1 + projects.length) % projects.length : 0
  const next = listed ? (index + 1) % projects.length : 0
  return <TechScan><div className="detail">
    <div className="dbar"><div className="dbar-in">
      <button className="back" onClick={close}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M15 6l-6 6 6 6" /></svg> {t.detail.back}
      </button>
      <div className="nm">{p.name}</div>
      {p.href
        ? <a className="pill" href={p.href} target="_blank" rel="noopener noreferrer">{t.detail.access}</a>
        : <span className="pill off">{t.detail.soon}</span>}
    </div></div>

    <div className="dhero">
      <div className="n">{t.detail.project.toUpperCase()} {p.num} · <span className={p.rainbow ? 'rainbow' : undefined}>{p.type.toUpperCase()}</span></div>
      <h1>{p.name}</h1>
      <p className="t">{p.head}</p>
      <div className={p.portrait ? 'dpanel portrait' : 'dpanel'} style={{ '--acc': p.accent, '--glow': p.glow }}>
        {p.portrait
          ? <Device image={p.images[0]} alt={p.name} scale={0.62} autoAnimate />
          : <Shot src={p.images[0]} alt={p.name} eager />}
      </div>
      {p.images.length > 1 && (
        <div className={p.portrait ? 'dgal portrait' : 'dgal'}>
          {p.images.slice(1).map((img, i) => (
            <div className="gpic" key={img}><img src={img} alt={`${p.name} ${i + 2}`} loading="lazy" /></div>
          ))}
        </div>
      )}
    </div>

    <div className="dbody">
      <div className="dgrid">
        <div><div className="lbl">{t.detail.problem}</div><p>{p.problem}</p></div>
        <div><div className="lbl">{t.detail.solution}</div><p>{p.solution}</p></div>
      </div>
      <div className="specs">
        <div><div className="k">{t.detail.year}</div><div className="v">{p.year}</div></div>
        <div><div className="k">{t.detail.role}</div><div className="v">{p.role}</div></div>
        <div><div className="k">{t.detail.stack}</div><div className="v">{p.tags.join(' · ')}</div></div>
      </div>
      <div className="dcta">
        {p.href && <a className="btn" href={p.href} target="_blank" rel="noopener noreferrer">{t.detail.access}<span className="bi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h13M13 6l6 6-6 6" /></svg></span></a>}
        <button className="btn ghost" onClick={close}>{t.detail.others}</button>
      </div>
    </div>

    {listed && (
      <div className="dpair">
        <button onClick={() => goto(prev)}><small>{t.detail.prev}</small><h4>{projects[prev].name}</h4></button>
        <button className="nx" onClick={() => goto(next)}><small>{t.detail.next}</small><h4>{projects[next].name}</h4></button>
      </div>
    )}
  </div></TechScan>
}

/* ---------------- app ---------------- */
const IDS = ['home', 'produtos', 'projetos', 'stack', 'experiencia', 'contato']

export default function Site() {
  const t = useTranslation()
  const [active, setActive] = useState('home')
  const [detail, setDetail] = useState(null)

  useEffect(() => {
    let raf = null
    const frame = () => {
      raf = null
      const vh = viewport().h
      let cur = IDS[0]
      IDS.forEach(id => {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= vh * 0.35) cur = id
      })
      setActive(cur)
    }
    const on = () => { if (raf == null) raf = requestAnimationFrame(frame) }
    addEventListener('scroll', on, { passive: true }); on()
    return () => { removeEventListener('scroll', on); if (raf != null) cancelAnimationFrame(raf) }
  }, [])

  const go = (id) => {
    const el = document.getElementById(id)
    if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 52, behavior: 'smooth' })
  }

  return <>
    <ScrollEdges />
    <Nav active={active} go={go} />
    <Hero go={go} open={setDetail} />
    <Latest open={setDetail} />
    <Products open={setDetail} />
    <MobileApps open={setDetail} />
    <Highlights open={setDetail} />
    <Stack />
    <Experience />
    <Contact />
    <footer><div className="wrap">
      <div className="fn">{t.footer.note}</div>
      <div className="fr">
        <span><b>© 2026 Mauricio Santos.</b> {t.footer.rights}</span>
        <span>{t.footer.place}</span>
      </div>
    </div></footer>
    <Detail index={detail} close={() => setDetail(null)} goto={setDetail} />
  </>
}
