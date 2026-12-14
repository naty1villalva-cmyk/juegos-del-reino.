import { useEffect, useRef, useState } from 'react'

const melody = [
  [72, 76, 79, 76, 74, 76, 79, 0],
  [81, 79, 76, 74, 72, 0, 76, 0],
  [74, 77, 81, 77, 76, 77, 81, 0],
  [79, 77, 74, 71, 74, 0, 79, 0],
  [76, 79, 84, 79, 77, 76, 72, 0],
  [74, 76, 81, 79, 76, 0, 72, 0],
  [74, 77, 81, 0, 79, 77, 74, 0],
  [76, 74, 72, 0, 67, 0, 72, 0],
]
const accompaniment = [[48, 55], [45, 52], [53, 60], [43, 50], [48, 55], [45, 52], [53, 55], [48, 55]]

function createMusic() {
  const rate = 22050
  const step = 0.29
  const samples = new Float32Array(Math.round(rate * step * 8 * melody.length))
  function pluck(note: number, at: number, duration: number, level: number, brightness: number) {
    const start = Math.round(at * rate)
    const phaseStep = 2 * Math.PI * 440 * 2 ** ((note - 69) / 12) / rate
    for (let i = 0; i < duration * rate && start + i < samples.length; i++) {
      const t = i / rate
      const envelope = Math.min(1, t / 0.009, (duration - t) / 0.045) * Math.exp(-5 * t)
      const phase = i * phaseStep
      samples[start + i] += level * envelope * (Math.sin(phase) + brightness * Math.sin(phase * 2))
    }
  }
  melody.forEach((bar, i) => {
    bar.forEach((note, j) => { if (note) pluck(note, (i * 8 + j) * step, 0.46, 0.105, 0.22) })
    accompaniment[i].forEach((note, j) => pluck(note, (i * 8 + j * 4) * step, 0.9, 0.075, 0.12))
  })
  const wav = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const text = (offset: number, value: string) => [...value].forEach((letter, i) => wav.setUint8(offset + i, letter.charCodeAt(0)))
  text(0, 'RIFF'); wav.setUint32(4, wav.byteLength - 8, true); text(8, 'WAVEfmt ')
  wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 1, true)
  wav.setUint32(24, rate, true); wav.setUint32(28, rate * 2, true); wav.setUint16(32, 2, true); wav.setUint16(34, 16, true)
  text(36, 'data'); wav.setUint32(40, samples.length * 2, true)
  samples.forEach((sample, i) => wav.setInt16(44 + i * 2, sample * 32767, true))
  return URL.createObjectURL(new Blob([wav.buffer], { type: 'audio/wav' }))
}

export default function MusicButton({ active = true }: { active?: boolean }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const source = useRef<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!active) audioRef.current?.pause()
  }, [active])

  useEffect(() => {
    const audio = audioRef.current
    return () => {
      audio?.pause()
      if (source.current) URL.revokeObjectURL(source.current)
      source.current = null
    }
  }, [])

  async function toggle() {
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) { audio.pause(); return }
    setFailed(false)
    try {
      if (!source.current) { source.current = createMusic(); audio.src = source.current }
      await audio.play()
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true)
    }
  }

  return <div className="relative shrink-0">
    <audio ref={audioRef} loop onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setFailed(true) }} />
    <button type="button" aria-label="Música de fondo" aria-pressed={playing} title={playing ? 'Silenciar música' : 'Activar música'} onClick={toggle} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl bg-[#f5efff] px-2.5 text-sm font-extrabold text-[#6337b4] hover:bg-[#eae0fc] aria-pressed:bg-[#7041c6] aria-pressed:text-white sm:px-3">
      <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        {playing ? <path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" /> : <path d="m16 9 5 6m0-6-5 6" />}
      </svg>
      <span className="hidden sm:inline">Música</span>
    </button>
    {failed && <p role="status" className="absolute top-full right-0 z-10 mt-2 w-44 rounded-xl bg-white p-2 text-sm font-bold text-[#9b3540] shadow-md">No se pudo reproducir la música.</p>}
  </div>
}
