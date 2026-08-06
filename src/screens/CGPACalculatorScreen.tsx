import { useEffect, useState } from 'react'
import { addHistoryEntry } from '../history'

export default function CGPACalculatorScreen() {
    const [prevCGPA, setPrevCGPA] = useState('3.80')
    const [prevUnits, setPrevUnits] = useState('60')
    const [currentGPA, setCurrentGPA] = useState('4.21')
    const [currentUnits, setCurrentUnits] = useState('24')

    const cgpa = (() => {
        const pc = parseFloat(prevCGPA) || 0
        const pu = parseFloat(prevUnits) || 0
        const cg = parseFloat(currentGPA) || 0
        const cu = parseFloat(currentUnits) || 0
        const total = pu + cu
        return total > 0 ? (pc * pu + cg * cu) / total : 0
    })()

    const cgpaLabel = cgpa >= 4.0 ? 'Great job! You are doing well! 🌟'
        : cgpa >= 3.5 ? 'Well done! Keep it up! 💪' : 'Keep pushing forward! 📚'

    useEffect(() => {
        const timer = window.setTimeout(() => {
            addHistoryEntry({
                type: 'CGPA Calculation',
                result: cgpa.toFixed(2),
                semester: 'Cumulative',
                courses: null,
                icon: '🎓',
                color: '#34d399',
                description: 'Updated cumulative grade point average',
            })
        }, 600)

        return () => window.clearTimeout(timer)
    }, [cgpa, prevCGPA, prevUnits, currentGPA, currentUnits])

    const fields = [
        { label: 'Previous CGPA', value: prevCGPA, setter: setPrevCGPA, step: '0.01', max: '4' },
        { label: 'Previous Total Units', value: prevUnits, setter: setPrevUnits, step: '1', max: '999' },
        { label: 'Current GPA', value: currentGPA, setter: setCurrentGPA, step: '0.01', max: '4' },
        { label: 'Current Units', value: currentUnits, setter: setCurrentUnits, step: '1', max: '99' },
    ]

    return (
        <div className="flex flex-col lg:flex-row gap-6 px-4 sm:px-6 py-6 h-full overflow-y-auto">

            {/* Inputs */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
                {fields.map(({ label, value, setter, step, max }) => (
                    <div key={label}>
                        <p className="text-[#a0aec0] text-xs mb-1.5">{label}</p>
                        <input
                            type="number" step={step} max={max} min="0"
                            value={value}
                            onChange={e => setter(e.target.value)}
                            className="w-full rounded-xl px-4 py-3 text-white text-lg font-semibold outline-none"
                            style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}
                        />
                    </div>
                ))}

                {/* Formula note */}
                <div className="sm:col-span-2 rounded-xl p-4" style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                    <p className="text-[#6b7a8d] text-xs mb-2 font-semibold uppercase tracking-widest">Formula Used</p>
                    <p className="text-[#a0aec0] text-xs font-mono leading-relaxed">
                        CGPA = (Prev CGPA × Prev Units + Current GPA × Current Units)<br />
                        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;÷ (Prev Units + Current Units)
                    </p>
                </div>
            </div>

            {/* Result */}
            <div className="lg:w-64 shrink-0">
                <div className="rounded-2xl p-8 text-center" style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                    <p className="text-[#a0aec0] text-sm mb-2">Your CGPA</p>
                    <p className="text-[#fbbf24] font-bold" style={{ fontSize: 'clamp(3rem, 8vw, 4rem)' }}>{cgpa.toFixed(2)}</p>
                    <p className="text-[#a0aec0] text-sm mt-3">{cgpaLabel}</p>

                    {/* Progress arc */}
                    <div className="mt-4 flex justify-center">
                        <svg width="120" height="64" viewBox="0 0 120 64">
                            <path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="#2a3a4a" strokeWidth="10" strokeLinecap="round" />
                            <path
                                d="M10 60 A50 50 0 0 1 110 60" fill="none"
                                stroke="#fbbf24" strokeWidth="10" strokeLinecap="round"
                                strokeDasharray={`${(cgpa / 4) * 157} 157`}
                            />
                            <text x="60" y="55" textAnchor="middle" fill="#6b7a8d" fontSize="10">/4.00</text>
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    )
}
