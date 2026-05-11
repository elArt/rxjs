import { useEffect, useRef, useState, useCallback } from 'react'
import { startGame } from '../engine/mainLogic'
import { emitMove, emitFire, setEngineActive } from '../engine/controls'
import { useTouchDevice } from '../hooks/useTouchDevice'

export function AsteroidsGame() {
  const canvasRef   = useRef<HTMLCanvasElement>(null)
  const [isGameOver, setIsGameOver] = useState(false)
  const isTouch = useTouchDevice()

  const launch = useCallback(() => {
    setIsGameOver(false)
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    canvas.width  = rect.width
    canvas.height = rect.height

    const cleanup = startGame(canvas, setIsGameOver)
    return cleanup
  }, [])

  useEffect(() => {
    const cleanup = launch()
    return () => { cleanup?.() }
  }, [launch])

  return (
    <div style={s.wrapper}>
      <canvas ref={canvasRef} style={s.canvas} />

      {/* ── Game over overlay ────────────────────────────────── */}
      {isGameOver && (
        <div style={s.overlay}>
          <h2 style={s.overTitle}>GAME OVER</h2>
          <button style={s.btn} onClick={launch}>Restart</button>
        </div>
      )}

      {/* ── Keyboard hint — тільки на десктопі ──────────────── */}
      {!isTouch && (
        <div style={s.keyHint}>
          <span>← → Rotate</span>
          <span>↑ Thrust</span>
          <span>Space Shoot</span>
        </div>
      )}

      {/* ── Touch controls — тільки на тач-девайсах ─────────── */}
      {isTouch && <div style={s.touchControls}>
        {/* Ліва сторона: поворот вліво */}
        <div style={s.touchLeft}>
          <TouchBtn
            label="←"
            onHold={() => emitMove('ArrowLeft')}
            style={s.touchBtn}
          />
        </div>

        {/* Права сторона: поворот вправо + тяга + вогонь */}
        <div style={s.touchRight}>
          <TouchBtn
            label="↑"
            onHold={() => { emitMove('ArrowUp'); setEngineActive(true) }}
            onRelease={() => setEngineActive(false)}
            style={s.touchBtn}
          />
          <TouchBtn
            label="→"
            onHold={() => emitMove('ArrowRight')}
            style={s.touchBtn}
          />
          <TouchBtn
            label="●"
            onHold={emitFire}
            holdInterval={200}
            style={{ ...s.touchBtn, ...s.touchFire }}
          />
        </div>
      </div>}
    </div>
  )
}

// ── TouchBtn ─────────────────────────────────────────────────────────────────

type TouchBtnProps = {
  label: string
  onHold: () => void
  onRelease?: () => void
  holdInterval?: number   // ms між повторами (default: 16 ≈ 60fps)
  style?: React.CSSProperties
}

function TouchBtn({ label, onHold, onRelease, holdInterval = 16, style }: TouchBtnProps) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const start = (e: React.PointerEvent) => {
    e.preventDefault()
    onHold()
    intervalRef.current = setInterval(onHold, holdInterval)
  }

  const stop = () => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null }
    onRelease?.()
  }

  return (
    <button
      style={style}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
    >
      {label}
    </button>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const s: Record<string, React.CSSProperties> = {
  wrapper: {
    position: 'relative',
    width: '100%',
    height: '100%',
    background: '#080808',
    userSelect: 'none',
  },
  canvas: {
    display: 'block',
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute', inset: 0,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
    gap: 20,
    zIndex: 20,
  },
  overTitle: {
    fontSize: 36, fontWeight: 300, letterSpacing: '0.2em', color: '#f0f0f0',
  },
  btn: {
    padding: '10px 32px', background: 'none', border: '1px solid #444',
    color: '#f0f0f0', fontFamily: 'inherit', fontSize: 13, letterSpacing: '0.08em',
    cursor: 'pointer', borderRadius: 6,
  },

  // Keyboard hint — прихована на тач-девайсах через media query (inline не підтримує,
  // але можна просто залишити — на мобільному вона перекривається кнопками)
  keyHint: {
    position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
    display: 'flex', gap: 24, fontSize: 11, color: 'rgba(255,255,255,0.2)',
    letterSpacing: '0.06em', fontFamily: 'monospace', whiteSpace: 'nowrap',
    pointerEvents: 'none',
  },

  // Touch controls — весь контейнер по низу екрану
  touchControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: '0 16px 24px',
    pointerEvents: 'none',  // сам контейнер не перехоплює
  },
  touchLeft: {
    display: 'flex',
    pointerEvents: 'all',
  },
  touchRight: {
    display: 'flex',
    gap: 8,
    pointerEvents: 'all',
  },

  // Базова touch-кнопка
  touchBtn: {
    width: 64,
    height: 64,
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.15)',
    color: 'rgba(255,255,255,0.7)',
    fontSize: 22,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'monospace',
    touchAction: 'none',
    WebkitTapHighlightColor: 'transparent',
    transition: 'background 0.1s',
  },

  // Кнопка вогню — трохи виділена
  touchFire: {
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.25)',
    color: '#f0f0f0',
  },
}
