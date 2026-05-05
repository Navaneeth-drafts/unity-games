import { useEffect, useRef } from 'react'

/**
 * Returns a ref that always holds the latest normalized mouse position.
 * x, y in range [-1, 1]
 */
export function useMouse() {
  const mouse = useRef({ x: 0, y: 0, rawX: 0, rawY: 0 })

  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1
      mouse.current.rawX = e.clientX
      mouse.current.rawY = e.clientY
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return mouse
}
