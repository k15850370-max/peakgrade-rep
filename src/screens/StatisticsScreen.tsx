import { useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { getProfileData } from '../profileData'

const semesters = [
    { label: '100L S1', gpa: 3.2 }, { label: '100L S2', gpa: 3.5 },
    { label: '200L S1', gpa: 3.7 }, { label: '200L S2', gpa: 3.6 },
    { label: '300L S1', gpa: 3.9 }, { label: '300L S2', gpa: 4.0 },
    { label: '400L S1', gpa: 4.21 },
]

const distribution = [
    { grade: 'A', pct: 62, color: '#34d399' },
    { grade: 'B+', pct: 22, color: '#818cf8' },
    { grade: 'B', pct: 11, color: '#fbbf24' },
    { grade: 'C+', pct: 5, color: '#f472b6' },
]

export default function StatisticsScreen() {
    const { user } = useAuth()
    const profile = useMemo(() => getProfileData(user?.uid, 'User', user?.email || ''), [user?.uid, user?.email])
    const stats = [
        { label: 'Profile Completion', value: `${profile.progress.percent}%`, icon: '📈', accent: '#34d399' },
        { label: 'Tools Used', value: `${profile.statistics.toolsUsed}`, icon: '🧰', accent: '#818cf8' },
        { label: 'Tools Saved', value: `${profile.tools.length}`, icon: '💾', accent: '#fbbf24' },
        { label: 'Status', value: profile.statistics.profileStatus, icon: '📚', accent: '#f472b6' },
        { label: 'Last Update', value: profile.progress.lastUpdated ? new Date(profile.progress.lastUpdated).toLocaleDateString() : '—', icon: '📋', accent: '#38bdf8' },
        { label: 'Progress', value: `${profile.progress.completedSteps}/${profile.progress.totalSteps}`, icon: '📅', accent: '#a78bfa' },
    ]
    const svgW = 320; const svgH = 90; const pad = 20
    const step = (svgW - pad * 2) / (semesters.length - 1)
    const toX = (i: number) => pad + i * step
    const toY = (v: number) => svgH - ((v - 2.8) / (4.4 - 2.8)) * svgH
    const polyline = semesters.map((s, i) => `${toX(i)},${toY(s.gpa)}`).join(' ')
    const area = `${toX(0)},${svgH} ${polyline} ${toX(semesters.length - 1)},${svgH}`
    const max = Math.max(...semesters.map(s => s.gpa))

    return (
        <div className="flex flex-col lg:flex-row gap-6 px-4 sm:px-6 py-6 h-full overflow-y-auto">

            {/* Left — chart + distribution */}
            <div className="flex-1 flex flex-col gap-5">
                {/* GPA Trend */}
                <div className="rounded-2xl p-5" style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                    <p className="text-[#6b7a8d] text-xs uppercase tracking-widest mb-4 font-semibold">GPA Trend Over Semesters</p>
                    <svg width="100%" viewBox={`0 0 ${svgW} ${svgH + 10}`} preserveAspectRatio="xMidYMid meet">
                        {[3.0, 3.5, 4.0].map(v => (
                            <line key={v} x1={pad} x2={svgW - pad} y1={toY(v)} y2={toY(v)}
                                stroke="#2a3a4a" strokeWidth="1" strokeDasharray="4 4" />
                        ))}
                        <polygon points={area} fill="url(#gpaGrad)" opacity="0.35" />
                        <polyline fill="none" stroke="#818cf8" strokeWidth="2.5" strokeLinejoin="round" points={polyline} />
                        {semesters.map((s, i) => (
                            <g key={i}>
                                <circle cx={toX(i)} cy={toY(s.gpa)} r={s.gpa === max ? 5 : 3.5}
                                    fill={s.gpa === max ? '#fbbf24' : '#0f1219'}
                                    stroke={s.gpa === max ? '#fbbf24' : '#818cf8'} strokeWidth="2" />
                            </g>
                        ))}
                        <defs>
                            <linearGradient id="gpaGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#818cf8" /><stop offset="100%" stopColor="#818cf800" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <div className="flex justify-between mt-2 px-2">
                        {semesters.map((s, i) => (
                            <span key={i} className="text-[8px] text-[#4a5568] text-center truncate" style={{ maxWidth: step - 4 }}>
                                {s.label}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Grade Distribution */}
                <div className="rounded-2xl p-5" style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                    <p className="text-[#6b7a8d] text-xs uppercase tracking-widest mb-4 font-semibold">Grade Distribution</p>
                    <div className="flex flex-col gap-3">
                        {distribution.map(g => (
                            <div key={g.grade} className="flex items-center gap-3">
                                <span className="text-white text-xs font-semibold w-6 shrink-0">{g.grade}</span>
                                <div className="flex-1 h-2.5 rounded-full" style={{ backgroundColor: '#2a3a4a' }}>
                                    <div className="h-2.5 rounded-full" style={{ width: `${g.pct}%`, backgroundColor: g.color }} />
                                </div>
                                <span className="text-[#6b7a8d] text-xs w-10 text-right shrink-0">{g.pct}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right — stats grid */}
            <div className="lg:w-64 shrink-0">
                <p className="text-[#6b7a8d] text-xs uppercase tracking-widest mb-3 font-semibold">Overview</p>
                <div className="grid grid-cols-3 lg:grid-cols-2 gap-2.5">
                    {stats.map(s => (
                        <div
                            key={s.label}
                            className="rounded-2xl p-3 sm:p-4 flex flex-col items-center text-center"
                            style={{ backgroundColor: '#1a2235', border: `1px solid ${s.accent}22` }}
                        >
                            <span className="text-xl sm:text-2xl mb-1.5">{s.icon}</span>
                            <p className="font-bold text-base sm:text-lg" style={{ color: s.accent }}>{s.value}</p>
                            <p className="text-[#6b7a8d] text-[9px] sm:text-[10px] leading-tight mt-0.5">{s.label}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
