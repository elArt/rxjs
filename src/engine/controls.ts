import { Subject, fromEvent, merge } from 'rxjs'
import { map, filter, startWith } from 'rxjs/operators'

const keyDown$ = fromEvent<KeyboardEvent>(window, 'keydown')
const keyUp$   = fromEvent<KeyboardEvent>(window, 'keyup')

// ── Touch / programmatic subjects ────────────────────────────────────────────
const touchMove$     = new Subject<string>()
const touchEngineOn$ = new Subject<boolean>()
const touchFire$     = new Subject<void>()

// ── Merged observables ────────────────────────────────────────────────────────

export const movement$ = merge(
  merge(keyDown$, keyUp$).pipe(map((e) => e.code)),
  touchMove$
).pipe(
  filter((code) => ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(code))
)

const isArrowUp = (e: KeyboardEvent) => e.code === 'ArrowUp'

export const engineActive$ = merge(
  keyDown$.pipe(filter(isArrowUp), map(() => true)),
  keyUp$.pipe(filter(isArrowUp),   map(() => false)),
  touchEngineOn$
).pipe(startWith(false))

export const fire$ = merge(
  keyDown$.pipe(filter((e) => e.code === 'Space')),
  touchFire$
)

// ── Public API для touch-кнопок ───────────────────────────────────────────────

/** Емітує код руху (ArrowLeft / ArrowRight / ArrowUp) з кнопки на екрані */
export const emitMove = (code: string) => touchMove$.next(code)

/** Вмикає / вимикає вогонь двигуна (для анімації полум'я) */
export const setEngineActive = (on: boolean) => touchEngineOn$.next(on)

/** Пострілити */
export const emitFire = () => touchFire$.next()
