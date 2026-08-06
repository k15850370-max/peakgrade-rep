import { useState, useRef } from 'react'
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    OAuthProvider,
    signInWithPopup,
    signInWithPhoneNumber,
    type ConfirmationResult,
    RecaptchaVerifier,
    updateProfile,
} from 'firebase/auth'
import { auth } from '../firebase'
import PeakGradeBg from '../components/PeakGradeBg'
import AppIcon from '../components/AppIcon'

/* ── SVG icons ───────────────────────────────────────────── */
function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" width="20" height="20">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
    )
}

function AppleIcon() {
    return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98l-.09.06c-.22.14-2.19 1.28-2.17 3.83.02 3.02 2.65 4.03 2.68 4.04zm-7.46-14.8c.61-.73 1.62-1.28 2.44-1.32.1.97-.28 1.94-.87 2.63-.6.7-1.55 1.25-2.49 1.17-.11-.95.32-1.95.92-2.48z" />
        </svg>
    )
}

function PhoneIcon() {
    return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
        </svg>
    )
}

/* ── Types ───────────────────────────────────────────────── */
type Tab = 'login' | 'register'
type PhoneStep = 'input' | 'otp'

type Country = {
    code: string
    name: string
    dial_code: string
    flag: string
}

const countryList: Country[] = [
    { code: 'NG', name: 'Nigeria', dial_code: '+234', flag: '🇳🇬' },
    { code: 'US', name: 'United States', dial_code: '+1', flag: '🇺🇸' },
    { code: 'GB', name: 'United Kingdom', dial_code: '+44', flag: '🇬🇧' },
    { code: 'CA', name: 'Canada', dial_code: '+1', flag: '🇨🇦' },
]

/* ── Input component ─────────────────────────────────────── */
function AuthInput({ label, type, value, onChange, placeholder, icon }: {
    label: string; type: string; value: string; onChange: (v: string) => void
    placeholder: string; icon: string
}) {
    const [show, setShow] = useState(false)
    const isPass = type === 'password'
    return (
        <div>
            <label className="text-[#6b7a8d] text-[10px] uppercase tracking-wider mb-1.5 block">{label}</label>
            <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base">{icon}</span>
                <input
                    type={isPass && show ? 'text' : type}
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full rounded-xl pl-10 pr-10 py-3.5 text-white text-sm outline-none placeholder:text-[#2a3a4a]"
                    style={{
                        backgroundColor: 'rgba(26,34,53,0.85)',
                        border: '1px solid rgba(42,58,74,0.8)',
                        backdropFilter: 'blur(8px)',
                    }}
                />
                {isPass && (
                    <button
                        type="button"
                        onClick={() => setShow(s => !s)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#4a5568] hover:text-white transition-colors text-xs"
                    >
                        {show ? '🙈' : '👁'}
                    </button>
                )}
            </div>
        </div>
    )
}

/* ── Social button ───────────────────────────────────────── */
function SocialBtn({ onClick, icon, label, disabled }: { onClick: () => void; icon: React.ReactNode; label: string; disabled?: boolean }) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            title={label}
            className="flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl text-[10px] font-medium text-[#a0aec0] hover:text-white transition-all hover:brightness-125 disabled:opacity-40"
            style={{ backgroundColor: 'rgba(26,34,53,0.85)', border: '1px solid rgba(42,58,74,0.8)', backdropFilter: 'blur(8px)', minWidth: 64 }}
        >
            {icon}
            <span className="leading-none">{label}</span>
        </button>
    )
}

/* ── Main component ──────────────────────────────────────── */
export default function AuthScreen() {
    const [tab, setTab] = useState<Tab>('login')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [selectedCountry, setSelectedCountry] = useState<Country>(
        countryList.find(c => c.code === 'NG') ?? countryList[0]
    )
    const [otp, setOtp] = useState('')
    const [phoneStep, setPhoneStep] = useState<PhoneStep>('input')
    const [showPhone, setShowPhone] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const confirmRef = useRef<ConfirmationResult | null>(null)
    const recaptchaRef = useRef<RecaptchaVerifier | null>(null)
    const recaptchaDivRef = useRef<HTMLDivElement>(null)

    const clearMsg = () => { setError(''); setSuccess('') }
    const friendly = (msg: string) => {
        if (msg.includes('invalid-credential') || msg.includes('wrong-password')) return 'Incorrect email or password.'
        if (msg.includes('email-already')) return 'An account with this email already exists.'
        if (msg.includes('user-not-found')) return 'No account found with this email.'
        if (msg.includes('weak-password')) return 'Password must be at least 6 characters.'
        if (msg.includes('invalid-email')) return 'Please enter a valid email address.'
        if (msg.includes('too-many-requests')) return 'Too many attempts. Please try again later.'
        if (msg.includes('network-request-failed')) return 'Network error. Check your connection.'
        if (msg.includes('operation-not-allowed')) return 'This authentication method is not enabled in Firebase. Enable Phone or Apple in the Firebase console.'
        if (msg.includes('billing-not-enabled')) return 'Phone auth requires Firebase billing to be enabled. Enable Blaze or use a test phone number in Firebase Auth.'
        if (msg.includes('app-not-authorized')) return 'This app is not authorized for this auth method. Check Firebase authorized domains.'
        if (msg.includes('invalid-verification-code')) return 'The OTP code is invalid. Please enter the code sent to your phone.'
        if (msg.includes('invalid-verification-id')) return 'The verification session expired. Try sending the OTP again.'
        if (msg.includes('configuration-not-found') || msg.includes('demo-')) return '⚙️ Firebase not configured yet — add your credentials to .env'
        if (msg) return msg.replace('Firebase: ', '').replace(/ \(auth\/.*\)\.?$/, '')
        return 'An unexpected authentication error occurred.'
    }

    /* ── Email / Password ──── */
    const handleEmail = async () => {
        clearMsg(); setLoading(true)
        try {
            if (tab === 'register') {
                const cred = await createUserWithEmailAndPassword(auth, email, password)
                if (name) await updateProfile(cred.user, { displayName: name })
                setSuccess('Account created! Welcome to PeakGrade 🎉')
            } else {
                await signInWithEmailAndPassword(auth, email, password)
                setSuccess('Welcome back! 🚀')
            }
        } catch (e: unknown) {
            console.error('Email auth error:', e)
            const message = (e as { message?: string }).message ?? 'Something went wrong.'
            setError(friendly(message))
        } finally { setLoading(false) }
    }

    /* ── Google ──── */
    const handleGoogle = async () => {
        clearMsg(); setLoading(true)
        try {
            await signInWithPopup(auth, new GoogleAuthProvider())
            setSuccess('Signed in with Google! 🚀')
        } catch (e: unknown) {
            console.error('Google auth error:', e)
            const message = (e as { message?: string }).message ?? ''
            setError(friendly(message))
        } finally { setLoading(false) }
    }

    /* ── Apple ──── */
    const handleApple = async () => {
        clearMsg(); setLoading(true)
        try {
            const provider = new OAuthProvider('apple.com')
            provider.addScope('email'); provider.addScope('name')
            await signInWithPopup(auth, provider)
            setSuccess('Signed in with Apple! 🚀')
        } catch (e: unknown) {
            console.error('Apple auth error:', e)
            const message = (e as { message?: string }).message ?? ''
            setError(friendly(message))
        } finally { setLoading(false) }
    }

    /* ── Phone ──── */
    const initRecaptcha = () => {
        if (!recaptchaRef.current && recaptchaDivRef.current) {
            recaptchaRef.current = new RecaptchaVerifier(auth, recaptchaDivRef.current, {
                size: 'invisible',
                callback: () => { /* reCAPTCHA solved */ },
                'expired-callback': () => { recaptchaRef.current?.clear(); recaptchaRef.current = null },
            })
        }
    }

    const sendOTP = async () => {
        clearMsg(); setLoading(true)
        try {
            initRecaptcha()
            const cleaned = phone.replace(/\D/g, '')
            const formatted = phone.trim().startsWith('+') ? phone.trim() : `${selectedCountry.dial_code}${cleaned}`
            confirmRef.current = await signInWithPhoneNumber(auth, formatted, recaptchaRef.current!)
            setPhoneStep('otp')
            setSuccess(`OTP sent to ${formatted} 📱`)
        } catch (e: unknown) {
            console.error('Phone auth initiate error:', e)
            const message = (e as { message?: string }).message ?? ''
            setError(friendly(message))
        } finally { setLoading(false) }
    }

    const verifyOTP = async () => {
        clearMsg(); setLoading(true)
        try {
            await confirmRef.current!.confirm(otp)
            setSuccess('Phone verified! Welcome 🎉')
        } catch (e: unknown) {
            console.error('Phone auth verify error:', e)
            const message = (e as { message?: string }).message ?? ''
            setError(friendly(message))
        } finally { setLoading(false) }
    }

    const isEmailValid = email.includes('@') && password.length >= 6

    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden px-4 py-3 sm:px-6 sm:py-5">
            <PeakGradeBg dim />

            {/* Card */}
            <div
                className="relative z-10 w-full max-w-md mx-auto my-3 sm:my-5 rounded-[28px] overflow-hidden flex flex-col h-[min(86vh,760px)] max-h-[calc(100vh-1.5rem)]"
                style={{
                    backgroundColor: 'rgba(10,14,24,0.86)',
                    border: '1px solid rgba(42,58,74,0.65)',
                    backdropFilter: 'blur(24px)',
                    boxShadow: '0 28px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(251,191,36,0.07)',
                }}
            >
                {/* Logo strip */}
                <div className="flex flex-col items-center pt-8 pb-5 px-8">
                    <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
                        style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)', boxShadow: '0 8px 24px rgba(124,58,237,0.4)' }}
                    >
                        <AppIcon size={32} variant="square" />
                    </div>
                    <h1 className="text-white font-bold text-2xl tracking-tight">
                        Peak<span style={{ color: '#fbbf24' }}>Grade</span>
                    </h1>
                    <p className="text-[#4a5568] text-xs mt-0.5">Smart GPA &amp; CGPA Tracker for Students</p>
                </div>

                {/* Tab switcher */}
                <div className="mx-6 mb-5 flex rounded-2xl p-1" style={{ backgroundColor: 'rgba(26,34,53,0.7)' }}>
                    {(['login', 'register'] as Tab[]).map(t => (
                        <button
                            key={t}
                            onClick={() => { setTab(t); clearMsg(); setShowPhone(false); setPhoneStep('input') }}
                            className="flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all"
                            style={{
                                backgroundColor: tab === t ? '#fbbf24' : 'transparent',
                                color: tab === t ? '#0a0e18' : '#4a5568',
                            }}
                        >{t === 'login' ? 'Log In' : 'Register'}</button>
                    ))}
                </div>

                <div className="auth-scroll flex-1 min-h-0 overflow-y-auto px-6 pb-8 flex flex-col gap-4">

                    {/* Phone flow */}
                    {showPhone ? (
                        <>
                            {phoneStep === 'input' ? (
                                <>
                                    <div>
                                        <label className="text-[#6b7a8d] text-[10px] uppercase tracking-wider mb-1.5 block">Phone Number</label>
                                        <div className="flex gap-2">
                                            <div className="flex-shrink-0 rounded-xl overflow-hidden border border-white/10" style={{ backgroundColor: 'rgba(26,34,53,0.85)' }}>
                                                <select
                                                    value={selectedCountry.code}
                                                    onChange={e => {
                                                        const country = countryList.find(c => c.code === e.target.value)
                                                        if (country) setSelectedCountry(country)
                                                    }}
                                                    className="h-full min-w-[120px] bg-transparent px-3 py-3 text-sm text-white outline-none"
                                                >
                                                    {countryList.map(country => (
                                                        <option key={country.code} value={country.code}>
                                                            {`${country.flag} ${country.name} ${country.dial_code}`}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="flex-1">
                                                <input
                                                    type="tel"
                                                    inputMode="tel"
                                                    value={phone}
                                                    onChange={e => setPhone(e.target.value)}
                                                    placeholder="800 000 0000"
                                                    className="w-full rounded-xl pl-4 pr-4 py-3.5 text-white text-sm outline-none"
                                                    style={{
                                                        backgroundColor: 'rgba(26,34,53,0.85)',
                                                        border: '1px solid rgba(42,58,74,0.8)',
                                                        backdropFilter: 'blur(8px)',
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div ref={recaptchaDivRef} />
                                    <button onClick={sendOTP} disabled={phone.replace(/\D/g, '').length < 7 || loading}
                                        className="w-full py-3.5 rounded-2xl font-bold text-sm mt-1 disabled:opacity-50 transition-opacity hover:opacity-90"
                                        style={{ background: 'linear-gradient(90deg,#7c3aed,#2563eb)', color: '#fff' }}>
                                        {loading ? 'Sending OTP…' : 'Send OTP'}
                                    </button>
                                </>
                            ) : (
                                <>
                                    <AuthInput label="Enter OTP" type="text"
                                        value={otp} onChange={setOtp} placeholder="6-digit code" icon="🔑" />
                                    <button onClick={verifyOTP} disabled={otp.length < 4 || loading}
                                        className="w-full py-3.5 rounded-2xl font-bold text-sm disabled:opacity-50 transition-opacity hover:opacity-90"
                                        style={{ background: 'linear-gradient(90deg,#059669,#0891b2)', color: '#fff' }}>
                                        {loading ? 'Verifying…' : 'Verify OTP'}
                                    </button>
                                    <button onClick={() => setPhoneStep('input')} className="text-[#6b7a8d] text-xs text-center hover:text-white">
                                        ← Change number
                                    </button>
                                </>
                            )}
                            <button onClick={() => { setShowPhone(false); clearMsg() }}
                                className="text-[#6b7a8d] text-xs text-center hover:text-white">
                                ← Back to email
                            </button>
                        </>
                    ) : (
                        <>
                            {/* Register extra field */}
                            {tab === 'register' && (
                                <AuthInput label="Full Name" type="text" value={name} onChange={setName} placeholder="Joshua Emmanuel" icon="👤" />
                            )}

                            <AuthInput label="Email Address" type="email" value={email} onChange={setEmail} placeholder="joshua@university.edu" icon="✉️" />
                            <AuthInput label="Password" type="password" value={password} onChange={setPassword}
                                placeholder={tab === 'register' ? 'At least 6 characters' : 'Your password'} icon="🔒" />

                            {/* Forgot password */}
                            {tab === 'login' && (
                                <button className="text-[#fbbf24] text-xs text-right -mt-2 hover:opacity-80 transition-opacity">
                                    Forgot password?
                                </button>
                            )}

                            {/* CTA */}
                            <button
                                onClick={handleEmail}
                                disabled={!isEmailValid || loading}
                                className="w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 mt-1 disabled:opacity-50 transition-all hover:opacity-90"
                                style={{ background: 'linear-gradient(90deg,#7c3aed,#2563eb)', color: '#fff' }}
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2">
                                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
                                        {tab === 'login' ? 'Logging in…' : 'Creating account…'}
                                    </span>
                                ) : tab === 'login' ? '→ Log In' : '→ Create Account'}
                            </button>

                            {/* Divider */}
                            <div className="flex items-center gap-3 my-1">
                                <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(42,58,74,0.6)' }} />
                                <span className="text-[#2a3a4a] text-xs">or continue with</span>
                                <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(42,58,74,0.6)' }} />
                            </div>

                            {/* Social icons row */}
                            <div className="flex gap-3">
                                <SocialBtn onClick={handleGoogle} label="Google" icon={<GoogleIcon />} disabled={loading} />
                                <SocialBtn onClick={handleApple} label="Apple" icon={<AppleIcon />} disabled={loading} />
                                <SocialBtn onClick={() => { clearMsg(); setShowPhone(true) }} label="Phone" icon={<PhoneIcon />} disabled={loading} />
                            </div>
                            <p className="text-[#6b7a8d] text-[11px] leading-snug mt-2">
                                Note: Google login works without extra developer setup. Phone login needs Firebase Phone auth enabled and either billing or a Firebase test number. Apple login also requires Firebase Apple provider setup and Apple Developer credentials.
                            </p>
                        </>
                    )}

                    {/* Error / success messages */}
                    {error && (
                        <div className="rounded-xl px-4 py-3 text-sm flex items-start gap-2"
                            style={{ backgroundColor: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.3)', color: '#f87171' }}>
                            <span className="shrink-0 mt-0.5">⚠</span> {error}
                        </div>
                    )}
                    {success && (
                        <div className="rounded-xl px-4 py-3 text-sm flex items-start gap-2"
                            style={{ backgroundColor: 'rgba(5,150,105,0.12)', border: '1px solid rgba(5,150,105,0.3)', color: '#34d399' }}>
                            <span className="shrink-0 mt-0.5">✓</span> {success}
                        </div>
                    )}

                    {/* Terms */}
                    <p className="text-[#2a3a4a] text-[10px] text-center leading-relaxed">
                        By continuing you agree to our{' '}
                        <span className="text-[#fbbf24] cursor-pointer hover:opacity-80">Terms of Service</span>{' '}
                        and{' '}
                        <span className="text-[#fbbf24] cursor-pointer hover:opacity-80">Privacy Policy</span>
                    </p>
                </div>
            </div>

            <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 0.8s linear infinite; }
        .auth-scroll { scrollbar-width: none; -ms-overflow-style: none; }
        .auth-scroll::-webkit-scrollbar { display: none; }
      `}</style>
        </div>
    )
}
