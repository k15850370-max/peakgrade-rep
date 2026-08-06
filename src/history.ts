export interface HistoryEntry {
    id: string
    date: string
    type: string
    result: string
    semester: string
    courses: number | null
    icon: string
    color: string
    description?: string
}

const STORAGE_KEY = 'peakgrade.history.v1'
const MAX_ENTRIES = 40

function emitHistoryChanged() {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('peakgrade-history-updated'))
    }
}

function readHistory(): HistoryEntry[] {
    if (typeof window === 'undefined') return []

    try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        if (!stored) return []

        const parsed = JSON.parse(stored)
        if (!Array.isArray(parsed)) return []

        return parsed.filter((item): item is HistoryEntry => Boolean(item && typeof item === 'object' && 'id' in item))
    } catch {
        return []
    }
}

function writeHistory(entries: HistoryEntry[]) {
    if (typeof window === 'undefined') return

    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    } catch {
        // ignore storage write errors
    }

    emitHistoryChanged()
}

export function getHistoryEntries() {
    return readHistory()
}

export function addHistoryEntry(entry: Omit<HistoryEntry, 'id' | 'date'> & { date?: string }) {
    const nextEntry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        date: entry.date ?? new Date().toLocaleString(),
        type: entry.type,
        result: entry.result,
        semester: entry.semester,
        courses: entry.courses ?? null,
        icon: entry.icon,
        color: entry.color,
        description: entry.description,
    }

    const nextEntries = [nextEntry, ...readHistory()].slice(0, MAX_ENTRIES)
    writeHistory(nextEntries)
    return nextEntries
}

export function clearHistoryEntries() {
    writeHistory([])
}