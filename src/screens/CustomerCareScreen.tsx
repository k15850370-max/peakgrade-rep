import { useState } from 'react'

interface Message { id: number; name: string; email: string; subject: string; body: string; ts: string }

function getMessages(): Message[] {
    try { return JSON.parse(localStorage.getItem('pg_messages') || '[]') } catch { return [] }
}
function saveMessage(m: Message) {
    const msgs = getMessages(); msgs.unshift(m)
    localStorage.setItem('pg_messages', JSON.stringify(msgs))
}

const SUBJECTS = ['GPA / CGPA Issue', 'Payment Problem', 'Account Access', 'Feature Request', 'Bug Report', 'Other']

const FAQS = [
    { q: 'How is GPA calculated?', a: 'Total grade points divided by total credit units for the semester.' },
    { q: 'How do I upgrade to Premium?', a: 'Go to Profile → Upgrade and follow the payment steps.' },
    { q: "Why doesn't my CGPA update?", a: 'Make sure to enter your previous CGPA and total units correctly.' },
]

export default function CustomerCareScreen() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [subject, setSubject] = useState(SUBJECTS[0])
    const [body, setBody] = useState('')
    const [sent, setSent] = useState(false)
    const [loading, setLoading] = useState(false)
    const [openFaq, setOpenFaq] = useState<number | null>(null)

    const valid = name.trim() && email.includes('@') && body.trim().length > 5

    const handleSend = () => {
        if (!valid) return
        setLoading(true)
        setTimeout(() => {
            saveMessage({ id: Date.now(), name, email, subject, body, ts: new Date().toISOString() })
            setSent(true); setLoading(false)
        }, 900)
    }

    if (sent) return (
        <div className="flex flex-col h-full items-center justify-center px-6 text-center gap-5">
            <div className="w-24 h-24 rounded-3xl flex items-center justify-center text-5xl"
                style={{ background: 'linear-gradient(135deg,#059669,#0891b2)' }}>✓</div>
            <div>
                <h2 className="text-white text-2xl font-bold mb-2">Message Sent!</h2>
                <p className="text-[#6b7a8d] text-sm leading-relaxed max-w-md">
                    Our support team will get back to you within 24 hours. Check your email for updates.
                </p>
            </div>
            <button onClick={() => { setSent(false); setName(''); setEmail(''); setBody('') }}
                className="px-6 py-3 rounded-2xl text-sm font-semibold"
                style={{ backgroundColor: '#1a2235', color: '#a0aec0', border: '1px solid #2a3a4a' }}>
                Send Another Message
            </button>
        </div>
    )

    return (
        <div className="flex flex-col lg:flex-row gap-6 px-4 sm:px-6 py-6 h-full overflow-y-auto">

            {/* Form */}
            <div className="flex-1 flex flex-col gap-4">
                <div className="rounded-2xl p-4 flex items-center gap-3"
                    style={{ background: 'linear-gradient(135deg,#0c4a6e,#1a2235)', border: '1px solid #38bdf822' }}>
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                        style={{ backgroundColor: '#38bdf822', border: '1px solid #38bdf833' }}>🎧</div>
                    <div>
                        <p className="text-white font-bold">Customer Support</p>
                        <p className="text-[#6b7a8d] text-xs mt-0.5">We typically respond within 24 hours.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Your Name" icon="👤">
                        <input value={name} onChange={e => setName(e.target.value)} placeholder="Joshua Emmanuel"
                            className="w-full rounded-xl px-4 py-3 text-white text-sm outline-none placeholder:text-[#3a4a5a]"
                            style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }} />
                    </Field>
                    <Field label="Email Address" icon="✉️">
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="joshua@university.edu"
                            className="w-full rounded-xl px-4 py-3 text-white text-sm outline-none placeholder:text-[#3a4a5a]"
                            style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }} />
                    </Field>
                    <div className="sm:col-span-2">
                        <Field label="Subject" icon="📌">
                            <select value={subject} onChange={e => setSubject(e.target.value)}
                                className="w-full rounded-xl px-4 py-3 text-white text-sm outline-none appearance-none"
                                style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                                {SUBJECTS.map(s => <option key={s}>{s}</option>)}
                            </select>
                        </Field>
                    </div>
                    <div className="sm:col-span-2">
                        <Field label="Message" icon="💬">
                            <textarea value={body} onChange={e => setBody(e.target.value)}
                                placeholder="Describe your issue or question in detail..."
                                rows={5}
                                className="w-full rounded-xl px-4 py-3 text-white text-sm outline-none resize-none placeholder:text-[#3a4a5a]"
                                style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }} />
                            <p className="text-right text-[#4a5568] text-[10px] mt-1">{body.length} chars</p>
                        </Field>
                    </div>
                </div>

                <button onClick={handleSend} disabled={!valid || loading}
                    className="w-full rounded-2xl py-4 font-bold text-sm flex items-center justify-center gap-2 transition-all"
                    style={{
                        background: valid ? 'linear-gradient(90deg,#0284c7,#0891b2)' : '#1a2235',
                        color: valid ? '#fff' : '#4a5568',
                        opacity: loading ? 0.7 : 1,
                    }}
                >{loading ? '⏳ Sending...' : '📨 Send Message'}</button>
            </div>

            {/* FAQ sidebar */}
            <div className="lg:w-72 shrink-0 flex flex-col gap-3">
                <p className="text-[#6b7a8d] text-xs uppercase tracking-widest font-semibold">Frequently Asked</p>
                {FAQS.map((f, i) => (
                    <div key={i} className="rounded-2xl overflow-hidden" style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                        <button
                            className="w-full p-4 text-left flex items-center justify-between gap-2"
                            onClick={() => setOpenFaq(openFaq === i ? null : i)}
                        >
                            <p className="text-white text-sm font-semibold leading-snug">❓ {f.q}</p>
                            <span className="text-[#6b7a8d] text-xs shrink-0">{openFaq === i ? '▲' : '▼'}</span>
                        </button>
                        {openFaq === i && (
                            <div className="px-4 pb-4">
                                <p className="text-[#a0aec0] text-xs leading-relaxed">{f.a}</p>
                            </div>
                        )}
                    </div>
                ))}

                {/* Contact channels */}
                <div className="rounded-2xl p-4" style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                    <p className="text-[#6b7a8d] text-xs uppercase tracking-widest font-semibold mb-3">Other Channels</p>
                    {[
                        { icon: '📧', label: 'support@peakgrade.app' },
                        { icon: '💬', label: 'Live chat (9am – 5pm)' },
                        { icon: '📖', label: 'Help documentation' },
                    ].map(c => (
                        <div key={c.label} className="flex items-center gap-2 py-2 border-b last:border-0" style={{ borderColor: '#2a3a4a' }}>
                            <span>{c.icon}</span>
                            <span className="text-[#a0aec0] text-xs">{c.label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

function Field({ label, icon, children }: { label: string; icon: string; children: React.ReactNode }) {
    return (
        <div>
            <p className="text-[#6b7a8d] text-[10px] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <span>{icon}</span> {label}
            </p>
            {children}
        </div>
    )
}
