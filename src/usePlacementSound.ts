import { useEffect, useRef } from 'react'

export default function usePlacementSound() {
  const audio = useRef<AudioContext | null>(null)

  useEffect(() => () => {
    const context = audio.current
    audio.current = null
    if (context && context.state !== 'closed') void context.close().catch(() => {})
  }, [])

  return async function playPlacementSound() {
    try {
      const context = audio.current ?? (audio.current = new AudioContext())
      if (context.state !== 'running') await context.resume()
      if (audio.current !== context) return

      const start = context.currentTime
      for (const [i, frequency] of [523.25, 783.99].entries()) {
        const at = start + i * 0.085
        const tone = context.createOscillator()
        const volume = context.createGain()
        tone.frequency.value = frequency
        volume.gain.setValueAtTime(0.0001, at)
        volume.gain.exponentialRampToValueAtTime(0.11, at + 0.012)
        volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.22)
        tone.connect(volume).connect(context.destination)
        tone.onended = () => { tone.disconnect(); volume.disconnect() }
        tone.start(at)
        tone.stop(at + 0.22)
      }
    } catch {
      // Leave the visual feedback in place if the browser cannot play audio.
    }
  }
}
