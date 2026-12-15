import { useEffect, useState } from 'react'

export const siteState = { loaded: false }

export function usePrefersReducedMotion() {
  const [reduceMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  return reduceMotion
}

export function useTypewriter(words, reduceMotion) {
  const [text, setText] = useState(reduceMotion ? words[0] : '')

  useEffect(() => {
    if (reduceMotion) {
      setText(words[0])
      return undefined
    }

    let wordIndex = 0
    let count = 0
    let deleting = false
    let timer

    const tick = () => {
      const current = words[wordIndex]

      if (!deleting) {
        count += 1
        setText(current.slice(0, count))
        if (count === current.length) {
          deleting = true
          timer = setTimeout(tick, 2000)
          return
        }
        timer = setTimeout(tick, 90)
        return
      }

      count -= 1
      setText(current.slice(0, count))
      if (count === 0) {
        deleting = false
        wordIndex = (wordIndex + 1) % words.length
        timer = setTimeout(tick, 400)
        return
      }
      timer = setTimeout(tick, 45)
    }

    timer = setTimeout(tick, 900)
    return () => clearTimeout(timer)
  }, [words, reduceMotion])

  return text
}
