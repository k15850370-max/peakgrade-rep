import { updateProfile, type User } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import { saveProfileName } from './profileName'

type StoredCourse = { name: string; units: number; grade: string }

type GpaRecord = {
    courses: StoredCourse[]
    gpa: number
}

export interface ProfileData {
    name: string
    email: string
    phone: string | null
    university: string | null
    department: string | null
    level: string | null
    matric: string | null
    latestSemester: string | null
    currentGpa: number | null
    cgpa: number | null
    gpaRecords: Record<string, GpaRecord>
    tools: string[]
    progress: {
        completedSteps: number
        totalSteps: number
        percent: number
        lastUpdated: string | null
    }
    statistics: {
        toolsUsed: number
        profileCompletion: number
        profileStatus: string
    }
}

const STORAGE_PREFIX = 'peakgrade.profileData.'

function getStorageKey(uid?: string | null) {
    return uid ? `${STORAGE_PREFIX}${uid}` : `${STORAGE_PREFIX}default`
}

function sanitizeText(value?: string | null) {
    return value?.trim() || ''
}

function nullableText(value?: string | null) {
    const cleaned = sanitizeText(value)
    return cleaned ? cleaned : null
}

const GRADE_POINTS: Record<string, number> = {
    A: 4.0, 'A-': 3.7, 'B+': 3.3, B: 3.0, 'B-': 2.7,
    'C+': 2.3, C: 2.0, 'C-': 1.7, D: 1.0, F: 0.0,
}

function calculateGpa(courses: StoredCourse[]) {
    const totalPoints = courses.reduce((sum, course) => sum + course.units * (GRADE_POINTS[course.grade] ?? 0), 0)
    const totalUnits = courses.reduce((sum, course) => sum + course.units, 0)
    return totalUnits > 0 ? totalPoints / totalUnits : 0
}

function calculateCgpa(records: Record<string, GpaRecord>) {
    const allCourses = Object.values(records).flatMap(record => record.courses)
    const totalPoints = allCourses.reduce((sum, course) => sum + course.units * (GRADE_POINTS[course.grade] ?? 0), 0)
    const totalUnits = allCourses.reduce((sum, course) => sum + course.units, 0)
    return totalUnits > 0 ? totalPoints / totalUnits : null
}

function getProfileDoc(uid: string) {
    return doc(db, 'profiles', uid)
}

async function fetchRemoteProfile(uid: string) {
    try {
        const snapshot = await getDoc(getProfileDoc(uid))
        return snapshot.exists() ? (snapshot.data() as Partial<ProfileData>) : null
    } catch {
        return null
    }
}

function hasValue(value: unknown) {
    return typeof value === 'string' ? value.trim().length > 0 : value != null
}

function chooseLatestProgress(a?: ProfileData['progress'], b?: ProfileData['progress']) {
    if (!a) return b || { completedSteps: 0, totalSteps: 7, percent: 0, lastUpdated: null }
    if (!b) return a
    if (!a.lastUpdated) return b
    if (!b.lastUpdated) return a
    return new Date(a.lastUpdated) >= new Date(b.lastUpdated) ? a : b
}

async function persistProfileData(uid: string | null | undefined, nextProfile: ProfileData) {
    if (typeof window !== 'undefined') {
        try {
            window.localStorage.setItem(getStorageKey(uid), JSON.stringify(nextProfile))
            window.dispatchEvent(new Event('peakgrade-profile-updated'))
        } catch {
            // ignore storage write errors
        }
    }

    if (!uid || auth.currentUser?.uid !== uid) {
        return
    }

    if (nextProfile.name) {
        try {
            await updateProfile(auth.currentUser, { displayName: nextProfile.name })
            await saveProfileName(uid, nextProfile.name)
        } catch {
            // ignore Firebase profile update errors
        }
    }

    try {
        await setDoc(getProfileDoc(uid), nextProfile, { merge: true })
    } catch {
        // ignore Firestore write errors
    }
}

function buildProgress(profile: ProfileData) {
    const filledFields = [profile.name, profile.email, profile.phone, profile.university, profile.department, profile.level, profile.matric]
        .filter(Boolean)
        .length

    const percent = Math.round((filledFields / 7) * 100)

    return {
        completedSteps: filledFields,
        totalSteps: 7,
        percent,
        lastUpdated: profile.progress?.lastUpdated || null,
    }
}

function buildStatistics(profile: ProfileData) {
    return {
        toolsUsed: profile.tools.length,
        profileCompletion: profile.progress.percent,
        profileStatus: profile.progress.percent >= 100 ? 'Profile ready' : profile.progress.percent >= 60 ? 'Almost ready' : 'Needs a few updates',
    }
}

function normalizeProfile(data: Partial<ProfileData> | null | undefined, _uid?: string | null, fallbackName = 'User', fallbackEmail = ''): ProfileData {
    const name = sanitizeText(data?.name || fallbackName) || 'User'
    const email = sanitizeText(data?.email || fallbackEmail)
    const tools = Array.isArray(data?.tools) ? data.tools.filter((item): item is string => Boolean(item && typeof item === 'string')) : []

    const gpaRecords = typeof data?.gpaRecords === 'object' && data?.gpaRecords !== null
        ? (data.gpaRecords as Record<string, GpaRecord>)
        : {}

    const latestSemester = sanitizeText(data?.latestSemester) || Object.keys(gpaRecords)[0] || null
    const currentGpa = latestSemester && gpaRecords[latestSemester] ? calculateGpa(gpaRecords[latestSemester].courses) : null
    const cgpa = calculateCgpa(gpaRecords)

    const profile: ProfileData = {
        name,
        email,
        phone: nullableText(data?.phone),
        university: nullableText(data?.university),
        department: nullableText(data?.department),
        level: nullableText(data?.level),
        matric: nullableText(data?.matric),
        latestSemester,
        currentGpa,
        cgpa,
        gpaRecords,
        tools,
        progress: {
            completedSteps: 0,
            totalSteps: 7,
            percent: 0,
            lastUpdated: data?.progress?.lastUpdated || null,
        },
        statistics: {
            toolsUsed: 0,
            profileCompletion: 0,
            profileStatus: 'Needs a few updates',
        },
    }

    profile.progress = buildProgress(profile)
    profile.statistics = buildStatistics(profile)
    return profile
}

export function getProfileData(uid?: string | null, fallbackName = 'User', fallbackEmail = ''): ProfileData {
    if (typeof window === 'undefined') {
        return normalizeProfile(null, uid, fallbackName, fallbackEmail)
    }

    try {
        const stored = window.localStorage.getItem(getStorageKey(uid))
        if (!stored) {
            return normalizeProfile(null, uid, fallbackName, fallbackEmail)
        }

        const parsed = JSON.parse(stored) as Partial<ProfileData> | null
        return normalizeProfile(parsed, uid, fallbackName, fallbackEmail)
    } catch {
        return normalizeProfile(null, uid, fallbackName, fallbackEmail)
    }
}

export async function saveProfileData(uid: string | null | undefined, updates: Partial<ProfileData> = {}, fallbackName = 'User', fallbackEmail = '') {
    const current = getProfileData(uid, fallbackName, fallbackEmail)
    const merged: Partial<ProfileData> = {
        ...current,
        ...updates,
        gpaRecords: {
            ...current.gpaRecords,
            ...(updates.gpaRecords || {}),
        },
        latestSemester: sanitizeText(updates.latestSemester) || current.latestSemester,
        progress: {
            ...current.progress,
            ...updates.progress,
            lastUpdated: new Date().toISOString(),
        },
    }

    const nextProfile = normalizeProfile(merged, uid, fallbackName, fallbackEmail)
    await persistProfileData(uid, nextProfile)
    return nextProfile
}

export async function saveGpaRecord(uid: string | null | undefined, semester: string, courses: StoredCourse[], fallbackName = 'User', fallbackEmail = '') {
    const current = getProfileData(uid, fallbackName, fallbackEmail)
    const gpa = calculateGpa(courses)
    const nextProfile = await saveProfileData(uid, {
        latestSemester: semester,
        gpaRecords: {
            ...current.gpaRecords,
            [semester]: { gpa, courses },
        },
    }, fallbackName, fallbackEmail)

    return nextProfile
}

export async function initializeProfileFromAuth(user: User | null) {
    const fallbackName = user?.displayName?.trim() || user?.email?.split('@')[0]?.trim() || 'User'
    const fallbackEmail = user?.email?.trim() || ''
    const local = getProfileData(user?.uid, fallbackName, fallbackEmail)
    const remote = user?.uid ? await fetchRemoteProfile(user.uid) : null

    const mergedSource = {
        ...(remote || {}),
        ...(local || {}),
        gpaRecords: {
            ...(remote?.gpaRecords || {}),
            ...(local.gpaRecords || {}),
        },
    } as Partial<ProfileData>

    const nextProfile = normalizeProfile({
        ...mergedSource,
        name: sanitizeText(mergedSource.name) || fallbackName,
        email: sanitizeText(mergedSource.email) || fallbackEmail,
    }, user?.uid, fallbackName, fallbackEmail)

    await persistProfileData(user?.uid, nextProfile)
    return nextProfile
}

export async function recordToolUsage(uid: string | null | undefined, toolId?: string, toolLabel?: string) {
    const current = getProfileData(uid)
    const nextTools = Array.from(new Set([...(current.tools || []), toolId || toolLabel || 'tool']))
    return saveProfileData(uid, { tools: nextTools })
}
