import { useState, useEffect, useRef } from 'react'
import { addHistoryEntry } from '../history'

const DURATIONS = { Focus: 25 * 60, Break: 5 * 60 }

export default function StudyTimerScreen() {
    const [mode, setMode] = useState<'Focus' | 'Break'>('Focus')
    const [secondsLeft, setSecondsLeft] = useState(DURATIONS.Focus)
    const [running, setRunning] = useState(false)
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

    const total = DURATIONS[mode]
    const progress = secondsLeft / total

    useEffect(() => {
        if (running) {
            intervalRef.current = setInterval(() => {
                setSecondsLeft(s => { if (s <= 1) { setRunning(false); return 0 } return s - 1 })
            }, 1000)
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current)
        }
        return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
    }, [running])

    const switchMode = (m: 'Focus' | 'Break') => { setMode(m); setSecondsLeft(DURATIONS[m]); setRunning(false) }
    const reset = () => { setSecondsLeft(DURATIONS[mode]); setRunning(false) }

    const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
    const secs = String(secondsLeft % 60).padStart(2, '0')

    useEffect(() => {
        if (secondsLeft === 0 && running) {
            addHistoryEntry({
                type: 'Study Session',
                result: mode === 'Focus' ? 'Focus session completed' : 'Break completed',
                semester: mode,
                courses: null,
                icon: '⏱',
                color: '#f472b6',
                description: `${DURATIONS[mode] / 60} min session`,
            })
        }
    }, [secondsLeft, running, mode])

    const radius = 110
    const circumference = 2 * Math.PI * radius
    const dashoffset = circumference * (1 - progress)
    const accent = mode === 'Focus' ? '#fbbf24' : '#a78bfa'

    return (
        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 px-4 sm:px-6 py-8 h-full overflow-y-auto">

            {/* Timer */}
            <div className="flex flex-col items-center gap-6">
                {/* Mode tabs */}
                <div className="flex gap-1 rounded-2xl p-1" style={{ backgroundColor: '#1a2235' }}>
                    {(['Focus', 'Break'] as const).map(m => (
                        <button
                            key={m}
                            onClick={() => switchMode(m)}
                            className="px-10 py-2.5 rounded-xl text-sm font-semibold transition-all"
                            style={{
                                backgroundColor: mode === m ? accent : 'transparent',
                                color: mode === m ? '#0f1219' : '#6b7a8d',
                            }}
                        >
                            {m}
                        </button>
                    ))}
                </div>

                {/* Circle */}
                <div className="relative flex items-center justify-center">
                    <svg width="280" height="280" style={{ transform: 'rotate(-90deg)' }}>
                        <circle cx="140" cy="140" r={radius} fill="none" stroke="#1a2235" strokeWidth="14" />
                        <circle cx="140" cy="140" r={radius} fill="none" stroke={accent}
                            strokeWidth="14" strokeLinecap="round"
                            strokeDasharray={circumference} strokeDashoffset={dashoffset}
                            style={{ transition: 'stroke-dashoffset 1s linear' }} />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                        <span className="text-white text-6xl font-bold tabular-nums">{mins}:{secs}</span>
                        <span className="text-[#6b7a8d] text-sm mt-1">{mode} Time</span>
                    </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setRunning(r => !r)}
                        className="px-16 py-4 rounded-2xl font-bold text-lg transition-opacity hover:opacity-90"
                        style={{ backgroundColor: accent, color: '#0f1219' }}
                    >
                        {running ? 'Pause' : 'Start'}
                    </button>
                    <button
                        onClick={reset}
                        className="w-12 h-12 rounded-full flex items-center justify-center text-xl hover:text-white transition-colors"
                        style={{ backgroundColor: '#1a2235', color: '#6b7a8d' }}
                    >↺</button>
                </div>
            </div>

            {/* Side info panel — visible on lg+ */}
            <div className="hidden lg:flex flex-col gap-4 w-60">
                <div className="rounded-2xl p-5" style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                    <p className="text-[#6b7a8d] text-xs uppercase tracking-widest mb-3 font-semibold">Session Info</p>
                    {[
                        { label: 'Focus duration', value: '25 min' },
                        { label: 'Break duration', value: '5 min' },
                        { label: 'Sessions today', value: '3' },
                        { label: 'Total focus time', value: '1h 15m' },
                    ].map(item => (
                        <div key={item.label} className="flex justify-between py-2 border-b last:border-0" style={{ borderColor: '#2a3a4a' }}>
                            <span className="text-[#6b7a8d] text-xs">{item.label}</span>
                            <span className="text-white text-xs font-semibold">{item.value}</span>
                        </div>
                    ))}
                </div>
                <div className="rounded-2xl p-5" style={{ backgroundColor: '#1a2235', border: `1px solid ${accent}33` }}>
                    <p className="text-xs font-semibold mb-1" style={{ color: accent }}>💡 Tip</p>
                    <p className="text-[#a0aec0] text-xs leading-relaxed">
                        {mode === 'Focus'
                            ? 'Stay off social media during focus sessions for maximum productivity.'
                            : 'Use your break to stretch, hydrate, or take a short walk.'}
                    </p>
                </div>
            </div>
        </div>
    )
}
