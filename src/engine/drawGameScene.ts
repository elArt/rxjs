import { Asteroid, asteroids, bullets } from './data'
import { spawnInitialAsteroids, blinkVisible, isInvulnerable, lives$, triggerInvulnerability, score$ } from './gameLogic'

export const drawAsteroids = (ctx: CanvasRenderingContext2D) => {
  const { width, height } = ctx.canvas
  const needed = 5 - asteroids.length
  if (needed > 0) spawnInitialAsteroids(needed, width, height)
  asteroids.forEach((asteroid) => drawAsteroid(ctx, asteroid))
}

const drawAsteroid = (ctx: CanvasRenderingContext2D, asteroid: Asteroid) => {
  const { x, y } = asteroid.position
  const vertices = asteroid.vertices || 10
  const angle = asteroid.angle || 0
  if (!asteroid.offsets) return

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.beginPath()
  for (let i = 0; i < vertices; i++) {
    const theta = ((Math.PI * 2) / vertices) * i
    const r = asteroid.offsets[i]
    const px = Math.cos(theta) * r
    const py = Math.sin(theta) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.restore()
}

export const drawBullets = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = '#ffe066'
  bullets.forEach((b) => {
    ctx.beginPath()
    ctx.arc(b.position.x, b.position.y, b.radius, 0, Math.PI * 2)
    ctx.fill()
  })
}

export const drawHUD = (ctx: CanvasRenderingContext2D, width: number) => {
  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.font = '14px monospace'
  ctx.letterSpacing = '0.05em'
  ctx.fillText(`SCORE  ${score$.value}`, 20, 28)
  ctx.fillText(`LIVES  ${lives$.value}`, width - 100, 28)
  ctx.restore()
}

export const drawShip = (ctx: CanvasRenderingContext2D, ship: { x: number; y: number; angle: number }) => {
  if (!blinkVisible) return

  ctx.save()
  ctx.translate(ship.x, ship.y)
  ctx.rotate(ship.angle)
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(15, 0)
  ctx.lineTo(-8, 7)
  ctx.lineTo(-4, 0)
  ctx.lineTo(-8, -7)
  ctx.closePath()
  ctx.stroke()
  ctx.restore()

  for (const asteroid of asteroids) {
    const dx = asteroid.position.x - ship.x
    const dy = asteroid.position.y - ship.y
    if (Math.hypot(dx, dy) < asteroid.radius + 10 && !isInvulnerable) {
      lives$.next(lives$.value - 1)
      triggerInvulnerability()
      break
    }
  }
}
