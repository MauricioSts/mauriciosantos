// A luz acompanha o ponteiro só na superfície de vidro em uso.
export const glassEvents = {
  onPointerMove(event) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const surface = event.currentTarget
    const bounds = surface.getBoundingClientRect()
    surface.style.setProperty('--light-x', (event.clientX - bounds.left) + 'px')
    surface.style.setProperty('--light-y', (event.clientY - bounds.top) + 'px')
  },
  onPointerLeave(event) {
    event.currentTarget.style.removeProperty('--light-x')
    event.currentTarget.style.removeProperty('--light-y')
  },
}
