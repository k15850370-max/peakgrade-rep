import { useEffect, useState } from 'react'
import { showInterstitialAd } from '../admob'

type AdVariant = 'game' | 'business' | 'general'

interface FullscreenAdModalProps {
    isOpen: boolean
    onClose: () => void
    variant?: AdVariant
}

const AD_CONTENT: Record<AdVariant, { title: string; body: string; badge: string }> = {
    game: {
        title: '🎮 New game challenge',
        body: 'A popular game app is inviting new players to try a limited-time promo. Tap to explore a fun offer.',
        badge: 'Game promo',
    },
    business: {
        title: '🏪 Local business spotlight',
        body: 'Support a nearby business with a special offer, new launch, or seasonal discount.',
        badge: 'Business promo',
    },
    general: {
        title: '✨ Sponsored opportunity',
        body: 'This full-screen slot can showcase a product, service, or brand campaign to your users.',
        badge: 'Sponsored ad',
    },
}

export default function FullscreenAdModal({ isOpen, onClose, variant = 'general' }: FullscreenAdModalProps) {
    const [secondsLeft, setSecondsLeft] = useState(6)

    useEffect(() => {
        if (!isOpen) {
            return
        }

        setSecondsLeft(6)

        const countdown = window.setInterval(() => {
            setSecondsLeft(prev => (prev > 1 ? prev - 1 : 0))
        }, 1000)

        const showAd = window.setTimeout(() => {
            void showInterstitialAd()
        }, 800)

        const closeTimer = window.setTimeout(() => {
            onClose()
        }, 6000)

        return () => {
            window.clearInterval(countdown)
            window.clearTimeout(showAd)
            window.clearTimeout(closeTimer)
        }
    }, [isOpen, onClose])

    if (!isOpen) {
        return null
    }

    const content = AD_CONTENT[variant]

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/85 px-4">
            <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-[#101723] p-6 shadow-2xl shadow-black/40">
                <div className="mb-4 inline-flex rounded-full border border-[#fbbf24]/30 bg-[#fbbf24]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#fbbf24]">
                    {content.badge}
                </div>

                <h2 className="text-2xl font-semibold text-white">{content.title}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">{content.body}</p>

                <div className="mt-6 rounded-2xl border border-white/10 bg-[#0b1220] p-4 text-center">
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Ad closes in</p>
                    <p className="mt-2 text-4xl font-semibold text-[#fbbf24]">{secondsLeft}s</p>
                </div>

                <div className="mt-6 flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                        Close ad
                    </button>
                    <button
                        onClick={() => {
                            void showInterstitialAd()
                            onClose()
                        }}
                        className="flex-1 rounded-2xl bg-[#fbbf24] px-4 py-3 text-sm font-semibold text-[#07111d] transition hover:opacity-90"
                    >
                        View offer
                    </button>
                </div>
            </div>
        </div>
    )
}
