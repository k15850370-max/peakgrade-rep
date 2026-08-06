import { useEffect, useState } from 'react'
import { addHistoryEntry } from '../history'

export default function GradePredictorScreen() {
    const [currentCGPA, setCurrentCGPA] = useState('3.60')
    const [remainingSemesters, setRemainingSemesters] = useState('4')
    const [remainingCGPA, setRemainingCGPA] = useState('4')
    const [expectedGrade, setExpectedGrade] = useState('4.00')

    const predicted = (() => {
        const curr = parseFloat(currentCGPA) || 0
        const rem = parseFloat(remainingSemesters) || 1
        const exp = parseFloat(expectedGrade) || 0
        return Math.min(4.0, (curr + exp * (rem - 1)) / rem)
    })()

    const points = Array.from({ length: 8 }, (_, i) => {
        const frac = i / 7
        const val = parseFloat(currentCGPA) || 0
        const exp = parseFloat(expectedGrade) || 0
        return Math.min(4.0, val + (exp - val) * frac)
    })

    const svgWidth = 300; const svgHeight = 80
    const minY = Math.min(...points) - 0.2; const maxY = Math.max(...points) + 0.2
    const toX = (i: number) => (i / 7) * svgWidth
    const toY = (v: number) => svgHeight - ((v - minY) / (maxY - minY)) * svgHeight
    const polyline = points.map((v, i) => `${toX(i)},${toY(v)}`).join(' ')

    useEffect(() => {
        const timer = window.setTimeout(() => {
            addHistoryEntry({
                type: 'Grade Predictor',
                result: predicted.toFixed(2),
                semester: `${remainingSemesters} semester${remainingSemesters === '1' ? '' : 's'} left`,
                courses: null,
                icon: '📈',
                color: '#fbbf24',
                description: `Target ${expectedGrade} GPA per semester`,
            })
        }, 600)

        return () => window.clearTimeout(timer)
    }, [predicted, remainingSemesters, expectedGrade])

    return (
        <div className="flex flex-col lg:flex-row gap-6 px-4 sm:px-6 py-6 h-full overflow-y-auto">

            {/* Inputs */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
                <div>
                    <p className="text-[#a0aec0] text-xs mb-1.5">Current CGPA</p>
                    <input type="number" step="0.01" min="0" max="4" value={currentCGPA}
                        onChange={e => setCurrentCGPA(e.target.value)}
                        className="w-full rounded-xl px-4 py-3 text-white text-lg font-semibold outline-none"
                        style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }} />
                </div>
                <div>
                    <p className="text-[#a0aec0] text-xs mb-1.5">Remaining CGPA Target</p>
                    <input type="number" step="1" min="1" max="20" value={remainingCGPA}
                        onChange={e => setRemainingCGPA(e.target.value)}
                        className="w-full rounded-xl px-4 py-3 text-white text-lg font-semibold outline-none"
                        style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }} />
                </div>
                <div>
                    <p className="text-[#a0aec0] text-xs mb-1.5">Remaining Semesters</p>
                    <select value={remainingSemesters} onChange={e => setRemainingSemesters(e.target.value)}
                        className="w-full rounded-xl px-4 py-3 text-white appearance-none outline-none"
                        style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                </div>
                <div>
                    <p className="text-[#a0aec0] text-xs mb-1.5">Expected GPA / Semester</p>
                    <select value={expectedGrade} onChange={e => setExpectedGrade(e.target.value)}
                        className="w-full rounded-xl px-4 py-3 text-white appearance-none outline-none"
                        style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                        {['4.00', '3.70', '3.30', '3.00', '2.70', '2.30', '2.00'].map(g => <option key={g}>{g}</option>)}
                    </select>
                </div>
            </div>

            {/* Result + chart */}
            <div className="lg:w-72 flex flex-col gap-4 shrink-0">
                <div className="rounded-2xl p-6 text-center" style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                    <p className="text-[#a0aec0] text-sm mb-1">Predicted Final CGPA</p>
                    <p className="text-[#fbbf24] text-6xl font-bold">{predicted.toFixed(2)}</p>
                    <p className="text-[#a0aec0] text-xs mt-2">Keep consistent and achieve your goal! 🔥</p>

                    <div className="mt-5">
                        <svg width="100%" viewBox={`0 0 ${svgWidth} ${svgHeight + 10}`} preserveAspectRatio="none">
                            <polyline fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeLinejoin="round" points={polyline} />
                            {points.map((v, i) => (
                                <circle key={i} cx={toX(i)} cy={toY(v)} r="3.5" fill="#0f1219" stroke="#a78bfa" strokeWidth="2" />
                            ))}
                        </svg>
                        <div className="flex justify-between text-[#4a5568] text-[10px] mt-1">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <span key={n}>{n}</span>)}
                        </div>
                        <p className="text-[#4a5568] text-[9px] mt-1 text-center">Semester projection</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
