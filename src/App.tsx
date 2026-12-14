import ShapeGames from './ShapeGames'

export default function App() {
  return <div className="min-h-screen" lang="es">
    <title>Juegos del Reino</title>
    <header className="site-header">
      <div className="shell flex min-h-[74px] items-center gap-3">
        <div className="brand-mark">
          <svg aria-hidden="true" viewBox="0 0 36 36" width="28" height="28">
            <path d="m18 4 7 12H11Z" fill="#ffd775" stroke="#ffd775" strokeLinejoin="round" strokeWidth="2" />
            <rect x="5" y="21" width="10" height="10" rx="2" fill="#82caff" />
            <circle cx="26" cy="26" r="5.5" fill="#ff928d" />
          </svg>
        </div>
        <span className="brand-name">Juegos <span>del Reino</span></span>
      </div>
    </header>
    <ShapeGames />
  </div>
}
