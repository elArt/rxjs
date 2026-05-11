import { useState, useEffect } from 'react'

/**
 * Повертає true якщо пристрій підтримує тач.
 * Перевіряє maxTouchPoints (сучасні браузери) та ontouchstart (старі).
 * Також слухає перший pointermove — якщо він з pointerType 'touch',
 * вмикає touch-режим навіть на hybrid-девайсах (напр. Surface).
 */
export function useTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(() => {
    return navigator.maxTouchPoints > 0 || 'ontouchstart' in window
  })

  useEffect(() => {
    if (isTouch) return // вже визначено

    // Hybrid-девайси: чекаємо перший тач-контакт
    const handler = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setIsTouch(true)
        window.removeEventListener('pointermove', handler)
      }
    }

    window.addEventListener('pointermove', handler)
    return () => window.removeEventListener('pointermove', handler)
  }, [isTouch])

  return isTouch
}
