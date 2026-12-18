// Adaptado do React Bits, Animated Content (David Haz)
// https://reactbits.dev/animations/animated-content
import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function AnimatedContent({
  as = 'div', children, distance = 26, duration = 0.85, delay = 0,
  blur = 5, scale = 1, stagger = 0, threshold = 0.08, trigger = 'scroll', ...props
}) {
  const Tag = as
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const targets = stagger ? Array.from(el.children) : el
      const timeline = gsap.timeline({ paused: true })
      timeline.fromTo(targets,
        { y: distance, opacity: 0, scale, filter: `blur(${blur}px)` },
        {
          y: 0, opacity: 1, scale: 1, filter: 'blur(0px)', duration, stagger,
          ease: 'power3.out', clearProps: 'opacity,transform,filter'
        }, delay)

      if (trigger === 'mount') {
        timeline.play()
      } else {
        ScrollTrigger.create({
          trigger: el,
          start: `top ${(1 - threshold) * 100}%`,
          once: true,
          onEnter: () => timeline.play()
        })
      }
      // Um salto de teclado pode chegar ao controle antes da animação.
      const show = () => timeline.progress(1)
      el.addEventListener('focusin', show)
      return () => el.removeEventListener('focusin', show)
    })
    return () => media.revert()
  }, [distance, duration, delay, blur, scale, stagger, threshold, trigger])

  return <Tag ref={ref} {...props}>{children}</Tag>
}
