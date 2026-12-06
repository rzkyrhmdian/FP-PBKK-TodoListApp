export interface TodoItemData {
  id: string
  title: string
  description?: string | null
  completed: boolean
  imagePath?: string | null
  dueDate?: string | null
  priority: string
  category?: string | null
  isPublic: boolean
  reminderSent?: boolean
  userId: string
  user?: {
    id: string
    username: string
    name?: string | null
    email?: string
  }
  createdAt: string
  updatedAt: string
}

export interface UserSummary {
  id: string
  username: string
  email: string
  name?: string | null
  publicTodoCount?: number
}

export const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
]

export const MONTH_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
]

export const DAY_NAMES_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
]

export const USER_GRADIENTS = [
  "from-indigo-500 to-violet-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-sky-500 to-blue-600",
]

export function toDateKey(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0")
  const d = String(day).padStart(2, "0")
  return `${year}-${m}-${d}`
}

export function getTodayDateKey(): string {
  const now = new Date()
  return toDateKey(now.getFullYear(), now.getMonth(), now.getDate())
}

export function extractDateKey(dateStr?: string | null): string {
  if (!dateStr) return ""
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr
  }
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) {
    return dateStr.slice(0, 10)
  }
  return toDateKey(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
}

/**
 * Mengonversi YYYY-MM-DD menjadi ISO string tengah hari WIB (05:00 UTC)
 * agar tidak bergeser hari antara UTC dan UTC+7.
 */
export function dateKeyToIso(dateKey?: string): string | undefined {
  if (!dateKey || !dateKey.trim()) return undefined
  if (dateKey.includes("T")) return dateKey
  return `${dateKey}T05:00:00.000Z`
}

export function formatDate(dateStr?: string | null): string {
  const key = extractDateKey(dateStr)
  if (!key) return "Tanpa tenggat"
  try {
    const [year, month, day] = key.split("-").map(Number)
    if (!year || !month || !day) return key
    return `${day} ${MONTH_SHORT_ID[month - 1]} ${year}`
  } catch {
    return key
  }
}

export function formatFullIndonesianDate(dateStr?: string | null): string {
  const key = extractDateKey(dateStr)
  if (!key) return ""
  try {
    const [year, month, day] = key.split("-").map(Number)
    const dateObj = new Date(year, month - 1, day)
    const dayName = DAY_NAMES_ID[dateObj.getDay()]
    return `${dayName}, ${day} ${MONTH_SHORT_ID[month - 1]} ${year}`
  } catch {
    return key
  }
}

export function normalizePriority(priority?: string | null): "low" | "medium" | "high" {
  const p = (priority || "").toLowerCase()
  if (p === "high" || p === "tinggi") return "high"
  if (p === "low" || p === "rendah") return "low"
  return "medium"
}

export function getPriorityLabel(priority?: string | null): "Tinggi" | "Sedang" | "Rendah" {
  switch (normalizePriority(priority)) {
    case "high":
      return "Tinggi"
    case "low":
      return "Rendah"
    default:
      return "Sedang"
  }
}

export function getPriorityStyle(priority?: string | null): string {
  switch (normalizePriority(priority)) {
    case "high":
      return "bg-rose-50 text-rose-700 border-rose-200/80"
    case "medium":
      return "bg-amber-50 text-amber-700 border-amber-200/80"
    case "low":
      return "bg-emerald-50 text-emerald-700 border-emerald-200/80"
    default:
      return "bg-slate-100 text-slate-700 border-slate-200"
  }
}

export function getUserInitials(name?: string | null, username?: string | null): string {
  const source = (name || username || "U").trim()
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export function getUserGradient(seed?: string): string {
  if (!seed) return USER_GRADIENTS[0]
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return USER_GRADIENTS[hash % USER_GRADIENTS.length]
}
