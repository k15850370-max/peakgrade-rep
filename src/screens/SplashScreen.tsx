import { useEffect, useState } from 'react'
import PeakGradeBg from '../components/PeakGradeBg'
import AppIcon from '../components/AppIcon'

interface Props { onDone: () => void }

export default function SplashScreen({ onDone }: Props) {
    const [stage, setStage] = useState<'in' | 'hold' | 'out'>('in')

    useEffect(() => {
        // Fade in → hold → fade out → done
        const t1 = setTimeout(() => setStage('hold'), 600)
        const t2 = setTimeout(() => setStage('out'), 2800)
        const t3 = setTimeout(onDone, 3600)
        return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
    }, [onDone])

    const logoOpacity = stage === 'in' ? 0 : stage === 'hold' ? 1 : 0
    const logoScale = stage === 'in' ? 0.8 : stage === 'hold' ? 1 : 1.05

    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden">
            <PeakGradeBg />

            {/* Center content */}
            <div
                className="relative z-10 flex flex-col items-center gap-6"
                style={{
                    opacity: logoOpacity,
                    transform: `scale(${logoScale})`,
                    transition: 'opacity 0.7s ease, transform 0.7s ease',
                }}
            >
                {/* App icon */}
                <div
                    className="w-28 h-28 rounded-[32px] flex items-center justify-center"
                    style={{
                        background: 'linear-gradient(135deg,#7c3aed 0%,#2563eb 60%,#0891b2 100%)',
                        boxShadow: '0 0 0 1px rgba(251,191,36,0.3), 0 20px 60px rgba(124,58,237,0.4), 0 0 80px rgba(251,191,36,0.15)',
                    }}
                >
                    <AppIcon size={56} variant="square" />
                </div>

                {/* Wordmark */}
                <div className="flex flex-col items-center gap-1">
                    <h1
                        className="text-white font-bold tracking-tight"
                        style={{
                            fontSize: 'clamp(2.5rem, 8vw, 3.5rem)',
                            textShadow: '0 0 40px rgba(251,191,36,0.3)',
                            letterSpacing: '-0.02em',
                        }}
                    >
                        Peak<span style={{ color: '#fbbf24' }}>Grade</span>
                    </h1>
                    <p className="text-[#6b7a8d] text-sm tracking-widest uppercase">Smart GPA &amp; CGPA Tracker</p>
                </div>

                {/* Tagline chips */}
                <div className="flex flex-wrap justify-center gap-2 mt-2">
                    {['📊 GPA Tracking', '⏱ Study Timer', '📈 Grade Predictor', '💡 Daily Motivation'].map(chip => (
                        <span
                            key={chip}
                            className="px-3 py-1 rounded-full text-xs font-medium"
                            style={{ backgroundColor: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.2)' }}
                        >
                            {chip}
                        </span>
                    ))}
                </div>

                {/* Loading dots */}
                {stage === 'hold' && (
                    <div className="flex gap-1.5 mt-4">
                        {[0, 1, 2].map(i => (
                            <div
                                key={i}
                                className="w-1.5 h-1.5 rounded-full bg-[#fbbf24]"
                                style={{ animation: `bounce 1.2s ${i * 0.2}s infinite ease-in-out` }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Bottom brand text */}
            <p
                className="absolute bottom-8 text-[#2a3a4a] text-xs tracking-widest uppercase z-10"
                style={{ opacity: stage === 'hold' ? 1 : 0, transition: 'opacity 0.7s ease' }}
            >
                Built for Students · By Students
            </p>

            <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
        </div>
    )
}
