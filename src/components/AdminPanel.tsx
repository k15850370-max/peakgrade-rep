import { useState, useEffect } from 'react'

interface Message { id: number; name: string; email: string; subject: string; body: string; ts: string; read?: boolean }
interface User { id: number; name: string; email: string; plan: 'free' | 'premium'; joined: string; gpa: string }
interface Payment { id: number; user: string; amount: string; date: string; status: 'success' | 'pending' | 'failed'; plan: string }

const SEED_USERS: User[] = [
    { id: 1, name: 'Joshua Emmanuel', email: 'joshua@university.edu', plan: 'premium', joined: '2025-01-15', gpa: '4.21' },
    { id: 2, name: 'Amara Okafor', email: 'amara@school.ng', plan: 'free', joined: '2025-03-02', gpa: '3.85' },
    { id: 3, name: 'David Eze', email: 'david@campus.edu', plan: 'free', joined: '2025-04-10', gpa: '3.50' },
    { id: 4, name: 'Grace Adeleke', email: 'grace@uni.ng', plan: 'premium', joined: '2025-02-20', gpa: '4.00' },
    { id: 5, name: 'Michael Bello', email: 'michael@school.com', plan: 'free', joined: '2025-06-01', gpa: '3.20' },
]
const SEED_PAYMENTS: Payment[] = [
    { id: 1, user: 'Joshua Emmanuel', amount: '₦2,500', date: '2025-07-18', status: 'success', plan: 'Premium Monthly' },
    { id: 2, user: 'Grace Adeleke', amount: '₦2,500', date: '2025-07-15', status: 'success', plan: 'Premium Monthly' },
    { id: 3, user: 'Michael Bello', amount: '₦2,500', date: '2025-07-10', status: 'pending', plan: 'Premium Monthly' },
    { id: 4, user: 'David Eze', amount: '₦25,000', date: '2025-06-30', status: 'failed', plan: 'Premium Annual' },
]

function getMessages(): Message[] { try { return JSON.parse(localStorage.getItem('pg_messages') || '[]') } catch { return [] } }
function getUsers(): User[] { try { return JSON.parse(localStorage.getItem('pg_users') || 'null') || SEED_USERS } catch { return SEED_USERS } }
function saveUsers(users: User[]) { localStorage.setItem('pg_users', JSON.stringify(users)) }

type Tab = 'messages' | 'users' | 'payments'
const STATUS_COLOR: Record<string, string> = { success: '#34d399', pending: '#fbbf24', failed: '#f87171' }

export default function AdminPanel({ onClose }: { onClose: () => void }) {
    const [tab, setTab] = useState<Tab>('messages')
    const [messages, setMessages] = useState<Message[]>([])
    const [users, setUsers] = useState<User[]>(SEED_USERS)
    const [expandedMsg, setExpandedMsg] = useState<number | null>(null)
    const [pass, setPass] = useState('')
    const [authed, setAuthed] = useState(false)
    const [authErr, setAuthErr] = useState(false)

    useEffect(() => { setMessages(getMessages()); setUsers(getUsers()) }, [])

    const togglePremium = (id: number) => {
        const updated = users.map(u => u.id === id ? { ...u, plan: u.plan === 'premium' ? 'free' : 'premium' } as User : u)
        setUsers(updated); saveUsers(updated)
    }
    const markRead = (id: number) => {
        const updated = messages.map(m => m.id === id ? { ...m, read: true } : m)
        setMessages(updated); localStorage.setItem('pg_messages', JSON.stringify(updated))
    }

    const unread = messages.filter(m => !m.read).length

    if (!authed) return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: '#00000099', backdropFilter: 'blur(8px)' }}>
            <div className="rounded-3xl p-8 w-full max-w-sm flex flex-col items-center" style={{ backgroundColor: '#0f1219', border: '1px solid #1a2235' }}>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-4"
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>🔐</div>
                <h2 className="text-white font-bold text-lg mb-1">Admin Access</h2>
                <p className="text-[#6b7a8d] text-xs mb-5 text-center">Enter the admin password to continue</p>
                <input type="password" value={pass}
                    onChange={e => { setPass(e.target.value); setAuthErr(false) }}
                    onKeyDown={e => e.key === 'Enter' && (pass === 'admin123' ? setAuthed(true) : setAuthErr(true))}
                    placeholder="Password"
                    className="w-full rounded-xl px-4 py-3 text-white text-sm outline-none mb-2"
                    style={{ backgroundColor: '#1a2235', border: `1px solid ${authErr ? '#dc2626' : '#2a3a4a'}` }} />
                {authErr && <p className="text-red-400 text-xs mb-2">Incorrect password</p>}
                <button onClick={() => pass === 'admin123' ? setAuthed(true) : setAuthErr(true)}
                    className="w-full rounded-xl py-3 font-bold text-sm mt-1"
                    style={{ background: 'linear-gradient(90deg,#7c3aed,#2563eb)', color: '#fff' }}>Login</button>
                <button onClick={onClose} className="mt-3 text-[#6b7a8d] text-xs hover:text-white">Cancel</button>
                <p className="text-[#3a4a5a] text-[9px] mt-4">Demo password: admin123</p>
            </div>
        </div>
    )

    const TABS: { id: Tab; label: string; icon: string; badge?: number }[] = [
        { id: 'messages', label: 'Messages', icon: '💬', badge: unread || undefined },
        { id: 'users', label: 'Users', icon: '👥' },
        { id: 'payments', label: 'Payments', icon: '💳' },
    ]

    return (
        <div className="fixed inset-0 z-50 flex flex-col" style={{ backgroundColor: '#070b12' }}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-8 py-4 shrink-0"
                style={{ backgroundColor: '#0c1018', borderBottom: '1px solid #1a2235' }}>
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl"
                        style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)' }}>⚙</div>
                    <div>
                        <p className="text-white font-bold text-base">Admin Panel</p>
                        <p className="text-[#6b7a8d] text-[10px]">PeakGrade Control Center</p>
                    </div>
                </div>
                <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center text-[#6b7a8d] hover:text-white transition-colors"
                    style={{ backgroundColor: '#1a2235' }}>✕</button>
            </div>

            <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
                {/* Sidebar on lg+ / horizontal scroll on sm */}
                <div className="lg:w-60 shrink-0 lg:border-r flex flex-col" style={{ borderColor: '#1a2235' }}>
                    {/* Stats */}
                    <div className="grid grid-cols-3 lg:grid-cols-1 gap-2 p-4">
                        {[
                            { label: 'Total Users', value: users.length, color: '#818cf8' },
                            { label: 'Premium', value: users.filter(u => u.plan === 'premium').length, color: '#fbbf24' },
                            { label: 'Messages', value: messages.length, color: '#38bdf8' },
                        ].map(s => (
                            <div key={s.label} className="rounded-xl p-3 text-center lg:text-left lg:flex lg:items-center lg:gap-3"
                                style={{ backgroundColor: '#1a2235', border: `1px solid ${s.color}22` }}>
                                <p className="font-bold text-lg lg:text-2xl" style={{ color: s.color }}>{s.value}</p>
                                <p className="text-[#6b7a8d] text-[10px] lg:text-xs">{s.label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Tabs — vertical on lg, horizontal bar on sm */}
                    <nav className="flex lg:flex-col gap-1 px-4 pb-4 overflow-x-auto lg:overflow-visible">
                        {TABS.map(t => (
                            <button key={t.id} onClick={() => setTab(t.id)}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium shrink-0 relative transition-all text-left"
                                style={{
                                    backgroundColor: tab === t.id ? '#fbbf2415' : 'transparent',
                                    color: tab === t.id ? '#fbbf24' : '#6b7a8d',
                                    border: tab === t.id ? '1px solid #fbbf2430' : '1px solid transparent',
                                }}>
                                {t.icon} {t.label}
                                {t.badge ? <span className="ml-auto w-5 h-5 rounded-full text-[9px] flex items-center justify-center font-bold shrink-0"
                                    style={{ backgroundColor: '#dc2626', color: '#fff' }}>{t.badge}</span> : null}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6">

                    {/* MESSAGES */}
                    {tab === 'messages' && (
                        <div className="flex flex-col gap-3 max-w-2xl">
                            {messages.length === 0 && (
                                <div className="text-center py-16">
                                    <p className="text-5xl mb-3">📭</p>
                                    <p className="text-[#6b7a8d]">No support messages yet</p>
                                </div>
                            )}
                            {messages.map(m => (
                                <div key={m.id} className="rounded-2xl overflow-hidden"
                                    style={{ backgroundColor: '#1a2235', border: `1px solid ${m.read ? '#2a3a4a' : '#818cf844'}` }}>
                                    <button className="w-full p-4 text-left flex items-start gap-3"
                                        onClick={() => { setExpandedMsg(expandedMsg === m.id ? null : m.id); markRead(m.id) }}>
                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                                            style={{ backgroundColor: '#818cf822', border: '1px solid #818cf833' }}>
                                            {m.read ? '✉️' : '📩'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="text-white text-sm font-semibold">{m.name}</p>
                                                {!m.read && <span className="w-2 h-2 rounded-full bg-[#818cf8] shrink-0" />}
                                            </div>
                                            <p className="text-[#6b7a8d] text-xs truncate">{m.subject}</p>
                                            <p className="text-[#4a5568] text-[10px] mt-0.5">{new Date(m.ts).toLocaleDateString()}</p>
                                        </div>
                                        <span className="text-[#4a5568] text-sm shrink-0">{expandedMsg === m.id ? '▲' : '▼'}</span>
                                    </button>
                                    {expandedMsg === m.id && (
                                        <div className="px-5 pb-5 border-t" style={{ borderColor: '#2a3a4a' }}>
                                            <p className="text-[#a0aec0] text-sm mt-4 leading-relaxed">{m.body}</p>
                                            <p className="text-[#4a5568] text-xs mt-2">From: {m.email}</p>
                                            <button className="mt-3 px-5 py-2 rounded-xl text-sm font-semibold"
                                                style={{ backgroundColor: '#059669', color: '#fff' }}
                                                onClick={() => window.open(`mailto:${m.email}?subject=Re: ${m.subject}`)}>
                                                ↩ Reply via Email
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* USERS */}
                    {tab === 'users' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl">
                            {users.map(u => (
                                <div key={u.id} className="rounded-2xl p-4 flex items-center gap-3"
                                    style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
                                        style={{ background: u.plan === 'premium' ? 'linear-gradient(135deg,#7c3aed,#2563eb)' : '#1e2a3a' }}>
                                        {u.plan === 'premium' ? '⭐' : '👤'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-white text-sm font-semibold truncate">{u.name}</p>
                                        <p className="text-[#6b7a8d] text-[10px] truncate">{u.email}</p>
                                        <p className="text-[#4a5568] text-[9px] mt-0.5">GPA {u.gpa} · {new Date(u.joined).toLocaleDateString()}</p>
                                    </div>
                                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                                            style={{
                                                backgroundColor: u.plan === 'premium' ? '#fbbf2420' : '#1e2a3a',
                                                color: u.plan === 'premium' ? '#fbbf24' : '#4a5568',
                                                border: `1px solid ${u.plan === 'premium' ? '#fbbf2440' : '#2a3a4a'}`,
                                            }}>{u.plan.toUpperCase()}</span>
                                        <button onClick={() => togglePremium(u.id)}
                                            className="text-[9px] font-semibold px-2 py-0.5 rounded-full transition-all"
                                            style={{
                                                backgroundColor: u.plan === 'premium' ? '#dc262622' : '#05966922',
                                                color: u.plan === 'premium' ? '#f87171' : '#34d399',
                                                border: `1px solid ${u.plan === 'premium' ? '#dc262644' : '#05966944'}`,
                                            }}>{u.plan === 'premium' ? '↓ Downgrade' : '↑ Activate'}</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* PAYMENTS */}
                    {tab === 'payments' && (
                        <div className="flex flex-col gap-3 max-w-2xl">
                            <div className="rounded-2xl p-5 mb-1" style={{ backgroundColor: '#1a2235', border: '1px solid #34d39922' }}>
                                <p className="text-[#6b7a8d] text-xs mb-1">Total Revenue (July 2025)</p>
                                <p className="text-[#34d399] text-4xl font-bold">₦5,000</p>
                                <p className="text-[#6b7a8d] text-xs mt-1">2 successful payments this month</p>
                            </div>
                            {SEED_PAYMENTS.map(p => (
                                <div key={p.id} className="rounded-2xl p-4 flex items-center gap-3"
                                    style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
                                        style={{ backgroundColor: STATUS_COLOR[p.status] + '18', border: `1px solid ${STATUS_COLOR[p.status]}33` }}>
                                        💳
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-white text-sm font-semibold">{p.user}</p>
                                        <p className="text-[#6b7a8d] text-xs">{p.plan}</p>
                                        <p className="text-[#4a5568] text-[10px] mt-0.5">{p.date}</p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="font-bold text-sm" style={{ color: STATUS_COLOR[p.status] }}>{p.amount}</p>
                                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                                            style={{
                                                backgroundColor: STATUS_COLOR[p.status] + '18',
                                                color: STATUS_COLOR[p.status],
                                                border: `1px solid ${STATUS_COLOR[p.status]}33`,
                                            }}>{p.status.toUpperCase()}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
