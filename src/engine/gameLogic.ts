import { BehaviorSubject, interval, Subscription, takeUntil, timer } from 'rxjs'
import { Asteroid, asteroids, Bullet, bullets, Vector } from './data'

export const createAsteroid = (x: number, y: number, radius = 40, vertices = 10): Asteroid => {
  const angle = Math.random() * Math.PI * 2
  const speed = Math.random()
  const offsets = Array.from({ length: vertices }, () => radius * (0.6 + Math.random() * 0.4))
  return {
    position: { x, y },
    velocity: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
    radius, vertices, angle, offsets,
  }
}

export const spawnInitialAsteroids = (count = 5, width: number, height: number) => {
  for (let i = 0; i < count; i++) {
    const side = Math.floor(Math.random() * 4)
    let x = 0, y = 0
    switch (side) {
      case 0: x = -50; y = Math.random() * height; break
      case 1: x = width + 50; y = Math.random() * height; break
      case 2: x = Math.random() * width; y = -50; break
      case 3: x = Math.random() * width; y = height + 50; break
    }
    asteroids.push(createAsteroid(x, y, 40 + Math.random() * 20))
  }
}

const wrapPosition = (pos: number, max: number, margin: number): number => {
  if (pos < -margin) return pos + max + margin
  if (pos > max + margin) return pos - max - margin
  return pos
}

export const updateAsteroids = (width: number, height: number) => {
  const margin = 100
  asteroids.forEach((a) => {
    a.position.x += a.velocity.x
    a.position.y += a.velocity.y
    a.position.x = wrapPosition(a.position.x, width, margin)
    a.position.y = wrapPosition(a.position.y, height, margin)
  })
}

const isCollision = (a: Vector, b: Vector, r1: number, r2: number): boolean => {
  const dx = a.x - b.x, dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy) < r1 + r2
}

const createBullet = (x: number, y: number, angle: number): Bullet => ({
  position: { x, y },
  velocity: { x: Math.cos(angle) * 5, y: Math.sin(angle) * 5 },
  radius: 2, life: 120,
})

export const shootBullet = (x: number, y: number, angle: number) => {
  bullets.push(createBullet(x, y, angle))
}

export const updateBullets = (width: number, height: number) => {
  bullets.forEach((b) => { b.position.x += b.velocity.x; b.position.y += b.velocity.y; b.life -= 1 })
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i]
    if (b.position.x < 0 || b.position.x > width || b.position.y < 0 || b.position.y > height || b.life <= 0)
      bullets.splice(i, 1)
  }
}

export const score$ = new BehaviorSubject(0)

const splitAsteroid = (asteroid: Asteroid) => {
  const newRadius = asteroid.radius / 2
  for (let k = 0; k < 2; k++)
    asteroids.push(createAsteroid(asteroid.position.x, asteroid.position.y, newRadius, asteroid.vertices))
}

export const checkCollisions = () => {
  for (let i = asteroids.length - 1; i >= 0; i--) {
    const asteroid = asteroids[i]
    for (let j = bullets.length - 1; j >= 0; j--) {
      const bullet = bullets[j]
      if (isCollision(asteroid.position, bullet.position, asteroid.radius, bullet.radius)) {
        bullets.splice(j, 1)
        score$.next(score$.value + 10)
        if (asteroid.radius > 20) splitAsteroid(asteroid)
        asteroids.splice(i, 1)
        break
      }
    }
  }
}

export const invulnerability$ = new BehaviorSubject(false)

export const triggerInvulnerability = () => {
  invulnerability$.next(true)
  timer(2000).subscribe(() => invulnerability$.next(false))
}

export let blinkVisible = true
let blinkSub: Subscription | null = null
invulnerability$.subscribe((active) => {
  if (active) {
    blinkSub = interval(100).pipe(takeUntil(timer(2000))).subscribe(() => { blinkVisible = !blinkVisible })
  } else {
    blinkVisible = true
    blinkSub?.unsubscribe()
    blinkSub = null
  }
})

export let isInvulnerable = false
invulnerability$.subscribe((value: boolean) => { isInvulnerable = value })

export const isGameOver$ = new BehaviorSubject(false)
export const lives$ = new BehaviorSubject(3)

export const resetGame = () => {
  asteroids.length = 0
  bullets.length = 0
  lives$.next(3)
  score$.next(0)
  isGameOver$.next(false)
  spawnInitialAsteroids(5, window.innerWidth, window.innerHeight)
}

lives$.subscribe((lives) => { if (lives <= 0) isGameOver$.next(true) })
