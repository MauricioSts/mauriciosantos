import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion as Motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import './PhoneScroll.css'

/* O par do MacbookScroll no celular. Em vez de abrir uma tampa, um iPhone sobe
   deitado, endireita de frente para quem lê e acorda: a tela de bloqueio mostra a
   hora de verdade, a Dynamic Island abre uma Live Activity e as notificações
   chegam uma a uma, cada uma levando a um projeto. Tudo acontece dentro do
   aparelho, que fica parado no meio da tela enquanto a página rola. */

const Q = '(max-width:767px)'

export default function PhoneScroll(props) {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && matchMedia(Q).matches)
  useEffect(() => {
    const mq = matchMedia(Q)
    const f = () => setOn(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [])
  return on ? <Phone {...props} /> : null
}

const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1)

function useClock(locale) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(id)
  }, [])
  return {
    time: now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false }),
    /* "segunda-feira, 7 de dezembro" com só a primeira letra maiúscula, como no iOS */
    date: cap(now.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })),
  }
}

/* janela de entrada de cada notificação: chegam espaçadas, de baixo para cima */
const NOTE_AT = [[0.5, 0.6], [0.6, 0.7], [0.7, 0.8]]

function Phone({ title, hint, live, status, nowLabel, minLabel, notes, locale, photo }) {
  const ref = useRef(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const still = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches
  const { time, date } = useClock(locale)

  /* Rodízio: depois que as três chegam, a cada poucos segundos entra uma
     notificação nova no topo e as outras descem uma posição, como no iOS. Só
     roda com o aparelho na tela e parado no fim da animação. */
  const [start, setStart] = useState(0)
  const [ready, setReady] = useState(false)
  const [seen, setSeen] = useState(false)
  useMotionValueEvent(p, 'change', v => setReady(v >= 0.82))
  useEffect(() => {
    const el = ref.current; if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (still || !ready || !seen || notes.length <= 3) return
    const id = setInterval(() => setStart(s => (s - 1 + notes.length) % notes.length), 3200)
    return () => clearInterval(id)
  }, [still, ready, seen, notes.length])
  const slots = [0, 1, 2].map(i => notes[(start + i) % notes.length])

  /* entrada: deitado e girado, sobe e fica de frente */
  const rotX = useTransform(p, [0, 0.3], [52, 0])
  const rotZ = useTransform(p, [0, 0.3], [-14, 0])
  const y = useTransform(p, [0, 0.3], ['34%', '0%'])
  const scale = useTransform(p, [0, 0.3], [0.78, 1])
  const sheen = useTransform(p, [0.05, 0.35], ['-100%', '100%'])
  /* a tela acorda depois que ele assenta */
  const sleep = useTransform(p, [0.2, 0.32], [1, 0])
  const wall = useTransform(p, [0.2, 0.45], [1.18, 1])
  /* a ilha vira Live Activity */
  /* A ilha já nasce no tamanho final e é recortada por clip-path até virar a
     pílula pequena: animar largura e altura recalculava o layout a cada quadro */
  const isClip = useTransform(p, [0.34, 0.44], ['inset(0% 32.8% 60.5% 32.8% round 40px)', 'inset(0% 0% 0% 0% round 22px)'])
  const isIn = useTransform(p, [0.42, 0.47], [0, 1])
  /* texto de fora */
  const titleOp = useTransform(p, [0, 0.16], [1, 0])
  const titleY = useTransform(p, [0, 0.16], [0, -20])
  const hintOp = useTransform(p, [0.8, 0.88], [0, 1])
  const halo = useTransform(p, [0.25, 0.5], [0, 1])

  const m = (v) => (still ? undefined : v)
  /* Nitidez: o navegador rasteriza um elemento transformado no tamanho em que a
     transformação começou e depois só amplia o bitmap, e é isso que deixava as
     letras turvas. Assim que o aparelho assenta, o transform vira "none" e o
     texto volta a ser desenhado como vetor, no tamanho real. */
  const settle = (at) => (_, gen) => (p.get() >= at ? 'none' : gen)

  return <div className="psc" ref={ref}>
    <div className="psc-stage">
      <Motion.p className="psc-title" style={m({ opacity: titleOp, y: titleY })}>{title}</Motion.p>

      <div className="psc-persp">
        <Motion.div className="psc-halo" style={m({ opacity: halo })} />
        <Motion.div className="psc-phone" style={m({ rotateX: rotX, rotateZ: rotZ, y, scale })} transformTemplate={still ? undefined : settle(0.3)}>
          <i className="psc-btn psc-act" /><i className="psc-btn psc-vu" /><i className="psc-btn psc-vd" /><i className="psc-btn psc-pwr" />
          <div className="psc-screen">
            <Motion.img className="psc-wall" src={photo} alt="" decoding="async" style={m({ scale: wall })} transformTemplate={still ? undefined : settle(0.45)} />
            <i className="psc-scrim" />

            <div className="psc-status"><span>{time}</span><span className="psc-sig"><i /><i /><i /><i /></span></div>

            {/* Dynamic Island: pílula preta que cresce e vira a Live Activity */}
            <Motion.div className="psc-island" style={m({ clipPath: isClip })}>
              <Motion.div className="psc-live" style={m({ opacity: isIn })}>
                <div className="psc-avatar"><img src={photo} alt="" /></div>
                <span><b>Mauricio Santos</b><i>{live}</i></span>
                <em><i />{status}</em>
              </Motion.div>
            </Motion.div>

            <div className="psc-lock">
              <span className="psc-date">{date}</span>
              <span className="psc-time">{time}</span>
            </div>

            <div className="psc-notes">
              {slots.map((n, i) => <Note key={i} n={n} at={NOTE_AT[i]} p={p} still={still}
                when={i === 0 ? nowLabel : `${i} ${minLabel}`} />)}
            </div>

            <div className="psc-home" />
            <Motion.i className="psc-sleep" style={m({ opacity: sleep })} />
          </div>
          <i className="psc-sheen"><Motion.i style={m({ x: sheen })} /></i>
        </Motion.div>
      </div>

      <Motion.p className="psc-hint" style={m({ opacity: hintOp })}>{hint}</Motion.p>
    </div>
  </div>
}

function Note({ n, at, p, still, when }) {
  const op = useTransform(p, at, [0, 1])
  const y = useTransform(p, at, [48, 0])
  const sc = useTransform(p, at, [0.92, 1])
  const settle = (_, gen) => (p.get() >= at[1] ? 'none' : gen)
  /* o vidro (o botão) fica parado no lugar; quem troca é o conteúdo, que entra
     de cima e sai por baixo, então a pilha parece descer uma posição */
  return <Motion.button className="psc-note" onClick={n.onClick} style={still ? undefined : { opacity: op, y, scale: sc }}
    transformTemplate={still ? undefined : settle}>
    <AnimatePresence initial={false} mode="popLayout">
      <Motion.span key={n.id} className="psc-nin"
        initial={{ opacity: 0, y: '-55%' }}
        animate={{ opacity: 1, y: '0%' }}
        exit={{ opacity: 0, y: '55%' }}
        transformTemplate={({ y }) => (y === '0%' || y === 0 ? 'none' : `translateY(${y})`)}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}>
        <span className="psc-ico" style={{ background: n.color }}>{n.icon}</span>
        <span className="psc-nt">
          <span className="psc-nh"><b>{n.app}</b><i>{when}</i></span>
          <span className="psc-nb">{n.body}</span>
        </span>
      </Motion.span>
    </AnimatePresence>
  </Motion.button>
}
