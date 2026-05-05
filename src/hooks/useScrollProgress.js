import { useEffect, useRef } from 'react'

/**
 * Returns a ref with scroll progress 0–1 and raw scrollY.
 */
export function useScrollProgress() {
  const scroll = useRef({ progress: 0, y: 0 })

  useEffect(() => {
    const onScroll = () => {
      const max = document.body.scrollHeight - window.innerHeight
      scroll.current.y = window.scrollY
      scroll.current.progress = max > 0 ? window.scrollY / max : 0
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return scroll
}
