import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { type User, onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'
import { initializeProfileFromAuth } from '../profileData'
import { saveProfileName } from '../profileName'

interface AuthContextValue {
    user: User | null
    loading: boolean
}

const AuthContext = createContext<AuthContextValue>({ user: null, loading: true })

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async u => {
            setUser(u)
            const fallbackName = u?.displayName?.trim() || u?.email?.split('@')[0]?.trim() || 'User'
            saveProfileName(u?.uid, fallbackName)
            if (u) {
                await initializeProfileFromAuth(u)
            }
            setLoading(false)
        })
        return unsub
    }, [])

    return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
