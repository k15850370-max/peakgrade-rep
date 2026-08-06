import { useEffect, useState } from 'react'

const quotes = [
    { text: "You may not control all the events that happen to you, but you can decide not to be reduced by them.", author: 'Maya Angelou' },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: 'Winston Churchill' },
    { text: "Education is the passport to the future, for tomorrow belongs to those who prepare for it today.", author: 'Malcolm X' },
    { text: "The secret of getting ahead is getting started.", author: 'Mark Twain' },
    { text: "Believe you can and you're halfway there.", author: 'Theodore Roosevelt' },
    { text: "It always seems impossible until it's done.", author: 'Nelson Mandela' },
    { text: "It always seems impossible until it's done.", author: 'Nelson Mandela' },
    { text: "Small daily improvements are the key to staggering long-term results.", author: 'Robin Sharma' },
    { text: "The future depends on what you do today.", author: 'Mahatma Gandhi' },
    { text: "Don’t watch the clock; do what it does. Keep going.", author: 'Sam Levenson' },
    { text: "You don’t have to be fearless. Just don’t let fear stop you.", author: 'Mary Lee Settle' },
    { text: "Discipline is choosing between what you want most and what you want now.", author: 'Abraham Lincoln' },
    { text: "Success usually comes to those who are too busy to be looking for it.", author: 'Henry David Thoreau' },
    { text: "Stay committed to your decisions, but stay flexible in your approach.", author: 'Tony Robbins' },
]

export default function DailyMotivationScreen() {
    const [idx, setIdx] = useState(0)
    const [liked, setLiked] = useState(false)
    const [copied, setCopied] = useState(false)
    const [displayKey, setDisplayKey] = useState(0)

    const quote = quotes[idx]
    const changeQuote = (nextIndex: number) => {
        setIdx(nextIndex)
        setDisplayKey(k => k + 1)
        setLiked(false)
        setCopied(false)
    }
    const nextQuote = () => changeQuote((idx + 1) % quotes.length)

    useEffect(() => {
        const interval = window.setInterval(() => {
            setIdx(current => (current + 1) % quotes.length)
            setDisplayKey(k => k + 1)
            setLiked(false)
            setCopied(false)
        }, 5000)

        return () => window.clearInterval(interval)
    }, [])
    const handleCopy = () => {
        const textToCopy = `"${quote.text}" — ${quote.author}`
        navigator.clipboard?.writeText(textToCopy)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
    }

    const handleShare = async () => {
        const shareText = `"${quote.text}" — ${quote.author}`
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Daily Motivation',
                    text: shareText,
                })
            } catch {
                // ignore if share is cancelled
            }
        } else {
            handleCopy()
        }
    }

    return (
        <div className="flex flex-col lg:flex-row gap-6 px-4 sm:px-6 py-6 h-full overflow-y-auto">

            {/* Quote card */}
            <div
                key={displayKey}
                className="flex-1 rounded-3xl flex flex-col items-center justify-center p-8 sm:p-12 text-center relative overflow-hidden min-h-[260px]"
                style={{
                    background: 'linear-gradient(160deg,#1e1b4b 0%,#312e81 40%,#0f1219 100%)',
                    animation: 'slideInFade 700ms ease-out both',
                }}
            >
                <style>{`
                    @keyframes slideInFade {
                        from { opacity: 0; transform: translateX(24px); }
                        to { opacity: 1; transform: translateX(0); }
                    }
                `}</style>
                <div className="absolute top-4 left-6 text-[#7c3aed] text-8xl opacity-30 leading-none font-serif select-none">"</div>
                <button
                    onClick={handleCopy}
                    className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/20 text-lg text-white backdrop-blur transition hover:bg-black/35"
                    aria-label="Copy quote"
                >
                    {copied ? '✓' : '📋'}
                </button>
                <p className="text-white text-xl sm:text-2xl lg:text-3xl font-semibold leading-relaxed relative z-10 max-w-xl">
                    {quote.text}
                </p>
                <p className="text-[#a0aec0] text-sm mt-5 relative z-10">— {quote.author}</p>

                {/* Quote counter */}
                <div className="absolute bottom-4 flex gap-1.5">
                    {quotes.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => changeQuote(i)}
                            className="w-1.5 h-1.5 rounded-full transition-all"
                            style={{ backgroundColor: i === idx ? '#a78bfa' : '#2a3a4a' }}
                        />
                    ))}
                </div>
            </div>

            {/* Actions column */}
            <div className="flex flex-col gap-3 lg:w-52 shrink-0">
                <div className="flex lg:flex-col gap-3">
                    <button
                        onClick={() => setLiked(l => !l)}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold transition-all"
                        style={{
                            backgroundColor: liked ? '#fbbf2415' : '#1a2235',
                            border: `1px solid ${liked ? '#fbbf24' : '#2a3a4a'}`,
                            color: liked ? '#fbbf24' : '#6b7a8d',
                        }}
                    >
                        {liked ? '💛' : '🤍'} <span>Like</span>
                    </button>
                    <button
                        onClick={handleCopy}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold transition-all"
                        style={{
                            backgroundColor: copied ? '#05966915' : '#1a2235',
                            border: `1px solid ${copied ? '#059669' : '#2a3a4a'}`,
                            color: copied ? '#34d399' : '#6b7a8d',
                        }}
                    >
                        {copied ? '✓' : '📋'} <span>{copied ? 'Copied!' : 'Copy'}</span>
                    </button>
                    <button
                        onClick={handleShare}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors hover:text-white"
                        style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a', color: '#6b7a8d' }}
                    >
                        ↗ <span>Share</span>
                    </button>
                </div>

                <button
                    onClick={nextQuote}
                    className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-2xl text-sm font-semibold transition-opacity hover:opacity-90"
                    style={{ background: 'linear-gradient(90deg,#7c3aed,#a855f7)', color: '#fff' }}
                >
                    ✦ New Quote
                </button>
            </div>
        </div>
    )
}
