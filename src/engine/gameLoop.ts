import { interval, observeOn, animationFrameScheduler } from 'rxjs'

export const gameLoop$ = interval(0, animationFrameScheduler).pipe(
  observeOn(animationFrameScheduler)
)
