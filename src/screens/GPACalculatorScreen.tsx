import { useEffect, useState } from 'react'
import { addHistoryEntry } from '../history'
import { getProfileData, saveGpaRecord } from '../profileData'
import { useAuth } from '../context/AuthContext'

const GRADE_POINTS: Record<string, number> = {
  A: 4.0, 'A-': 3.7, 'B+': 3.3, B: 3.0, 'B-': 2.7,
  'C+': 2.3, C: 2.0, 'C-': 1.7, D: 1.0, F: 0.0,
}
const GRADES = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F']

interface Course { name: string; units: number; grade: string }
const defaultCourses: Course[] = [
  { name: 'Mathematics', units: 4, grade: 'A' },
  { name: 'Physics', units: 3, grade: 'B+' },
  { name: 'Chemistry', units: 3, grade: 'A-' },
  { name: 'Computer Science', units: 4, grade: 'A' },
  { name: 'English', units: 2, grade: 'B' },
  { name: 'Use of Library', units: 1, grade: 'A' },
]

export default function GPACalculatorScreen() {
  const { user } = useAuth()
  const [semester, setSemester] = useState('2024/2025 – Semester 1')
  const [courses, setCourses] = useState<Course[]>(defaultCourses)
  const [loadedSemester, setLoadedSemester] = useState(false)

  const gpa = (() => {
    const pts = courses.reduce((s, c) => s + c.units * (GRADE_POINTS[c.grade] ?? 0), 0)
    const units = courses.reduce((s, c) => s + c.units, 0)
    return units > 0 ? pts / units : 0
  })()

  const update = (i: number, field: keyof Course, val: string | number) =>
    setCourses(p => p.map((c, idx) => idx === i ? { ...c, [field]: val } : c))

  const addCourse = () => setCourses(p => [...p, { name: 'New Course', units: 3, grade: 'B' }])
  const remove = (i: number) => setCourses(p => p.filter((_, idx) => idx !== i))

  const gpaLabel = gpa >= 3.7 ? 'Excellent! Keep it up 🚀' : gpa >= 3.0 ? 'Good work! Keep pushing 💪' : 'Keep striving for more! 📚'

  useEffect(() => {
    const timer = window.setTimeout(() => {
      addHistoryEntry({
        type: 'GPA Calculation',
        result: gpa.toFixed(2),
        semester,
        courses: courses.length,
        icon: '🧮',
        color: '#818cf8',
        description: `${courses.length} course${courses.length === 1 ? '' : 's'} tracked`,
      })
    }, 600)

    return () => window.clearTimeout(timer)
  }, [gpa, semester, courses.length])

  useEffect(() => {
    if (!user) return

    const savedProfile = getProfileData(user.uid, user.displayName ?? 'User', user.email ?? '')
    const savedRecord = savedProfile.gpaRecords[semester]

    if (savedRecord) {
      setCourses(savedRecord.courses)
    } else if (!loadedSemester) {
      setCourses(defaultCourses)
    }

    setLoadedSemester(true)
  }, [semester, user])

  useEffect(() => {
    if (!user || !loadedSemester) return
    const timer = window.setTimeout(() => {
      void saveGpaRecord(user.uid, semester, courses)
    }, 500)

    return () => window.clearTimeout(timer)
  }, [courses, semester, user, loadedSemester])

  return (
    <div className="flex flex-col lg:flex-row gap-6 px-4 sm:px-6 py-6 h-full overflow-y-auto lg:overflow-hidden">

      {/* Left / top — course table */}
      <div className="flex-1 flex flex-col gap-4 lg:overflow-y-auto">

        {/* Semester selector */}
        <div>
          <p className="text-[#a0aec0] text-xs mb-1.5">Semester</p>
          <div className="relative">
            <select
              value={semester}
              onChange={e => setSemester(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-white text-sm appearance-none pr-8 outline-none"
              style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}
            >
              {['2024/2025 – Semester 1', '2024/2025 – Semester 2', '2023/2024 – Semester 1', '2023/2024 – Semester 2'].map(s => <option key={s}>{s}</option>)}
            </select>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7a8d] pointer-events-none">▾</span>
          </div>
        </div>

        {/* Table header */}
        <div className="grid grid-cols-[1fr_52px_90px_28px] gap-2">
          <span className="text-[#6b7a8d] text-xs">Course</span>
          <span className="text-[#6b7a8d] text-xs">Units</span>
          <span className="text-[#6b7a8d] text-xs">Grade</span>
          <span />
        </div>

        {/* Rows */}
        <div className="flex flex-col gap-2">
          {courses.map((course, i) => (
            <div key={i} className="grid grid-cols-[1fr_52px_90px_28px] gap-2 items-center">
              <input
                value={course.name}
                onChange={e => update(i, 'name', e.target.value)}
                className="rounded-xl px-3 py-2.5 text-white text-sm outline-none w-full"
                style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}
              />
              <input
                type="number" min={1} max={6}
                value={course.units}
                onChange={e => update(i, 'units', Number(e.target.value))}
                className="rounded-xl px-2 py-2.5 text-white text-sm text-center outline-none w-full"
                style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}
              />
              <select
                value={course.grade}
                onChange={e => update(i, 'grade', e.target.value)}
                className="rounded-xl px-2 py-2.5 text-white text-sm appearance-none outline-none w-full"
                style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}
              >
                {GRADES.map(g => <option key={g}>{g}</option>)}
              </select>
              <button onClick={() => remove(i)} className="text-[#6b7a8d] hover:text-red-400 text-sm text-center transition-colors">✕</button>
            </div>
          ))}
        </div>

        {/* Add course */}
        <button
          onClick={addCourse}
          className="w-full rounded-xl py-3 text-[#fbbf24] text-sm font-medium flex items-center justify-center gap-2 transition-opacity hover:opacity-80"
          style={{ backgroundColor: '#fbbf2410', border: '1px dashed #fbbf2444' }}
        >
          ＋ Add Course
        </button>
      </div>

      {/* Right / bottom — result panel */}
      <div className="lg:w-64 flex flex-col gap-4 shrink-0">
        <div className="rounded-2xl p-6 text-center" style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
          <p className="text-[#a0aec0] text-sm mb-2">Your GPA</p>
          <p className="text-[#fbbf24] text-6xl font-bold">{gpa.toFixed(2)}</p>
          <p className="text-[#a0aec0] text-sm mt-3">{gpaLabel}</p>
        </div>

        {/* Per-course breakdown */}
        <div className="rounded-2xl p-4" style={{ backgroundColor: '#1a2235', border: '1px solid #2a3a4a' }}>
          <p className="text-[#6b7a8d] text-xs uppercase tracking-widest mb-3 font-semibold">Breakdown</p>
          <div className="flex flex-col gap-2">
            {courses.map((c, i) => {
              const pts = GRADE_POINTS[c.grade] ?? 0
              const pct = (pts / 4) * 100
              return (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="text-[#a0aec0] truncate max-w-[120px]">{c.name}</span>
                    <span style={{ color: pts >= 3.7 ? '#34d399' : pts >= 2.7 ? '#fbbf24' : '#f87171' }}>{c.grade}</span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ backgroundColor: '#2a3a4a' }}>
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: pts >= 3.7 ? '#34d399' : pts >= 2.7 ? '#fbbf24' : '#f87171' }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
