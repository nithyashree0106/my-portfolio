import { useEffect, useRef } from 'react'

// Mouse-following smoke: soft purple puffs spawn along the cursor, drift, grow and fade.
export default function Smoke() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr }
    resize(); addEventListener('resize', resize)

    // pre-rendered soft puff sprite (cheap to draw many times)
    const s = document.createElement('canvas'); s.width = s.height = 128
    const g = s.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    gr.addColorStop(0, 'rgba(70,200,160,0.5)'); gr.addColorStop(0.45, 'rgba(0,106,78,0.28)'); gr.addColorStop(1, 'rgba(0,106,78,0)')
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128)

    const P = []; let last = null, raf, t = 0
    const spawn = (x, y, n) => {
      for (let i = 0; i < n; i++) P.push({
        x: x + (Math.random() - .5) * 20, y: y + (Math.random() - .5) * 20,
        vx: (Math.random() - .5) * .5, vy: -Math.random() * .45 - .05,
        r: 22 + Math.random() * 26, grow: .15 + Math.random() * .25,
        life: 0, max: 60 + Math.random() * 50, rot: Math.random() * 6,
      })
      if (P.length > 110) P.splice(0, P.length - 110)
    }
    // smoke only appears over empty space, never over text, cards, buttons or the photo
    const EMPTY = 'html,body,#root,main,section,footer,.hero-in,.hero-text,.split,.grid,.two,.sec,.projs,.row,.pills,.timeline,.stats'
    const move = e => {
      const p = e.touches ? e.touches[0] : e
      const el = document.elementFromPoint(p.clientX, p.clientY)
      if (!el || !el.matches(EMPTY)) { last = null; return }
      const d = last ? Math.hypot(p.clientX - last.x, p.clientY - last.y) : 0
      spawn(p.clientX, p.clientY, Math.min(2, 1 + Math.floor(d / 80)))
      last = { x: p.clientX, y: p.clientY }
    }
    addEventListener('mousemove', move); addEventListener('touchmove', move, { passive: true })

    const loop = () => {
      t += .01
      ctx.clearRect(0, 0, c.width, c.height)
      ctx.globalCompositeOperation = 'screen'
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.life++
        if (p.life > p.max) { P.splice(i, 1); continue }
        p.x += p.vx + Math.sin(t * 3 + p.rot) * .25; p.y += p.vy; p.r += p.grow
        const k = p.life / p.max
        ctx.globalAlpha = Math.sin(k * Math.PI) * .22
        const R = p.r * dpr
        ctx.drawImage(s, p.x * dpr - R, p.y * dpr - R, R * 2, R * 2)
      }
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('mousemove', move); removeEventListener('touchmove', move) }
  }, [])
  return <canvas ref={ref} className="smoke" aria-hidden="true" />
}
