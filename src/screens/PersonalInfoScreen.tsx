import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getProfileData, saveProfileData } from '../profileData'
import { getResolvedProfileName } from '../profileName'

interface Field { label: string; key: string; type?: string; icon: string }

const FIELDS: Field[] = [
    { label: 'Full Name', key: 'name', icon: '👤' },
    { label: 'Email Address', key: 'email', type: 'email', icon: '✉️' },
    { label: 'Phone Number', key: 'phone', type: 'tel', icon: '📞' },
    { label: 'University', key: 'university', icon: '🏛️' },
    { label: 'Department', key: 'department', icon: '📚' },
    { label: 'Level / Year', key: 'level', icon: '🎓' },
    { label: 'Matric Number', key: 'matric', icon: '🪪' },
]

const DEFAULT: Record<string, string> = {
    name: '', email: '',
    phone: '', university: '',
    department: '', level: '', matric: '',
}

export default function PersonalInfoScreen() {
    const { user } = useAuth()
    const [fields, setFields] = useState<Record<string, string>>(DEFAULT)
    const [editing, setEditing] = useState(false)
    const [saved, setSaved] = useState(false)
    const profileName = getResolvedProfileName(user, 'User')

    useEffect(() => {
        if (!user) return
        const profile = getProfileData(user.uid, profileName, user.email || '')
        setFields({
            name: profile.name || profileName,
            email: profile.email || user.email || '',
            phone: profile.phone || '',
            university: profile.university || '',
            department: profile.department || '',
            level: profile.level || '',
            matric: profile.matric || '',
        })
    }, [profileName, user])

    const handleSave = async () => {
        if (!user) return
        const nextProfile = await saveProfileData(user.uid, {
            name: fields.name || profileName,
            email: fields.email || user.email || '',
            phone: fields.phone || null,
            university: fields.university || null,
            department: fields.department || null,
            level: fields.level || null,
            matric: fields.matric || null,
        }, profileName, user.email || '')
        setFields({
            name: nextProfile.name || profileName,
            email: nextProfile.email || user.email || '',
            phone: nextProfile.phone || '',
            university: nextProfile.university || '',
            department: nextProfile.department || '',
            level: nextProfile.level || '',
            matric: nextProfile.matric || '',
        })
        setEditing(false)
        setSaved(true)
        window.setTimeout(() => setSaved(false), 2000)
    }

    return (
        <div className="flex flex-col lg:flex-row gap-6 px-4 sm:px-6 py-6 h-full overflow-y-auto">

            {/* Avatar column */}
            <div className="flex flex-col items-center lg:items-start gap-4 lg:w-56 shrink-0">
                <div
                    className="w-24 h-24 lg:w-32 lg:h-32 rounded-3xl flex items-center justify-center text-5xl"
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)', boxShadow: '0 0 0 4px #7c3aed33' }}
                >👤</div>
                <div
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                    style={{ backgroundColor: '#fbbf2418', border: '1px solid #fbbf2440', color: '#fbbf24' }}
                >★ Beginner Scholar</div>
                <button
                    onClick={() => setEditing(e => !e)}
                    className="px-5 py-2 rounded-xl text-sm font-semibold transition-all w-full lg:w-auto text-center"
                    style={{
                        backgroundColor: editing ? '#7c3aed22' : '#1a2235',
                        border: `1px solid ${editing ? '#7c3aed' : '#2a3a4a'}`,
                        color: editing ? '#a78bfa' : '#6b7a8d',
                    }}
                >{editing ? '✕ Cancel' : '✎ Edit Profile'}</button>

                {editing && (
                    <button onClick={handleSave}
                        className="px-5 py-2 rounded-xl font-bold text-sm w-full lg:w-auto text-center transition-opacity hover:opacity-90"
                        style={{ background: 'linear-gradient(90deg,#7c3aed,#2563eb)', color: '#fff' }}
                    >{saved ? '✓ Saved!' : 'Save Changes'}</button>
                )}
            </div>

            {/* Fields grid */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
                {FIELDS.map(f => (
                    <div key={f.key} className={f.key === 'university' ? 'sm:col-span-2' : ''}>
                        <p className="text-[#6b7a8d] text-[10px] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <span>{f.icon}</span> {f.label}
                        </p>
                        {editing ? (
                            <input type={f.type ?? 'text'} value={fields[f.key] ?? ''}
                                onChange={e => setFields(p => ({ ...p, [f.key]: e.target.value }))}
                                className="w-full rounded-xl px-4 py-3 text-white text-sm outline-none"
                                style={{ backgroundColor: '#1a2235', border: '1px solid #818cf8' }} />
                        ) : (
                            <div className="w-full rounded-xl px-4 py-3 text-white text-sm"
                                style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
                                {fields[f.key] || '—'}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
