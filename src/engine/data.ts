export type Vector = { x: number; y: number }

export type Asteroid = {
  position: { x: number; y: number }
  velocity: { x: number; y: number }
  radius: number
  angle?: number
  vertices?: number
  offsets?: number[]
}

export type Bullet = {
  position: Vector
  velocity: Vector
  radius: number
  life: number
}

export const asteroids: Asteroid[] = []
export const bullets: Bullet[] = []
