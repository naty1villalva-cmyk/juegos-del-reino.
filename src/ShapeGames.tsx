import { useEffect, useRef, useState } from 'react'
import usePlacementSound from './usePlacementSound'

const shapes = {
  circle: { name: 'Círculo', cue: 'círculo rojo', fill: '#f06062', edge: '#ae3543', pastel: '#ffe9e7' },
  square: { name: 'Cuadrado', cue: 'cuadrado azul', fill: '#5bb8f6', edge: '#256eb0', pastel: '#e3f4ff' },
  triangle: { name: 'Triángulo', cue: 'triángulo amarillo', fill: '#ffcb4c', edge: '#9b6a18', pastel: '#fff3d4' },
} as const
type ShapeId = keyof typeof shapes
const shapeIds: ShapeId[] = ['circle', 'square', 'triangle']
const games = [
  { title: 'Encuentra la figura', label: 'Encuentra', instruction: 'Escucha la pista y toca el objeto que tenga esa forma y ese color.' },
  { title: 'El puente de las ranas', label: 'Salta', instruction: 'Mira la figura que aparece sobre el puente. Toca la misma forma y color para que la rana salte a la siguiente tabla.' },
  { title: 'Arma el castillo', label: 'Construye', instruction: 'Toca una figura y después su hueco en el castillo. Coloca los techos, las ventanas y el reloj.' },
  { title: 'Formas a mi alrededor', label: 'Escucha', instruction: 'Toca la pizza, la pelota o la ventana para escuchar a qué figura se parece cada objeto.' },
]

function Figure({ id, empty = false }: { id: ShapeId; empty?: boolean }) {
  const style = { fill: empty ? '#fffaf6' : shapes[id].fill, stroke: empty ? '#8a6dad' : shapes[id].edge, strokeWidth: 3, strokeDasharray: empty ? '5 5' : undefined }
  return <svg viewBox="0 0 80 80" aria-hidden="true" className="h-full w-full">
    {id === 'circle' ? <circle cx="40" cy="40" r="27" {...style} /> : id === 'square' ? <rect x="13" y="13" width="54" height="54" rx="5" {...style} /> : <path d="M40 12 70 66H10Z" strokeLinejoin="round" {...style} />}
  </svg>
}

const objects = [
  { id: 'ball', shape: 'circle', label: 'Pelota', cue: 'Esta pelota es un círculo.' },
  { id: 'window', shape: 'square', label: 'Ventana', cue: 'Esta ventana es un cuadrado.' },
  { id: 'pizza', shape: 'triangle', label: 'Pizza', cue: 'Esta porción de pizza es un triángulo.' },
] as const
type ObjectId = (typeof objects)[number]['id'] | 'button' | 'gift' | 'flag'

function ObjectArt({ id }: { id: ObjectId }) {
  const drawings = {
    ball: <><circle cx="50" cy="48" r="34" fill="#f06062" stroke="#ae3543" strokeWidth="3" /><path d="M24 26q39 13 36 54M56 15q-4 42 24 49M17 52q34 11 63-21" fill="none" stroke="#a93349" strokeWidth="3" /><path d="m32 26 5-3" stroke="#ffd2cc" strokeWidth="5" strokeLinecap="round" /></>,
    window: <><rect x="17" y="17" width="66" height="66" rx="5" fill="#76c8ff" stroke="#256eb0" strokeWidth="5" /><path d="M50 19v62M19 50h62" stroke="#256eb0" strokeWidth="4" /><path d="m25 40 14-14m-6 19 11-11m13 37 12-12" stroke="#d6f3ff" strokeWidth="3" strokeLinecap="round" /></>,
    pizza: <><path d="M50 16 15 80h70Z" fill="#ffcf55" stroke="#a8662b" strokeLinejoin="round" strokeWidth="4" /><path d="M16 79q34 8 68 0" fill="none" stroke="#d58a3f" strokeWidth="9" strokeLinecap="round" /><g fill="#e96958"><circle cx="48" cy="43" r="5" /><circle cx="39" cy="65" r="6" /><circle cx="61" cy="63" r="5" /></g></>,
    button: <><circle cx="50" cy="49" r="33" fill="#80c879" stroke="#387650" strokeWidth="4" /><circle cx="50" cy="49" r="25" fill="none" stroke="#46945d" strokeWidth="2" /><g fill="#387650"><circle cx="43" cy="42" r="3" /><circle cx="57" cy="42" r="3" /><circle cx="43" cy="56" r="3" /><circle cx="57" cy="56" r="3" /></g></>,
    gift: <><rect x="18" y="18" width="64" height="64" rx="6" fill="#f4a1c5" stroke="#9d486d" strokeWidth="4" /><path d="M48 18h8v64h-8ZM18 46h64v8H18Z" fill="#c55c8b" /><path d="M52 48q-36-4-19-19 10-7 19 19 8-28 20-16 13 12-20 16Z" fill="none" stroke="#9d486d" strokeWidth="4" /></>,
    flag: <><path d="M20 83V19" stroke="#7752a9" strokeWidth="5" strokeLinecap="round" /><path d="M22 19v49l64-25Z" fill="#b79aef" stroke="#7752a9" strokeWidth="4" strokeLinejoin="round" /></>,
  }
  return <svg viewBox="0 0 100 100" aria-hidden="true" className="h-full w-full">{drawings[id]}</svg>
}

const findCards = [
  { id: 'button', label: 'Botón verde', bg: '#e9f7e5' },
  { id: 'pizza', label: 'Pizza triangular amarilla', bg: '#fff3d4' },
  { id: 'window', label: 'Ventana cuadrada azul', bg: '#e3f4ff' },
  { id: 'gift', label: 'Regalo cuadrado rosa', bg: '#ffeaf5' },
  { id: 'ball', label: 'Pelota redonda roja', bg: '#ffe9e7' },
  { id: 'flag', label: 'Banderín triangular morado', bg: '#f2eaff' },
] as const
const bridgeRounds: ShapeId[] = ['circle', 'square', 'triangle', 'square', 'circle', 'triangle']
const castleParts: { id: ShapeId; label: string; x: number; y: number; width: number }[] = [
  { id: 'triangle', label: 'Techo izquierdo', x: 26, y: 33.5, width: 20 },
  { id: 'triangle', label: 'Techo derecho', x: 74, y: 33.5, width: 20 },
  { id: 'square', label: 'Ventana izquierda', x: 26, y: 65, width: 12 },
  { id: 'square', label: 'Ventana derecha', x: 74, y: 65, width: 12 },
  { id: 'circle', label: 'Reloj', x: 50, y: 52, width: 13 },
]
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-extrabold'
const tile = 'grid min-h-16 place-items-center rounded-2xl border-2 border-white shadow-[0_2px_0_#e9dcf7] hover:border-[#a284d5] aria-pressed:border-[#7041c6] aria-pressed:ring-2 aria-pressed:ring-[#b79de9]'

function Speaker() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" /></svg>
}

function Crown({ className }: { className: string }) {
  return <svg aria-hidden="true" viewBox="0 0 64 64" className={className} fill="none">
    <path d="M7 20 21 30 32 12 43 30 57 20 51 46H13Z" fill="#ffd15b" stroke="#9d5a1d" strokeWidth="3" strokeLinejoin="round" />
    <rect x="12" y="44" width="40" height="10" rx="4" fill="#ffbd45" stroke="#9d5a1d" strokeWidth="3" />
    <path d="m32 27 3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1Z" fill="#fff6d3" />
    <circle cx="7" cy="19" r="4" fill="#ffe998" stroke="#9d5a1d" strokeWidth="2" />
    <circle cx="32" cy="11" r="4" fill="#ffe998" stroke="#9d5a1d" strokeWidth="2" />
    <circle cx="57" cy="19" r="4" fill="#ffe998" stroke="#9d5a1d" strokeWidth="2" />
  </svg>
}

function Pond({ step }: { step: number }) {
  return <div className="relative mx-auto w-full max-w-[730px] overflow-hidden rounded-2xl border border-[#bce6ec] bg-[#d9f5f8]">
    <svg aria-hidden="true" viewBox="0 0 600 210" className="block w-full">
      <rect width="600" height="210" fill="#b9e9f3" />
      <path d="M0 0h108q-6 58-35 82 32 55 19 128H0ZM600 0H496q20 44 40 83-34 75-24 127h88Z" fill="#b1df91" />
      <path d="M98 56q22-8 40 1m20 112q22-8 40 0m169 15q24-8 45 0m-49-126q31-9 58 2m33 91q22-8 38-1" fill="none" stroke="#e5f9fc" strokeWidth="4" strokeLinecap="round" />
      <path d="M112 172a22 11 0 1 0 22 0l-11 7Zm331-131a22 11 0 1 0 22 0l-11 7Z" fill="#76be89" />
      <path d="M58 101h484v53H58Z" fill="#96715d" opacity=".45" />
      {Array.from({ length: bridgeRounds.length + 1 }, (_, i) => <rect key={i} x={42 + i * 77} y="95" width="54" height="52" rx="9" fill={i <= step ? '#ffd182' : '#e5a674'} stroke="#aa734d" strokeWidth="3" />)}
    </svg>
    <div className="pointer-events-none absolute top-[28%] w-[12%] -translate-x-1/2 motion-safe:transition-[left] motion-safe:duration-300" style={{ left: `${(69 + step * 77) / 6}%` }}>
      <svg key={step} viewBox="0 0 80 70" aria-hidden="true" className={step ? 'w-full motion-safe:animate-[frog-hop_340ms_ease-out]' : 'w-full'}>
        <g fill="#81d878" stroke="#326e49" strokeWidth="3"><ellipse cx="40" cy="49" rx="24" ry="16" /><ellipse cx="19" cy="59" rx="13" ry="6" /><ellipse cx="61" cy="59" rx="13" ry="6" /><path d="M14 34q1-16 12-14 5-8 14-4 9-4 14 4 11-2 12 14 0 19-26 19T14 34Z" /><circle cx="27" cy="25" r="10" fill="#fff9e7" /><circle cx="53" cy="25" r="10" fill="#fff9e7" /></g>
        <circle cx="29" cy="25" r="3.5" fill="#224736" /><circle cx="51" cy="25" r="3.5" fill="#224736" /><path d="M32 39q8 8 16 0" fill="none" stroke="#326e49" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  </div>
}

const feminineVoice = /\b(female|femenina|mujer|sabina|helena|laura|elvira|lucia|paulina|mónica|monica|maria|maría|ximena|soledad|angelica|angélica|valentina|paloma|catalina|esperanza|ines|inés)\b/iu
const balloons = ['#ff8b9f', '#f8bf54', '#a78bf0', '#70c7f4', '#81d3a4', '#ff9b78']

function CelebrationArt() {
  return <div aria-hidden="true" className="pointer-events-none relative mx-auto flex h-37 max-w-xl items-center justify-center sm:h-44">
    {balloons.map((color, i) => <svg key={color} viewBox="0 0 60 112" className="absolute w-[10%] min-w-7 max-w-15 motion-safe:animate-[balloon-float_2.4s_ease-in-out_3]" style={{ left: `${[5, 16, 26, 64, 74, 85][i]}%`, top: `${[23, 2, 34, 5, 29, 12][i]}%`, animationDelay: `${i * 120}ms` }}>
      <path d="M30 64c-15 12 10 19 0 44" fill="none" stroke="#775695" strokeWidth="2" strokeLinecap="round" />
      <path d="m30 56 6 10H24Z" fill={color} stroke="#69457b" strokeWidth="2" />
      <path d="M30 4C14 4 6 15 6 30c0 19 15 31 24 31s24-12 24-31C54 15 46 4 30 4Z" fill={color} stroke="#69457b" strokeWidth="2" />
      <path d="M18 17q-4 5-4 11" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </svg>)}
    {Array.from({ length: 16 }, (_, i) => <span key={i} className="absolute h-2.5 w-1.5 rounded-sm motion-safe:animate-[party-confetti_1.1s_ease-out_2]" style={{ left: `${4 + ((i * 19) % 93)}%`, top: `${9 + ((i * 23) % 73)}%`, backgroundColor: balloons[i % balloons.length], rotate: `${(i * 39) % 160}deg`, animationDelay: `${(i % 6) * 90}ms` }} />)}
    <div className="relative grid size-23 place-items-center rounded-full border-2 border-[#edbd62] bg-[#fff4ca] shadow-[0_0_0_8px_#fff9e8] sm:size-27"><Crown className="size-17 sm:size-20" /></div>
  </div>
}

export default function ShapeGames() {
  const [game, setGame] = useState(0)
  const [search, setSearch] = useState(0)
  const [crossed, setCrossed] = useState(0)
  const [installed, setInstalled] = useState<number[]>([])
  const [piece, setPiece] = useState<ShapeId | null>(null)
  const [heard, setHeard] = useState<ObjectId[]>([])
  const [object, setObject] = useState<(typeof objects)[number] | null>(null)
  const [notice, setNotice] = useState('')
  const [mistakes, setMistakes] = useState(() => games.map(() => 0))
  const [voiceError, setVoiceError] = useState(false)
  const speech = useRef<SpeechSynthesisUtterance | null>(null)
  const celebrationHeading = useRef<HTMLHeadingElement>(null)
  const chime = usePlacementSound()
  const current = games[game]
  const target = game === 0 ? shapeIds[search] : bridgeRounds[crossed]
  const totals = [shapeIds.length, bridgeRounds.length, castleParts.length, objects.length]
  const counts = [search, crossed, installed.length, heard.length]
  const done = counts[game] === totals[game]
  const allDone = counts.every((count, i) => count === totals[i])
  const points = mistakes.map(errors => Math.max(0, 10 - errors))
  const totalPoints = points.reduce((sum, point) => sum + point, 0)
  const motivation = '¡Bravo, lo lograste! Cada intento te ayudó a aprender. ¡Un gran aplauso por seguir intentándolo!'

  useEffect(() => {
    if (!allDone) return
    const heading = celebrationHeading.current
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' })
  }, [allDone])

  function stopVoice() {
    const pending = speech.current
    speech.current = null
    if (pending) window.speechSynthesis?.cancel()
  }
  useEffect(() => stopVoice, [])

  function say(text: string) {
    stopVoice()
    const synth = window.speechSynthesis
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') { setVoiceError(true); return }
    setVoiceError(false)
    const utterance = new SpeechSynthesisUtterance(text)
    const spanishVoices = synth.getVoices().filter(v => /^es(?:[-_]|$)/i.test(v.lang))
    const preferred = spanishVoices.find(v => feminineVoice.test(`${v.name} ${v.voiceURI}`))
      ?? spanishVoices.find(v => /^Google español$/i.test(v.name))
    const voice = preferred ?? spanishVoices[0]
    utterance.lang = voice?.lang ?? 'es-ES'
    utterance.voice = voice ?? null
    utterance.rate = 0.83
    utterance.pitch = preferred ? 1.04 : 1.16
    utterance.onend = () => { if (speech.current === utterance) speech.current = null }
    utterance.onerror = () => {
      if (speech.current !== utterance) return
      speech.current = null
      setVoiceError(true)
    }
    speech.current = utterance
    try { synth.speak(utterance) } catch { speech.current = null; setVoiceError(true) }
  }
  function guidance(i: number) {
    const next = i === 0 ? shapeIds[search] : i === 1 ? bridgeRounds[crossed] : undefined
    return `${games[i].instruction}${next ? ` Ahora, toca el ${shapes[next].cue}.` : ''}`
  }
  function changeGame(i: number) {
    setGame(i); setNotice(''); setVoiceError(false)
    say(guidance(i))
  }
  function retry(message: string, losesPoint = true) {
    const deducted = losesPoint && points[game] > 0
    if (deducted) setMistakes(errors => errors.map((value, i) => i === game ? Math.min(10, value + 1) : value))
    setNotice(deducted ? `−1 punto. ${message}` : message)
    say(message)
  }
  function solve(id: ShapeId | undefined) {
    if (done || !target) return
    if (id !== target) { retry(`Intenta otra vez. Toca el ${shapes[target].cue}.`); return }
    void chime()
    const next = game === 0 ? shapeIds[search + 1] : bridgeRounds[crossed + 1]
    if (game === 0) setSearch(search + 1)
    else setCrossed(crossed + 1)
    const message = next ? `¡Muy bien! Ahora toca el ${shapes[next].cue}.` : game === 0 ? '¡Encontraste todas las figuras!' : '¡La rana cruzó el puente!'
    setNotice(message)
    say(message)
  }
  function build(i: number) {
    if (installed.includes(i)) return
    if (!piece) { retry('Primero elige una figura de la bandeja.', false); return }
    if (castleParts[i].id !== piece) { retry('Busca un hueco con la misma forma.'); return }
    void chime()
    setInstalled([...installed, i]); setPiece(null)
    const message = installed.length + 1 === castleParts.length ? '¡Castillo completo!' : '¡La figura encajó!'
    setNotice(message)
    if (installed.length + 1 === castleParts.length) say(message)
    else stopVoice()
  }
  function reset() {
    setNotice('')
    setMistakes(errors => errors.map((value, i) => i === game ? 0 : value))
    if (game === 0) setSearch(0)
    if (game === 1) setCrossed(0)
    if (game === 2) { setInstalled([]); setPiece(null) }
    if (game === 3) { setHeard([]); setObject(null) }
    say(`${current.instruction}${game < 2 ? ' Primero, toca el círculo rojo.' : ''}`)
  }
  function listen(item: (typeof objects)[number]) {
    if (!heard.includes(item.id)) setHeard([...heard, item.id])
    setObject(item); setNotice(item.cue); say(item.cue)
  }

  return <main className="shell pb-8">
    <section className="intro text-center">
      <div className="eyebrow">CUATRO JUEGOS DE FIGURAS</div>
      <h1>Explora las <span>figuras</span></h1>
      <p>Busca, salta, construye y escucha.</p>
    </section>
    <nav className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3" aria-label="Cuatro juegos de figuras">
      {games.map((item, i) => <button key={item.title} type="button" aria-label={`${item.title}${counts[i] === totals[i] ? ', corona ganada' : ''}`} aria-current={game === i ? 'step' : undefined} onClick={() => changeGame(i)} className="scene-tab min-h-14 px-2 text-base">
        <span className={`grid size-7 shrink-0 place-items-center rounded-lg text-sm text-[#582caa] ${counts[i] === totals[i] ? 'bg-[#fff0c6]' : 'bg-[#eaddff]'}`}>{counts[i] === totals[i] ? <Crown className="size-6" /> : i + 1}</span>{item.label}
      </button>)}
    </nav>
    <section className="board-card p-3 sm:p-5" aria-labelledby="activity-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="activity-title">{current.title}</h2>
          <p className="mt-1 text-sm font-bold text-[#594c70]">{current.instruction}</p>
          <p className="mt-1 text-sm text-[#594c70]">{game === 3 ? 'Este juego es de exploración: no hay respuestas incorrectas.' : 'Empiezas con 10 puntos. Cada error resta 1 punto.'}</p>
        </div>
        <button type="button" onClick={() => say(guidance(game))} className={`${button} bg-[#7041c6] text-white hover:bg-[#5e34aa]`}><Speaker /> Escuchar instrucciones</button>
      </div>
      <div className="mb-3 flex min-h-12 flex-wrap items-center gap-2 rounded-xl bg-[#fff4d5] px-3 py-2 text-sm font-bold text-[#6e4216]">
        <strong className="text-base tabular-nums" aria-live="polite">{points[game]} / 10 puntos</strong>
        <span role="status" className="flex flex-wrap items-center gap-2">{notice.startsWith('−1 punto. ') && !done ? <><strong className="rounded-full bg-[#ffe5e3] px-3 py-1 text-[#922c35]">−1 punto</strong>{notice.slice('−1 punto. '.length)}</> : done ? `${notice || '¡Juego completo!'} ¡Ganaste una corona!` : notice}</span>
      </div>
      {voiceError && <p role="status" className="mb-3 rounded-xl bg-[#fff2e5] p-2 text-sm font-bold text-[#7e431d]">No se pudo reproducir la voz. Puedes seguir las pistas en pantalla.</p>}
      {game < 2 && <div className="mb-3 flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#f1eaff] px-3 font-extrabold text-[#512a94]">
        {target ? <><span className="size-11"><Figure id={target} /></span>Toca el {shapes[target].cue}</> : <span>{game === 0 ? '¡Encontraste todas las figuras!' : '¡La rana cruzó el puente!'}</span>}
      </div>}
      {game === 0 && <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#f9f5ff] p-2 sm:gap-3 sm:p-3">
        {findCards.map(card => <button key={card.id} type="button" aria-label={card.label} disabled={done} onClick={() => solve(objects.find(item => item.id === card.id)?.shape)} className={tile} style={{ background: card.bg }}><span className="aspect-square w-[min(100%,110px)]"><ObjectArt id={card.id} /></span></button>)}
      </div>}
      {game === 1 && <><Pond step={crossed} /><div className="mx-auto mt-3 grid max-w-md grid-cols-3 gap-2 sm:gap-3">
        {shapeIds.map(id => <button key={id} type="button" disabled={done} aria-label={shapes[id].cue} onClick={() => solve(id)} className={tile} style={{ background: shapes[id].pastel }}><span className="size-15"><Figure id={id} /></span></button>)}
      </div></>}
      {game === 2 && <>
        <div className="relative mx-auto aspect-[2/1] w-full max-w-[630px] overflow-hidden rounded-2xl bg-[#def2ff] max-sm:aspect-[1.75]">
          <svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full">
            <circle cx="514" cy="56" r="25" fill="#ffe294" /><path d="M35 70q8-19 24-12 12-26 35-8 14-2 20 12 14 2 10 13H35Z" fill="white" />
            <path d="M0 244q150-44 300 0t300-8v64H0Z" fill="#cbeab4" />
            <path d="M188 247V125h27v16h19v-16h27v16h24v-16h30v16h24v-16h27v16h19v-16h27v122Z" fill="#e1c9fb" stroke="#a588cb" strokeWidth="3" />
            <path d="M109 247V132h94v115Zm288 0V132h94v115Z" fill="#eedafb" stroke="#a588cb" strokeWidth="3" />
            <path d="M274 246v-29a26 26 0 0 1 52 0v29Z" fill="#9071b0" /><path d="M300 196v49" stroke="#b99ad6" strokeWidth="3" />
            <path d="M246 299q33-34 31-52h47q3 18 33 52" fill="#f4e5b7" />
          </svg>
          {castleParts.map((part, i) => {
            const filled = installed.includes(i)
            return <button key={part.label} type="button" disabled={filled} aria-label={`${part.label}: ${shapes[part.id].name}${filled ? ', colocado' : ''}`} onClick={() => build(i)} className="absolute aspect-square min-h-11 min-w-11 -translate-1/2 rounded-xl hover:bg-white/45 disabled:hover:bg-transparent" style={{ left: `${part.x}%`, top: `${part.y}%`, width: `${part.width}%` }}><Figure id={part.id} empty={!filled} /></button>
          })}
        </div>
        <div className="mx-auto mt-3 grid max-w-md grid-cols-3 gap-2 sm:gap-3" aria-label="Figuras del castillo">
          {shapeIds.map(id => <button key={id} type="button" aria-label={shapes[id].cue} aria-pressed={piece === id} disabled={castleParts.every((part, i) => part.id !== id || installed.includes(i))} onClick={() => { setPiece(id); setNotice(`Elegiste el ${shapes[id].cue}.`) }} className={`${tile} disabled:opacity-55`} style={{ background: shapes[id].pastel }}><span className="size-15"><Figure id={id} /></span></button>)}
        </div>
      </>}
      {game === 3 && <>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[objects[2], objects[0], objects[1]].map(item => <button key={item.id} type="button" aria-pressed={object?.id === item.id} onClick={() => listen(item)} className={`${tile} gap-1 py-2 text-sm font-extrabold text-[#493360]`} style={{ background: shapes[item.shape].pastel }}><span className="aspect-square w-[min(100%,112px)]"><ObjectArt id={item.id} /></span><span>{item.label}</span><Speaker /></button>)}
        </div>
        {object && <div className="mt-3 flex items-center justify-center gap-3 rounded-xl bg-[#f1eaff] p-2 font-extrabold text-[#512a94]"><span className="size-12"><Figure id={object.shape} /></span>{object.cue}</div>}
      </>}
      {done && <div className="mt-4 flex items-center justify-center gap-3 rounded-2xl border border-[#efcc76] bg-[#fff4d5] p-3 text-[#6e4216] sm:gap-4">
        <Crown className="size-16 shrink-0 sm:size-20" />
        <div>
          <h3 className="font-['Fredoka',sans-serif] text-xl font-semibold sm:text-2xl">¡Ganaste una corona!</h3>
          <p className="text-sm font-bold">{allDone ? '¡Ya tienes las cuatro coronas!' : 'Completaste este juego. ¡Muy bien!'}</p>
          <p className="mt-1 text-sm font-extrabold">Puntaje del juego: {points[game]} de 10</p>
        </div>
      </div>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#eee5f9] pt-3">
        <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#594c70]">
          <span className="rounded-full bg-[#f1eaff] px-3 py-1 text-[#512a94]" aria-label={`${counts[game]} de ${totals[game]} completados`}>{counts[game]} / {totals[game]}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(counts[game] > 0 || mistakes[game] > 0) && <button type="button" onClick={reset} className={`${button} bg-[#f5efff] text-[#6337b4] hover:bg-[#eae0fc]`}>Volver a jugar</button>}
          {done && !allDone && <button type="button" onClick={() => changeGame([1, 2, 3].map(offset => (game + offset) % games.length).find(i => counts[i] < totals[i]) ?? game)} className={`${button} bg-[#7041c6] text-white hover:bg-[#5e34aa]`}>Siguiente juego</button>}
        </div>
      </div>
    </section>
    {allDone && <section className="mt-4 overflow-hidden rounded-3xl border border-[#ddcaf9] bg-linear-to-b from-[#eee3ff] via-[#faf0ff] to-white p-4 text-[#443460] sm:p-6" aria-labelledby="final-score">
      <CelebrationArt />
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">4 JUEGOS · 4 CORONAS</p>
        <h2 id="final-score" ref={celebrationHeading} tabIndex={-1} className="mt-2 text-3xl sm:text-4xl">¡Fiesta de las figuras!</h2>
        <p className="mt-2 text-base font-extrabold">{motivation}</p>
        <p className="mt-3 inline-block rounded-full bg-[#fff2cb] px-4 py-2 text-lg font-black text-[#704313]">Puntaje final: {totalPoints} de 40</p>
        <div className="mt-3"><button type="button" onClick={() => say(`${motivation} Completaste los cuatro juegos y ganaste cuatro coronas. Obtuviste ${totalPoints} de 40 puntos.`)} className={`${button} bg-[#7041c6] text-white hover:bg-[#5e34aa]`}><Speaker /> Escuchar felicitación</button></div>
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {games.map((item, i) => <li key={item.title} className="flex items-center justify-between gap-2 rounded-xl bg-[#f5efff] p-2 text-sm font-bold">
          <span className="flex items-center gap-2"><Crown className="size-7 shrink-0" />{item.title}</span>
          <span className="shrink-0 text-[#512a94]">{points[i]} / 10</span>
        </li>)}
      </ul>
    </section>}
  </main>
}
