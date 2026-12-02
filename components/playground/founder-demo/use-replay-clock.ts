"use client"

import { useEffect, useRef } from "react"

export function useReplayClock(
  scene: string,
  seconds: number,
  playing: boolean,
  rate: number,
  onEnd: () => void,
) {
  const meter = useRef<HTMLDivElement>(null)
  const progress = useRef({ scene, time: 0 })

  useEffect(() => {
    if (progress.current.scene !== scene) progress.current = { scene, time: 0 }
    const duration = seconds * 1000
    const draw = () => meter.current?.style.setProperty("--elapsed", String(Math.min(progress.current.time / duration, 1)))
    draw()
    if (!playing) return

    let frame = 0
    let last = performance.now()
    function tick(now: number) {
      progress.current.time += (now - last) * rate
      last = now
      draw()
      if (progress.current.time >= duration) onEnd()
      else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [scene, seconds, playing, rate, onEnd])

  return meter
}
