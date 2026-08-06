import { updateProfile, type User } from 'firebase/auth'
import { auth } from './firebase'

const STORAGE_PREFIX = 'peakgrade.profileName.'

function getStorageKey(uid?: string | null) {
    return uid ? `${STORAGE_PREFIX}${uid}` : `${STORAGE_PREFIX}default`
}

export function getStoredProfileName(uid?: string | null) {
    if (typeof window === 'undefined') return ''

    try {
        return window.localStorage.getItem(getStorageKey(uid))?.trim() || ''
    } catch {
        return ''
    }
}

export async function saveProfileName(uid: string | null | undefined, name: string) {
    const trimmed = name.trim()
    if (!trimmed || typeof window === 'undefined') return

    try {
        window.localStorage.setItem(getStorageKey(uid), trimmed)
    } catch {
        // ignore storage errors
    }

    try {
        if (auth.currentUser?.uid === uid && auth.currentUser) {
            await updateProfile(auth.currentUser, { displayName: trimmed })
        }
    } catch {
        // ignore Firebase profile update errors
    }
}

export function getResolvedProfileName(user: User | null, fallback = 'User') {
    const fromAuth = user?.displayName?.trim()
    if (fromAuth) {
        void saveProfileName(user?.uid, fromAuth)
        return fromAuth
    }

    const fromStorage = getStoredProfileName(user?.uid)
    if (fromStorage) return fromStorage

    const fromEmail = user?.email?.split('@')[0]?.trim()
    if (fromEmail) return fromEmail

    return fallback
}
