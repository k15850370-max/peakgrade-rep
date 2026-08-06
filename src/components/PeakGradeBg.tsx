import { useEffect, useRef } from 'react'

/* Floating symbol definition */
interface Sym { x: number; y: number; char: string; size: number; opacity: number; speed: number; drift: number; phase: number }

const CHARS = ['∑', 'π', '∫', '√', '%', '÷', '×', 'Δ', 'λ', 'θ', 'φ', '∞', '≈', '±', '≠', 'α', 'β', '∂', '✏', '📐', '📏', '🔭', '📓', '🎓', 'GPA', '4.0', 'A+']

function rand(min: number, max: number) { return min + Math.random() * (max - min) }

export default function PeakGradeBg({ dim = false }: { dim?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const symsRef = useRef<Sym[]>([])
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const width = canvas.offsetWidth
      const height = canvas.offsetHeight
      if (!width || !height) return
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const initSymbols = () => {
      const width = canvas.offsetWidth
      const height = canvas.offsetHeight
      const count = Math.max(22, Math.floor((width * height) / 14000))
      symsRef.current = Array.from({ length: count }, () => ({
        x: rand(0, width),
        y: rand(0, height),
        char: CHARS[Math.floor(Math.random() * CHARS.length)],
        size: rand(12, 32),
        opacity: rand(0.04, 0.18),
        speed: rand(0.12, 0.4),
        drift: rand(-0.15, 0.15),
        phase: rand(0, Math.PI * 2),
      }))
    }

    const observer = new ResizeObserver(() => {
      resize()
      initSymbols()
    })

    resize()
    initSymbols()
    observer.observe(canvas)
    window.addEventListener('resize', resize)

    let t = 0
    const draw = () => {
      const w = canvas.offsetWidth; const h = canvas.offsetHeight
      ctx.clearRect(0, 0, w, h)

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, w, h)
      grad.addColorStop(0, '#070b12')
      grad.addColorStop(0.45, '#0c1220')
      grad.addColorStop(1, '#0a0e1a')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)

      // Golden accent glow — top-left
      const glow1 = ctx.createRadialGradient(w * 0.15, h * 0.2, 0, w * 0.15, h * 0.2, w * 0.4)
      glow1.addColorStop(0, 'rgba(251,191,36,0.07)')
      glow1.addColorStop(1, 'rgba(251,191,36,0)')
      ctx.fillStyle = glow1; ctx.fillRect(0, 0, w, h)

      // Purple accent glow — bottom-right
      const glow2 = ctx.createRadialGradient(w * 0.85, h * 0.8, 0, w * 0.85, h * 0.8, w * 0.45)
      glow2.addColorStop(0, 'rgba(124,58,237,0.1)')
      glow2.addColorStop(1, 'rgba(124,58,237,0)')
      ctx.fillStyle = glow2; ctx.fillRect(0, 0, w, h)

      // Blue glow — center-right
      const glow3 = ctx.createRadialGradient(w * 0.7, h * 0.35, 0, w * 0.7, h * 0.35, w * 0.3)
      glow3.addColorStop(0, 'rgba(37,99,235,0.07)')
      glow3.addColorStop(1, 'rgba(37,99,235,0)')
      ctx.fillStyle = glow3; ctx.fillRect(0, 0, w, h)

      // Floating symbols
      for (const s of symsRef.current) {
        const bobY = Math.sin(t * s.speed + s.phase) * 10
        const opa = s.opacity * (0.7 + 0.3 * Math.sin(t * 0.5 + s.phase))
        ctx.save()
        ctx.globalAlpha = opa
        ctx.font = `${s.size}px 'Courier New', monospace`
        ctx.fillStyle = '#fbbf24'
        ctx.fillText(s.char, s.x + Math.sin(t * 0.3 + s.phase) * 8, s.y + bobY)
        ctx.restore()

        // Slow drift upward, wrap around
        s.y -= s.speed * 0.3
        s.x += s.drift * 0.2
        if (s.y < -40) { s.y = h + 20; s.x = rand(0, w) }
        if (s.x < -40) s.x = w + 20
        if (s.x > w + 40) s.x = -20
      }

      // Grid dot overlay
      ctx.globalAlpha = 0.045
      ctx.fillStyle = '#818cf8'
      const spacing = 28
      for (let gx = 0; gx < w; gx += spacing) {
        for (let gy = 0; gy < h; gy += spacing) {
          ctx.beginPath(); ctx.arc(gx, gy, 1, 0, Math.PI * 2); ctx.fill()
        }
      }
      ctx.globalAlpha = 1

      // Dim overlay when requested
      if (dim) {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'
        ctx.fillRect(0, 0, w, h)
      }

      t += 0.016
      rafRef.current = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(rafRef.current)
    }
  }, [dim])

  return (
    <>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full peakgrade-bg"
        style={{ display: 'block', pointerEvents: 'none' }}
      />
      <style>{`
        .peakgrade-bg { min-height: 100vh; pointer-events: none; }
        @media (max-width: 1024px) {
          .peakgrade-bg { top: -80px; height: calc(100% + 160px); }
        }
        @media (max-width: 640px) {
          .peakgrade-bg { top: -120px; height: calc(100% + 240px); }
        }
      `}</style>
    </>
  )
}
