import { useEffect, useState } from 'react'
import { clearHistoryEntries, getHistoryEntries, type HistoryEntry } from '../history'

const FILTERS = ['All', 'GPA', 'CGPA', 'Study', 'Grade']

export default function HistoryScreen() {
    const [filter, setFilter] = useState('All')
    const [sessions, setSessions] = useState<HistoryEntry[]>([])

    useEffect(() => {
        const refresh = () => setSessions(getHistoryEntries())
        refresh()
        window.addEventListener('peakgrade-history-updated', refresh)
        return () => window.removeEventListener('peakgrade-history-updated', refresh)
    }, [])

    const filtered = sessions.filter(s => {
        if (filter === 'All') return true
        if (filter === 'GPA') return s.type.includes('GPA')
        if (filter === 'CGPA') return s.type.includes('CGPA')
        if (filter === 'Study') return s.type.includes('Study')
        if (filter === 'Grade') return s.type.includes('Grade')
        return true
    })

    return (
        <div className="flex flex-col px-4 sm:px-6 py-6 h-full overflow-y-auto gap-4">

            {/* Filter + count */}
            <div className="flex flex-wrap items-center gap-2">
                {FILTERS.map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-all"
                        style={{
                            backgroundColor: filter === f ? '#fbbf24' : '#1a2235',
                            color: filter === f ? '#0f1219' : '#6b7a8d',
                            border: filter === f ? 'none' : '1px solid #2a3a4a',
                        }}
                    >{f}</button>
                ))}
                <span className="text-[#4a5568] text-xs ml-auto">{filtered.length} records</span>
            </div>

            {/* List — single col on mobile, 2 col on md+ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-2">
                {filtered.map((s, i) => (
                    <div
                        key={i}
                        className="rounded-2xl p-4 flex items-center gap-3 hover:brightness-110 transition-all"
                        style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}
                    >
                        <div
                            className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
                            style={{ backgroundColor: s.color + '18', border: `1px solid ${s.color}33` }}
                        >{s.icon}</div>
                        <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-semibold truncate">{s.type}</p>
                            <p className="text-[#6b7a8d] text-[10px] mt-0.5">{s.semester}{s.courses ? ` · ${s.courses} courses` : ''}</p>
                        </div>
                        <div className="text-right shrink-0">
                            <p className="font-bold text-base" style={{ color: s.color }}>{s.result}</p>
                            <p className="text-[#4a5568] text-[9px] mt-0.5">{s.date}</p>
                        </div>
                    </div>
                ))}
            </div>

            {filtered.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-4xl mb-3">📭</p>
                    <p className="text-[#6b7a8d] text-sm">No records for this filter</p>
                </div>
            )}

            <button
                onClick={() => {
                    clearHistoryEntries()
                    setSessions([])
                }}
                className="w-full sm:w-auto sm:self-start rounded-2xl px-6 py-3 text-sm font-semibold"
                style={{ backgroundColor: '#1a2235', border: '1px solid #dc262633', color: '#dc2626' }}
            >🗑 Clear History</button>
        </div>
    )
}
