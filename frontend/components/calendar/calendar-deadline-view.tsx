"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"
import { apiClient } from "@/lib/api-client"
import {
  MONTH_NAMES_ID,
  TodoItemData,
  extractDateKey,
  formatFullIndonesianDate,
  getPriorityLabel,
  getPriorityStyle,
  getTodayDateKey,
  normalizePriority,
  toDateKey,
} from "@/lib/todo-utils"

interface CalendarDeadlineViewProps {
  refreshSignal: number
  onToggleTodo: (id: string) => Promise<void>
  onEditTodo: (todo: TodoItemData) => void
  onDeleteTodo: (todo: TodoItemData) => void
  onCreateForDate: (dateKey: string) => void
}

export function CalendarDeadlineView({
  refreshSignal,
  onToggleTodo,
  onEditTodo,
  onDeleteTodo,
  onCreateForDate,
}: CalendarDeadlineViewProps) {
  const todayKey = useMemo(() => getTodayDateKey(), [])
  const initialDate = useMemo(() => new Date(), [])

  const [viewYear, setViewYear] = useState(initialDate.getFullYear())
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth())
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [monthTodos, setMonthTodos] = useState<TodoItemData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Ambil rentang tanggal dengan padding +-7 hari agar sel leading/trailing bulan ikut terisi
  const loadMonthTodos = useCallback(async () => {
    try {
      setIsLoading(true)
      const rangeStart = new Date(viewYear, viewMonth, 1 - 7)
      const rangeEnd = new Date(viewYear, viewMonth + 1, 7)

      const startDate = toDateKey(
        rangeStart.getFullYear(),
        rangeStart.getMonth(),
        rangeStart.getDate()
      )
      const endDate = toDateKey(
        rangeEnd.getFullYear(),
        rangeEnd.getMonth(),
        rangeEnd.getDate()
      )

      const res = await apiClient.getTodos({
        startDate,
        endDate,
        sortBy: "dueDate",
        sortOrder: "asc",
        limit: 200,
      })

      setMonthTodos(res.data || [])
    } catch (err) {
      console.error("Failed loading calendar todos:", err)
    } finally {
      setIsLoading(false)
    }
  }, [viewYear, viewMonth])

  useEffect(() => {
    loadMonthTodos()
  }, [loadMonthTodos, refreshSignal])

  // Kelompokkan todo berdasarkan tanggal jatuh tempo (YYYY-MM-DD)
  const todosByDate = useMemo(() => {
    const map: Record<string, TodoItemData[]> = {}
    monthTodos.forEach((todo) => {
      const key = extractDateKey(todo.dueDate)
      if (!key) return
      if (!map[key]) map[key] = []
      map[key].push(todo)
    })
    return map
  }, [monthTodos])

  // Bangun grid kalender (mulai Senin)
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1)
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate()

    const cells: Array<{
      day: number
      month: number
      year: number
      dateKey: string
      isCurrentMonth: boolean
    }> = []

    const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1
    const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear
    for (let i = startOffset - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i
      cells.push({
        day,
        month: prevMonth,
        year: prevYear,
        dateKey: toDateKey(prevYear, prevMonth, day),
        isCurrentMonth: false,
      })
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        day,
        month: viewMonth,
        year: viewYear,
        dateKey: toDateKey(viewYear, viewMonth, day),
        isCurrentMonth: true,
      })
    }

    const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1
    const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear
    const remainder = cells.length % 7
    const trailingCount = remainder === 0 ? 0 : 7 - remainder
    for (let day = 1; day <= trailingCount; day++) {
      cells.push({
        day,
        month: nextMonth,
        year: nextYear,
        dateKey: toDateKey(nextYear, nextMonth, day),
        isCurrentMonth: false,
      })
    }

    return cells
  }, [viewYear, viewMonth])

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const handleJumpToday = () => {
    const now = new Date()
    setViewYear(now.getFullYear())
    setViewMonth(now.getMonth())
    setSelectedDate(getTodayDateKey())
  }

  const handleSelectCell = (cell: {
    dateKey: string
    isCurrentMonth: boolean
    year: number
    month: number
  }) => {
    setSelectedDate(cell.dateKey)
    if (!cell.isCurrentMonth) {
      setViewYear(cell.year)
      setViewMonth(cell.month)
    }
  }

  const getIndicatorDots = (dateKey: string) => {
    const items = todosByDate[dateKey] || []
    if (items.length === 0) return []
    const dots: Array<{ key: string; color: string; label: string }> = []
    if (items.some((t) => normalizePriority(t.priority) === "high")) {
      dots.push({ key: "tinggi", color: "bg-rose-500", label: "Tinggi" })
    }
    if (items.some((t) => normalizePriority(t.priority) === "medium")) {
      dots.push({ key: "sedang", color: "bg-amber-500", label: "Sedang" })
    }
    if (items.some((t) => t.isPublic)) {
      dots.push({ key: "publik", color: "bg-blue-500", label: "Publik" })
    }
    if (items.some((t) => normalizePriority(t.priority) === "low")) {
      dots.push({ key: "rendah", color: "bg-emerald-500", label: "Rendah" })
    }
    return dots
  }

  const selectedTodos = todosByDate[selectedDate] || []
  const weekdays = ["SEN", "SEL", "RAB", "KAM", "JUM", "SAB", "MIN"]

  const handleLocalToggle = async (id: string) => {
    setMonthTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
    await onToggleTodo(id)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header Halaman */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Kalender & Deadline
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau tenggat waktu tugas & reminder otomatis
          </p>
        </div>

        <button
          type="button"
          onClick={handleJumpToday}
          className="rounded-full border border-indigo-500 bg-white px-5 py-2 text-sm font-semibold text-indigo-600 shadow-sm transition hover:bg-indigo-50"
        >
          Hari Ini
        </button>
      </div>

      {/* Layout 2 Kolom Desktop (7:5), Vertikal di Mobile */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Kiri: Kartu Kalender */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7">
          {/* Navigasi Bulan & Tahun */}
          <div className="mb-6 flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Bulan sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              {MONTH_NAMES_ID[viewMonth]} {viewYear}
            </h2>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Bulan berikutnya"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Header Hari (Senin - Minggu) */}
          <div className="mb-2 grid grid-cols-7 text-center">
            {weekdays.map((day) => (
              <div
                key={day}
                className="py-1.5 text-xs font-semibold tracking-wider text-slate-400"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Grid Tanggal */}
          <div className="grid grid-cols-7 gap-y-2 text-center">
            {calendarDays.map((cell) => {
              const isSelected = cell.dateKey === selectedDate
              const isToday = cell.dateKey === todayKey
              const dots = getIndicatorDots(cell.dateKey)

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => handleSelectCell(cell)}
                  className="group flex flex-col items-center py-1 focus:outline-none"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-sm transition-all ${
                      isSelected
                        ? "bg-indigo-600 font-bold text-white shadow-sm shadow-indigo-200"
                        : isToday
                        ? "font-semibold text-indigo-700 ring-2 ring-indigo-300 hover:bg-indigo-50"
                        : cell.isCurrentMonth
                        ? "font-medium text-slate-800 group-hover:bg-slate-100"
                        : "font-normal text-slate-300 group-hover:bg-slate-50 group-hover:text-slate-400"
                    }`}
                  >
                    {cell.day}
                  </span>

                  {/* Indikator Titik Warna */}
                  <div className="mt-1 flex h-2 items-center justify-center gap-1">
                    {dots.map((dot) => (
                      <span
                        key={dot.key}
                        title={dot.label}
                        className={`h-1.5 w-1.5 rounded-full ${dot.color}`}
                      />
                    ))}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Legenda Bawah */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Tinggi
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Sedang
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              Publik
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Rendah
            </span>
          </div>
        </div>

        {/* Kanan: Panel Agenda */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Agenda: {formatFullIndonesianDate(selectedDate)}
            </h2>
            <span className="text-sm font-semibold text-indigo-600">
              {selectedTodos.length} Tugas Deadline
            </span>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
                >
                  <div className="h-4 w-2/3 rounded bg-slate-200" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : selectedTodos.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-sm">
              <p className="text-sm text-slate-400">
                Tidak ada deadline tugas pada tanggal ini.
              </p>
              <button
                type="button"
                onClick={() => onCreateForDate(selectedDate)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Buat Todo di tanggal ini
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedTodos.map((todo) => (
                <div
                  key={todo.id}
                  className={`flex items-start justify-between gap-3 rounded-2xl border bg-white p-4 shadow-sm transition-all ${
                    todo.completed
                      ? "border-slate-200/70 bg-slate-50/50"
                      : "border-slate-200/80 hover:border-indigo-200"
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleLocalToggle(todo.id)}
                      aria-label="Tandai selesai"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                        todo.completed
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-slate-300 bg-white hover:border-indigo-500"
                      }`}
                    >
                      {todo.completed && (
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      )}
                    </button>

                    <div className="min-w-0 space-y-1.5">
                      <h3
                        className={`text-sm font-semibold ${
                          todo.completed
                            ? "text-slate-400 line-through"
                            : "text-slate-900"
                        }`}
                      >
                        {todo.title}
                      </h3>
                      {todo.description && (
                        <p
                          className={`text-xs leading-relaxed ${
                            todo.completed ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          {todo.description}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getPriorityStyle(
                            todo.priority
                          )}`}
                        >
                          {getPriorityLabel(todo.priority)}
                        </span>
                        {todo.category && (
                          <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {todo.category}
                          </span>
                        )}
                        {todo.isPublic && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600">
                            <Globe className="h-3 w-3" />
                            Publik
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onEditTodo(todo)}
                      title="Edit Todo"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTodo(todo)}
                      title="Hapus Todo"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => onCreateForDate(selectedDate)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/40 py-2.5 text-sm font-semibold text-indigo-600 transition hover:border-indigo-400 hover:bg-indigo-50"
              >
                <Plus className="h-4 w-4" />
                Tambah di tanggal ini
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
