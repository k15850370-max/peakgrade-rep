import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getProfileData, recordToolUsage } from '../profileData'
import { getResolvedProfileName } from '../profileName'
import type { Screen } from '../types'

const tools: { id: Screen; icon: string; label: string; sublabel: string; color: string }[] = [
  { id: 'gpa', icon: '🧮', label: 'GPA Calculator', sublabel: 'Calculate your semester GPA', color: '#7c3aed' },
  { id: 'cgpa', icon: '🎓', label: 'CGPA Calculator', sublabel: 'Calculate your cumulative GPA', color: '#0ea5e9' },
  { id: 'grade', icon: '📈', label: 'Grade Predictor', sublabel: 'Predict your future CGPA', color: '#059669' },
  { id: 'timer', icon: '⏱️', label: 'Study Timer', sublabel: 'Focus better, achieve more', color: '#dc2626' },
]

interface Props { onNavigate: (screen: Screen) => void }

export default function HomeScreen({ onNavigate }: Props) {
  const { user } = useAuth()
  const profileName = useMemo(() => getResolvedProfileName(user, 'User'), [user])
  const [refreshKey, setRefreshKey] = useState(0)
  const profile = useMemo(() => getProfileData(user?.uid, profileName, user?.email || ''), [profileName, user?.uid, user?.email, refreshKey])

  useEffect(() => {
    const handler = () => setRefreshKey(k => k + 1)
    window.addEventListener('peakgrade-profile-updated', handler)
    return () => window.removeEventListener('peakgrade-profile-updated', handler)
  }, [])

  return (
    <div className="flex flex-col h-full overflow-y-auto px-4 sm:px-6 py-6">
      {/* Welcome header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-[#a0aec0] text-sm">
            Welcome back, <span className="text-[#fbbf24] font-semibold">{profileName} 👋</span>
          </p>
          <h1 className="text-white text-2xl sm:text-3xl font-bold leading-tight mt-1">
            Your academic<br className="sm:hidden" /> success companion
          </h1>
        </div>
        <button
          className="w-10 h-10 rounded-full flex items-center justify-center text-[#a0aec0] shrink-0 ml-4"
          style={{ backgroundColor: '#1e2a3a' }}
        >
          🔔
        </button>
      </div>

      {/* GPA quick-stats strip */}
      <div
        className="rounded-2xl px-5 py-4 flex items-center justify-between mb-6"
        style={{ background: 'linear-gradient(135deg,#1a2235,#1e2a3a)', border: '1px solid #2a3a4a' }}
      >
        {[
          { label: 'Profile Completion', value: `${profile.progress.percent}%` },
          { label: 'Tools Used', value: `${profile.statistics.toolsUsed}` },
          { label: 'Status', value: profile.statistics.profileStatus },
        ].map(s => (
          <div key={s.label} className="text-center">
            <p className="text-[#fbbf24] font-bold text-xl sm:text-2xl">{s.value}</p>
            <p className="text-[#6b7a8d] text-[10px] sm:text-xs mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tool cards grid — 2 cols on mobile, 4 on md+ */}
      <p className="text-[#6b7a8d] text-xs uppercase tracking-widest mb-3 font-semibold">Quick Tools</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {tools.map(tool => (
          <button
            key={tool.id}
            onClick={async () => {
              await recordToolUsage(user?.uid, tool.id, tool.label)
              onNavigate(tool.id)
            }}
            className="rounded-2xl p-4 text-left transition-transform active:scale-95 hover:brightness-110"
            style={{ backgroundColor: '#1a2235', border: `1px solid ${tool.color}22` }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3"
              style={{ backgroundColor: tool.color + '22', border: `1px solid ${tool.color}44` }}
            >
              {tool.icon}
            </div>
            <p className="text-white font-semibold text-sm">{tool.label}</p>
            <p className="text-[#6b7a8d] text-xs mt-0.5 leading-snug hidden sm:block">{tool.sublabel}</p>
          </button>
        ))}
      </div>

      {/* Daily Motivation banner */}
      <button
        onClick={() => onNavigate('motivation')}
        className="w-full rounded-2xl px-5 py-4 flex items-center gap-4 text-left transition-transform active:scale-95 hover:brightness-110"
        style={{ backgroundColor: '#fbbf2410', border: '1px solid #fbbf2430' }}
      >
        <div className="w-10 h-10 rounded-xl bg-[#fbbf2422] flex items-center justify-center text-xl shrink-0">💡</div>
        <div className="flex-1">
          <p className="text-white font-semibold text-sm">Daily Motivation</p>
          <p className="text-[#6b7a8d] text-xs mt-0.5 hidden sm:block">Inspire yourself every day</p>
        </div>
        <span className="text-[#fbbf24] text-xl">›</span>
      </button>
    </div>
  )
}
