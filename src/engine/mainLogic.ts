import { gameLoop$ } from './gameLoop'
import { engineActive$, movement$, fire$ } from './controls'
import { map, Subscription, withLatestFrom } from 'rxjs'
import { drawAsteroids, drawBullets, drawHUD, drawShip } from './drawGameScene'
import { checkCollisions, isGameOver$, resetGame, shootBullet, updateAsteroids, updateBullets } from './gameLogic'

export const startGame = (canvas: HTMLCanvasElement, setGameOver: (v: boolean) => void): (() => void) => {
  resetGame()

  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  let ship = { x: canvas.width / 2, y: canvas.height / 2, angle: -Math.PI / 2 }
  let isOver = false

  const ROTATION_SPEED = 0.05
  const MOVE_SPEED = 4

  const actions: Record<string, () => void> = {
    ArrowLeft: () => { ship.angle -= ROTATION_SPEED },
    ArrowRight: () => { ship.angle += ROTATION_SPEED },
    ArrowUp: () => {
      ship.x += Math.cos(ship.angle) * MOVE_SPEED
      ship.y += Math.sin(ship.angle) * MOVE_SPEED
      // wrap around screen
      if (ship.x < 0) ship.x = canvas.width
      if (ship.x > canvas.width) ship.x = 0
      if (ship.y < 0) ship.y = canvas.height
      if (ship.y > canvas.height) ship.y = 0
    },
  }

  const subscriptions = new Subscription()

  subscriptions.add(movement$.subscribe((code) => { actions[code]?.() }))
  subscriptions.add(isGameOver$.subscribe((val) => { isOver = val; setGameOver(val) }))
  subscriptions.add(fire$.subscribe(() => { shootBullet(ship.x, ship.y, ship.angle) }))

  const flame$ = gameLoop$.pipe(
    withLatestFrom(engineActive$),
    map(([_, engineOn]) => engineOn ? { length: 10 + Math.random() * 5, color: Math.random() > 0.5 ? 'orange' : 'yellow' } : null)
  )

  subscriptions.add(flame$.subscribe((flame) => {
    if (!flame) return
    ctx.save()
    ctx.translate(ship.x, ship.y)
    ctx.rotate(ship.angle)
    ctx.beginPath()
    ctx.moveTo(-4, 3)
    ctx.lineTo(-4 - flame.length, 0)
    ctx.lineTo(-4, -3)
    ctx.closePath()
    ctx.fillStyle = flame.color
    ctx.fill()
    ctx.restore()
  }))

  subscriptions.add(gameLoop$.subscribe(() => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (isOver) { subscriptions.unsubscribe(); return }
    updateAsteroids(canvas.width, canvas.height)
    updateBullets(canvas.width, canvas.height)
    checkCollisions()
    drawAsteroids(ctx)
    drawBullets(ctx)
    drawHUD(ctx, canvas.width)
    drawShip(ctx, ship)
  }))

  // повертаємо cleanup-функцію для React
  return () => subscriptions.unsubscribe()
}
