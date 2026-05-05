import { useState, useEffect, useRef } from 'react'

export function useInView(options = { threshold: 0 }) {
  const [inView, setInView] = useState(true) // Default to true so it renders initially
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting)
    }, options)

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current)
      }
    }
  }, [options.threshold, options.rootMargin])

  return { ref, inView }
}
