import { useState } from 'react'

const quotes = [
    { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: 'Unknown' },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: 'Winston Churchill' },
    { text: "Education is the passport to the future, for tomorrow belongs to those who prepare for it today.", author: 'Malcolm X' },
    { text: "The secret of getting ahead is getting started.", author: 'Mark Twain' },
    { text: "Believe you can and you're halfway there.", author: 'Theodore Roosevelt' },
    { text: "It always seems impossible until it's done.", author: 'Nelson Mandela' },
]

export default function DailyMotivationScreen() {
    const [idx, setIdx] = useState(0)
    const [liked, setLiked] = useState(false)
    const [copied, setCopied] = useState(false)

    const quote = quotes[idx]
    const nextQuote = () => { setIdx(i => (i + 1) % quotes.length); setLiked(false); setCopied(false) }
    const handleCopy = () => {
        navigator.clipboard?.writeText(`"${quote.text}" — ${quote.author}`)
        setCopied(true); setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="flex flex-col lg:flex-row gap-6 px-4 sm:px-6 py-6 h-full overflow-y-auto">

            {/* Quote card */}
            <div
                className="flex-1 rounded-3xl flex flex-col items-center justify-center p-8 sm:p-12 text-center relative overflow-hidden min-h-[260px]"
                style={{ background: 'linear-gradient(160deg,#1e1b4b 0%,#312e81 40%,#0f1219 100%)' }}
            >
                <div className="absolute top-4 left-6 text-[#7c3aed] text-8xl opacity-30 leading-none font-serif select-none">"</div>
                <p className="text-white text-xl sm:text-2xl lg:text-3xl font-semibold leading-relaxed relative z-10 max-w-xl">
                    {quote.text}
                </p>
                <p className="text-[#a0aec0] text-sm mt-5 relative z-10">— {quote.author}</p>

                {/* Quote counter */}
                <div className="absolute bottom-4 flex gap-1.5">
                    {quotes.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setIdx(i)}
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
                        onClick={() => navigator.share?.({ text: quote.text })}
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
