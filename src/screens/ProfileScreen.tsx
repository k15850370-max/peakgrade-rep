import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getProfileData } from '../profileData'
import { getResolvedProfileName } from '../profileName'
import type { Screen } from '../types'

interface Tile {
    id: Screen; label: string; icon: string; desc: string
    accent: string; bg: string; wide?: boolean
}

const TILES: Tile[] = [
    { id: 'personalInfo', label: 'Personal Info', icon: '👤', desc: 'Your profile & account details', wide: true, accent: '#818cf8', bg: 'linear-gradient(135deg,#1e1b4b 0%,#1a2235 100%)' },
    { id: 'statistics', label: 'Statistics', icon: '📊', desc: 'GPA trends & academic insights', accent: '#34d399', bg: 'linear-gradient(135deg,#064e3b 0%,#1a2235 100%)' },
    { id: 'timer', label: 'Study Timer', icon: '⏱', desc: 'Focus & track your study time', accent: '#f472b6', bg: 'linear-gradient(135deg,#4c0519 0%,#1a2235 100%)' },
    { id: 'history', label: 'History', icon: '📋', desc: 'Review past calculations', wide: true, accent: '#fbbf24', bg: 'linear-gradient(135deg,#451a03 0%,#1a2235 100%)' },
    { id: 'motivation', label: 'Daily Motivation', icon: '💡', desc: 'Inspire your study journey', wide: true, accent: '#a78bfa', bg: 'linear-gradient(135deg,#2e1065 0%,#1a2235 100%)' },
    { id: 'customerCare', label: 'Customer Care', icon: '🎧', desc: 'Get support & contact us', accent: '#38bdf8', bg: 'linear-gradient(135deg,#0c4a6e 0%,#1a2235 100%)' },
]

interface Props { onNavigate: (s: Screen) => void }

export default function ProfileScreen({ onNavigate }: Props) {
    const { user } = useAuth()
    const profileName = useMemo(() => getResolvedProfileName(user, 'User'), [user])
    const [refreshKey, setRefreshKey] = useState(0)
    const profile = useMemo(() => getProfileData(user?.uid, profileName, user?.email || ''), [user?.uid, profileName, user?.email, refreshKey])

    useEffect(() => {
        const handler = () => setRefreshKey(k => k + 1)
        window.addEventListener('peakgrade-profile-updated', handler)
        return () => window.removeEventListener('peakgrade-profile-updated', handler)
    }, [])

    const profileDetails = [profile.level, profile.department, profile.university]
        .filter(Boolean)
        .join(' · ') || 'Update your profile to complete details'

    return (
        <div className="flex flex-col px-4 sm:px-6 py-6 gap-5 overflow-y-auto h-full">

            {/* Profile Hero */}
            <div
                className="rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
                style={{ background: 'linear-gradient(135deg,#1a2235,#1e2a3a)', border: '1px solid #2a3a4a' }}
            >
                <div
                    className="relative w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shrink-0"
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)', boxShadow: '0 0 0 3px #fbbf2440' }}
                >
                    👤
                    <div
                        className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold"
                        style={{ backgroundColor: '#fbbf24', color: '#0f1219' }}
                    >★</div>
                </div>
                <div className="flex-1">
                    <h2 className="text-white font-bold text-lg sm:text-xl">{profileName}</h2>
                    <p className="text-[#6b7a8d] text-xs mt-0.5">{profileDetails}</p>
                    <div
                        className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        style={{ backgroundColor: '#fbbf2418', border: '1px solid #fbbf2440', color: '#fbbf24' }}
                    >★ Beginner Scholar</div>
                </div>

                {/* Stats inline on md+ */}
                <div className="flex gap-6 sm:gap-8 sm:ml-auto mt-3 sm:mt-0">
                    {[
                        { label: 'GPA', value: profile.currentGpa !== null ? profile.currentGpa.toFixed(2) : '—' },
                        { label: 'CGPA', value: profile.cgpa !== null ? profile.cgpa.toFixed(2) : '—' },
                        { label: 'Sem', value: profile.latestSemester || '—' },
                    ].map(s => (
                        <div key={s.label} className="text-center">
                            <p className="text-[#fbbf24] font-bold text-lg">{s.value}</p>
                            <p className="text-[#6b7a8d] text-[10px]">{s.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bento Grid */}
            <div>
                <p className="text-[#6b7a8d] text-xs uppercase tracking-widest mb-3 font-semibold">Quick Access</p>

                {/* Responsive bento:
            Mobile   (< sm): 2 equal cols, alternating wide=full-width
            Tablet+  (≥ md): CSS grid with explicit col-span per tile pattern
        */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 auto-rows-fr">
                    {TILES.map(tile => (
                        <TileCard key={tile.id} tile={tile} onNavigate={onNavigate} />
                    ))}
                </div>
            </div>
        </div>
    )
}

function TileCard({ tile, onNavigate }: { tile: Tile; onNavigate: (s: Screen) => void }) {
    return (
        <button
            onClick={() => onNavigate(tile.id)}
            className={[
                'rounded-2xl p-4 text-left flex flex-col justify-between transition-transform active:scale-95 hover:brightness-110 min-h-[100px]',
                tile.wide ? 'col-span-2 md:col-span-2' : 'col-span-1',
            ].join(' ')}
            style={{ background: tile.bg, border: `1px solid ${tile.accent}22` }}
        >
            <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-lg mb-2 shrink-0"
                style={{ backgroundColor: tile.accent + '22', border: `1px solid ${tile.accent}44` }}
            >
                {tile.icon}
            </div>
            <div>
                <p className="text-white font-semibold text-sm leading-tight">{tile.label}</p>
                <p className="text-[#6b7a8d] text-[10px] mt-0.5 leading-snug hidden sm:block">{tile.desc}</p>
            </div>
            <div className="flex justify-end mt-1">
                <span className="text-sm" style={{ color: tile.accent }}>›</span>
            </div>
        </button>
    )
}
