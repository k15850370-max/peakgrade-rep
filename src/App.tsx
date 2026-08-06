import { useEffect, useState } from 'react'
import { signOut } from 'firebase/auth'
import { auth } from './firebase'
import { useAuth } from './context/AuthContext'
import SplashScreen from './screens/SplashScreen'
import AuthScreen from './screens/AuthScreen'
import type { Screen } from './types'
import HomeScreen from './screens/HomeScreen'
import GPACalculatorScreen from './screens/GPACalculatorScreen'
import CGPACalculatorScreen from './screens/CGPACalculatorScreen'
import GradePredictorScreen from './screens/GradePredictorScreen'
import StudyTimerScreen from './screens/StudyTimerScreen'
import DailyMotivationScreen from './screens/DailyMotivationScreen'
import ProfileScreen from './screens/ProfileScreen'
import PersonalInfoScreen from './screens/PersonalInfoScreen'
import StatisticsScreen from './screens/StatisticsScreen'
import HistoryScreen from './screens/HistoryScreen'
import CustomerCareScreen from './screens/CustomerCareScreen'
import AdminPanel from './components/AdminPanel'
import AdBanner from './components/AdBanner'
import FullscreenAdModal from './components/FullscreenAdModal'
import AppIcon from './components/AppIcon'
import { initializeAds } from './admob'
import { getResolvedProfileName } from './profileName'

const SCREEN_TITLES: Record<Screen, string> = {
  home: 'PeakGrade',
  gpa: 'GPA Calculator',
  cgpa: 'CGPA Calculator',
  grade: 'Grade Predictor',
  timer: 'Study Timer',
  motivation: 'Daily Motivation',
  profile: 'Profile',
  personalInfo: 'Personal Info',
  statistics: 'Statistics',
  history: 'History',
  customerCare: 'Customer Care & Support',
}

const NAV_ROOT_SCREENS: Screen[] = ['home', 'gpa', 'grade', 'timer', 'profile']

const NAV_ITEMS: { id: Screen; label: string; icon: React.ReactNode }[] = [
  {
    id: 'home', label: 'Home', icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" /></svg>
    )
  },
  {
    id: 'gpa', label: 'Tools', icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm13 0a4 4 0 1 1 0 8 4 4 0 0 1 0-8z" /></svg>
    )
  },
  {
    id: 'grade', label: 'Progress', icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M3.5 18.5l6-6 4 4L22 6.92l-1.5-1.42-7 8.08-4-4L2 17z" /></svg>
    )
  },
  {
    id: 'timer', label: 'Focus', icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
        <circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 15" />
      </svg>
    )
  },
  {
    id: 'profile', label: 'Profile', icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
      </svg>
    )
  },
]

/* ── Sidebar (desktop) ────────────────────────────────────── */
function Sidebar({
  active, onNavigate, onAdmin, onSignOut, user, profileName,
}: { active: Screen; onNavigate: (s: Screen) => void; onAdmin: () => void; onSignOut: () => void; user: import('firebase/auth').User | null; profileName: string }) {
  const [hovered, setHovered] = useState<Screen | null>(null)
  const activeRoot = NAV_ROOT_SCREENS.includes(active) ? active : null

  return (
    <aside
      className="hidden lg:flex flex-col shrink-0 h-screen sticky top-0"
      style={{ width: 240, backgroundColor: '#0c1018', borderRight: '1px solid #1a2235' }}
    >
      {/* Logo */}
      <div className="px-6 pt-8 pb-6">
        <div className="flex items-center gap-2.5">
          <AppIcon size={24} variant="square" className="rounded-xl" />
          <div>
            <p className="text-white font-bold text-lg leading-none">PeakGrade</p>
            <p className="text-[#4a5568] text-[10px] mt-0.5">Smart GPA Tracker</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 flex flex-col gap-1">
        <p className="text-[#4a5568] text-[10px] uppercase tracking-widest font-semibold px-3 mb-2">Navigation</p>
        {NAV_ITEMS.map(item => {
          const isActive = activeRoot === item.id
          const isHov = hovered === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              onMouseEnter={() => setHovered(item.id)}
              onMouseLeave={() => setHovered(null)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
              style={{
                backgroundColor: isActive ? '#fbbf2415' : isHov ? '#1a2235' : 'transparent',
                color: isActive ? '#fbbf24' : isHov ? '#ffffff' : '#6b7a8d',
                border: isActive ? '1px solid #fbbf2430' : '1px solid transparent',
              }}
            >
              <span style={{ color: isActive ? '#fbbf24' : isHov ? '#ffffff' : '#6b7a8d' }}>{item.icon}</span>
              {item.label}
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#fbbf24]" />}
            </button>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-6 flex flex-col gap-2">
        {/* User info */}
        {user && (
          <div className="px-3 py-2.5 rounded-xl flex items-center gap-2 mb-1" style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm shrink-0"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>
              {user.photoURL ? <img src={user.photoURL} className="w-7 h-7 rounded-lg object-cover" alt="" /> : '👤'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-[10px] font-semibold truncate">{profileName}</p>
              <p className="text-[#fbbf24] text-[9px]">★ Beginner Scholar</p>
            </div>
          </div>
        )}
        <button onClick={onAdmin}
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all"
          style={{ backgroundColor: '#1a2235', color: '#6b7a8d', border: '1px solid #2a3a4a' }}>
          <span>🔐</span> Admin Panel
        </button>
        <button onClick={onSignOut}
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all hover:text-red-400"
          style={{ backgroundColor: '#1a2235', color: '#6b7a8d', border: '1px solid #2a3a4a' }}>
          <span>↪</span> Sign Out
        </button>
      </div>
    </aside>
  )
}

/* ── Bottom Nav (mobile / tablet) ────────────────────────── */
function BottomNav({ active, onNavigate }: { active: Screen; onNavigate: (s: Screen) => void }) {
  const [hovered, setHovered] = useState<Screen | null>(null)
  const activeRoot = NAV_ROOT_SCREENS.includes(active) ? active : null
  return (
    <nav
      className="lg:hidden flex items-center justify-around px-2 py-2 shrink-0"
      style={{ backgroundColor: '#0c1018', borderTop: '1px solid #1a2235' }}
    >
      {NAV_ITEMS.map(item => {
        const isActive = activeRoot === item.id
        const isHov = hovered === item.id
        const color = isActive || isHov ? '#ffffff' : '#4a5568'
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            onMouseEnter={() => setHovered(item.id)}
            onMouseLeave={() => setHovered(null)}
            className="flex flex-col items-center gap-0.5 px-3 py-1 transition-all"
            style={{ color }}
          >
            {item.icon}
            <span className="text-[9px] font-medium">{item.label}</span>
            {isActive && <div className="w-1 h-1 rounded-full bg-white" />}
          </button>
        )
      })}
    </nav>
  )
}

/* ── Top Header bar ──────────────────────────────────────── */
function TopBar({ screen, onBack, onAdmin, onSignOut, user }: { screen: Screen; onBack: () => void; onAdmin: () => void; onSignOut: () => void; user: import('firebase/auth').User | null }) {
  const isRoot = NAV_ROOT_SCREENS.includes(screen)
  return (
    <header
      className="flex items-center justify-between px-4 sm:px-6 py-3 shrink-0"
      style={{ backgroundColor: '#0c1018', borderBottom: '1px solid #1a2235' }}
    >
      <div className="flex items-center gap-3">
        {!isRoot && (
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-lg transition-opacity hover:opacity-70"
            style={{ backgroundColor: '#1a2235' }}
          >
            ‹
          </button>
        )}
        {/* Logo on mobile only when on root screen */}
        {isRoot && (
          <div className="flex items-center gap-2 lg:hidden">
            <AppIcon size={18} variant="square" />
            <span className="text-white font-bold text-base">PeakGrade</span>
          </div>
        )}
        <h1 className={`text-white font-semibold text-base ${isRoot ? 'hidden lg:block' : ''}`}>
          {SCREEN_TITLES[screen]}
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={onAdmin}
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-semibold"
          style={{ backgroundColor: '#1a2235', color: '#6b7a8d', border: '1px solid #2a3a4a' }}>
          🔐 Admin
        </button>
        {user && (
          <button onClick={onSignOut} title="Sign out"
            className="lg:hidden w-8 h-8 rounded-xl flex items-center justify-center text-[#6b7a8d] hover:text-red-400 transition-colors"
            style={{ backgroundColor: '#1a2235' }}>
            ↪
          </button>
        )}
        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[#6b7a8d]" style={{ backgroundColor: '#1a2235' }}>
          ⓘ
        </div>
      </div>
    </header>
  )
}

/* ── Main app shell (shown after auth) ───────────────────── */
function MainApp() {
  const [screen, setScreen] = useState<Screen>('home')
  const [history, setHistory] = useState<Screen[]>([])
  const [showAdmin, setShowAdmin] = useState(false)
  const [showPromoAd, setShowPromoAd] = useState(true)
  const { user } = useAuth()
  const profileName = getResolvedProfileName(user, 'User')

  const navigate = (s: Screen) => { setHistory(h => [...h, screen]); setScreen(s) }
  const goBack = () => { const prev = history[history.length - 1] ?? 'home'; setHistory(h => h.slice(0, -1)); setScreen(prev) }
  const navTo = (s: Screen) => { setHistory([]); setScreen(s) }
  const handleSignOut = () => signOut(auth)

  const screenMap: Record<Screen, React.ReactNode> = {
    home: <HomeScreen onNavigate={navigate} />,
    gpa: <GPACalculatorScreen />,
    cgpa: <CGPACalculatorScreen />,
    grade: <GradePredictorScreen />,
    timer: <StudyTimerScreen />,
    motivation: <DailyMotivationScreen />,
    profile: <ProfileScreen onNavigate={navigate} />,
    personalInfo: <PersonalInfoScreen />,
    statistics: <StatisticsScreen />,
    history: <HistoryScreen />,
    customerCare: <CustomerCareScreen />,
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: '#070b12' }}>
      <Sidebar active={screen} onNavigate={navTo} onAdmin={() => setShowAdmin(true)} onSignOut={handleSignOut} user={user} profileName={profileName} />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar screen={screen} onBack={goBack} onAdmin={() => setShowAdmin(true)} onSignOut={handleSignOut} user={user} />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto w-full h-full">
            {screenMap[screen]}
          </div>
        </main>

        <AdBanner />

        <BottomNav active={screen} onNavigate={navTo} />
      </div>

      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
      <FullscreenAdModal isOpen={showPromoAd} onClose={() => setShowPromoAd(false)} variant="business" />
    </div>
  )
}

/* ── Root orchestrator: splash → auth → app ─────────────── */
export default function App() {
  const { user, loading } = useAuth()
  const [splashDone, setSplashDone] = useState(false)

  useEffect(() => {
    void initializeAds()
  }, [])

  // Always show splash first on load
  if (!splashDone) return <SplashScreen onDone={() => setSplashDone(true)} />

  // Firebase still resolving auth state
  if (loading) return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ backgroundColor: '#070b12' }}>
      <div className="w-8 h-8 border-2 border-[#fbbf24] border-t-transparent rounded-full"
        style={{ animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  // Not signed in → auth screen
  if (!user) return <AuthScreen />

  // Signed in → main app
  return <MainApp />
}
