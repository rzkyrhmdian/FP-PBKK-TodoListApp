"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  CalendarDays,
  CheckCircle2,
  ListTodo,
  LogOut,
  Plus,
  Search,
} from "lucide-react"
import { apiClient } from "@/lib/api-client"
import {
  TodoItemData,
  UserSummary,
  getUserInitials,
} from "@/lib/todo-utils"
import { TodoList } from "./todo-list"
import { TodoForm, TodoSubmitPayload } from "./todo-form"
import { CalendarDeadlineView } from "../calendar/calendar-deadline-view"
import { UserSearch } from "../user/user-search"
import { UserProfileModal } from "../user/user-profile-modal"
import { ConfirmDialog } from "../ui/confirm-dialog"
import ImageModal from "../ui/ImageModal"

interface TodoDashboardProps {
  onLogout: () => Promise<void>
}

interface ToastItem {
  id: number
  message: string
  type: "success" | "info" | "error"
}

export function TodoDashboard({ onLogout }: TodoDashboardProps) {
  const [activeTab, setActiveTab] = useState<
    "list" | "calendar" | "create" | "users"
  >("list")

  // Data state
  const [todos, setTodos] = useState<TodoItemData[]>([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalFiltered, setTotalFiltered] = useState(0)
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 })
  const [knownCategories, setKnownCategories] = useState<string[]>([])

  // Filter state
  const [searchQuery, setSearchQuery] = useState("")
  const [visibilityFilter, setVisibilityFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("")

  // UI state
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingTodo, setEditingTodo] = useState<TodoItemData | null>(null)
  const [prefillDate, setPrefillDate] = useState("")
  const [selectedUser, setSelectedUser] = useState<UserSummary | null>(null)
  const [previewImg, setPreviewImg] = useState<string | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [calendarRefreshSignal, setCalendarRefreshSignal] = useState(0)
  const [todoPendingDelete, setTodoPendingDelete] =
    useState<TodoItemData | null>(null)
  const [isDeletingTodo, setIsDeletingTodo] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const currentUser = apiClient.getCurrentUser()
  const displayName = currentUser?.name || currentUser?.username || "Pengguna"
  const userInitials = getUserInitials(currentUser?.name, currentUser?.username)

  const showToast = useCallback(
    (message: string, type: "success" | "info" | "error" = "success") => {
      const id = Date.now() + Math.random()
      setToasts((prev) => [...prev, { id, message, type }])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 3200)
    },
    []
  )

  // Ambil statistik global dari /users/me agar kartu statistik selalu akurat walau filter aktif
  const loadGlobalStats = useCallback(async () => {
    try {
      const profile = await apiClient.getProfile()
      if (profile?.stats) {
        setStats({
          total: profile.stats.totalTodos,
          completed: profile.stats.completedTodos,
          pending: profile.stats.pendingTodos,
        })
      }
    } catch {
      // fallback ditangani dari meta GET /todos
    }
  }, [])

  const loadTodos = useCallback(
    async (pageToLoad: number = page) => {
      try {
        setIsLoading(true)
        const isCompletedFilter =
          statusFilter === "all"
            ? undefined
            : statusFilter === "completed"
            ? true
            : false

        const isPublicFilter =
          visibilityFilter === "all"
            ? undefined
            : visibilityFilter === "public"
            ? true
            : false

        const res = await apiClient.getTodos({
          search: searchQuery.trim() || undefined,
          priority: priorityFilter === "all" ? undefined : priorityFilter,
          category: categoryFilter === "all" ? undefined : categoryFilter,
          isPublic: isPublicFilter,
          isCompleted: isCompletedFilter,
          dueDate: dateFilter || undefined,
          page: pageToLoad,
          limit: 10,
        })

        const items: TodoItemData[] = res?.data || []
        setTodos(items)
        setPage(res?.meta?.page || pageToLoad)
        setLastPage(res?.meta?.lastPage || 1)
        setTotalFiltered(res?.meta?.total ?? items.length)

        // Kumpulkan kategori unik yang pernah dimuat agar dropdown kategori tidak menghilang saat difilter
        setKnownCategories((prev) => {
          const merged = new Set(prev)
          items.forEach((t) => {
            if (t.category) merged.add(t.category)
          })
          return Array.from(merged)
        })

        // Jika belum ada filter aktif, sinkronkan statistik langsung dari meta
        if (
          !searchQuery.trim() &&
          visibilityFilter === "all" &&
          priorityFilter === "all" &&
          statusFilter === "all" &&
          categoryFilter === "all" &&
          !dateFilter &&
          res?.meta
        ) {
          setStats({
            total: res.meta.total ?? items.length,
            completed: res.meta.completedCount ?? 0,
            pending: res.meta.pendingCount ?? 0,
          })
        }
      } catch (err) {
        console.error("Error loading todos:", err)
        showToast(
          err instanceof Error ? err.message : "Gagal memuat daftar todo",
          "error"
        )
      } finally {
        setIsLoading(false)
      }
    },
    [
      page,
      searchQuery,
      visibilityFilter,
      priorityFilter,
      statusFilter,
      categoryFilter,
      dateFilter,
      showToast,
    ]
  )

  useEffect(() => {
    loadGlobalStats()
  }, [loadGlobalStats])

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1)
      loadTodos(1)
    }, 180)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    searchQuery,
    visibilityFilter,
    priorityFilter,
    statusFilter,
    categoryFilter,
    dateFilter,
  ])

  const hasActiveFilter = useMemo(
    () =>
      searchQuery.trim() !== "" ||
      visibilityFilter !== "all" ||
      priorityFilter !== "all" ||
      statusFilter !== "all" ||
      categoryFilter !== "all" ||
      dateFilter !== "",
    [
      searchQuery,
      visibilityFilter,
      priorityFilter,
      statusFilter,
      categoryFilter,
      dateFilter,
    ]
  )

  const resetFilters = () => {
    setSearchQuery("")
    setVisibilityFilter("all")
    setPriorityFilter("all")
    setStatusFilter("all")
    setCategoryFilter("all")
    setDateFilter("")
  }

  const handleOpenCreate = (dateKey = "") => {
    setEditingTodo(null)
    setPrefillDate(dateKey)
    setActiveTab("create")
  }

  const handleEditTodo = (todo: TodoItemData) => {
    setEditingTodo(todo)
    setPrefillDate("")
    setActiveTab("create")
  }

  const handleSubmitTodo = async (payload: TodoSubmitPayload) => {
    try {
      setIsSubmitting(true)
      if (editingTodo) {
        await apiClient.updateTodo(editingTodo.id, payload)
        showToast(`"${payload.title}" berhasil diperbarui!`, "success")
      } else {
        const { completed: _unused, ...createPayload } = payload
        await apiClient.createTodo(createPayload)
        showToast("Todo baru berhasil ditambahkan!", "success")
      }

      setEditingTodo(null)
      setPrefillDate("")
      setActiveTab("list")
      setCalendarRefreshSignal((n) => n + 1)
      await Promise.all([loadTodos(1), loadGlobalStats()])
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleTodo = async (id: string) => {
    const existing = todos.find((t) => t.id === id)
    const nextCompleted = existing ? !existing.completed : true

    // Optimistic update jika item berada di halaman aktif
    if (existing) {
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t))
      )
      setStats((prev) => ({
        ...prev,
        completed: Math.max(0, prev.completed + (nextCompleted ? 1 : -1)),
        pending: Math.max(0, prev.pending + (nextCompleted ? -1 : 1)),
      }))
    }

    try {
      const targetTodo = existing ?? (await apiClient.getTodoById(id))
      await apiClient.updateTodo(id, { completed: !targetTodo.completed })
      setCalendarRefreshSignal((n) => n + 1)
      await loadGlobalStats()
    } catch (err) {
      console.error("Error toggling todo:", err)
      showToast("Gagal memperbarui status todo", "error")
      await Promise.all([loadTodos(page), loadGlobalStats()])
    }
  }

  const handleRequestDeleteTodo = (todo: TodoItemData) => {
    setTodoPendingDelete(todo)
  }

  const handleConfirmDeleteTodo = async () => {
    if (!todoPendingDelete) return
    try {
      setIsDeletingTodo(true)
      await apiClient.deleteTodo(todoPendingDelete.id)
      setTodos((prev) => prev.filter((t) => t.id !== todoPendingDelete.id))
      setCalendarRefreshSignal((n) => n + 1)
      showToast(`"${todoPendingDelete.title}" berhasil dihapus`, "info")
      setTodoPendingDelete(null)
      await Promise.all([loadTodos(page), loadGlobalStats()])
    } catch (err) {
      console.error("Error deleting todo:", err)
      showToast("Gagal menghapus todo", "error")
    } finally {
      setIsDeletingTodo(false)
    }
  }

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true)
  }

  const handleConfirmLogout = async () => {
    try {
      setIsLoggingOut(true)
      await onLogout()
    } finally {
      setIsLoggingOut(false)
      setShowLogoutConfirm(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-indigo-100 selection:text-indigo-700">
      {/* STICKY TOP NAVBAR */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Kiri: Logo */}
          <button
            type="button"
            onClick={() => setActiveTab("list")}
            className="flex items-center gap-2.5 focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              TodoFlow
            </span>
          </button>

          {/* Tengah: Navigasi Segmented Pill (Desktop) */}
          <nav className="hidden items-center gap-1 rounded-xl bg-slate-100/90 p-1 md:flex">
            <button
              type="button"
              onClick={() => setActiveTab("list")}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                activeTab === "list"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ListTodo className="h-4 w-4" />
              Daftar Todo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("calendar")}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                activeTab === "calendar"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <CalendarDays className="h-4 w-4" />
              Kalender
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                activeTab === "users"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Search className="h-4 w-4" />
              Cari User
            </button>
          </nav>

          {/* Kanan: CTA + Profil + Logout */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => handleOpenCreate("")}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
                activeTab === "create"
                  ? "bg-indigo-700 text-white ring-2 ring-indigo-500/30"
                  : "bg-indigo-600 text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700"
              }`}
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Todo Baru</span>
            </button>

            <div className="hidden h-6 w-px bg-slate-200 sm:block" />

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50 py-1 pl-1 pr-2.5 sm:pr-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                  {userInitials}
                </div>
                <span className="hidden max-w-[140px] truncate text-xs font-semibold text-slate-700 lg:block">
                  {displayName}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogoutClick}
                title="Logout"
                className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Navigasi Mobile */}
        <div className="flex border-t border-slate-100 bg-white px-4 py-2 md:hidden">
          <div className="grid w-full grid-cols-3 gap-1.5 rounded-xl bg-slate-100/90 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("list")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
                activeTab === "list"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              <ListTodo className="h-3.5 w-3.5" />
              Daftar Todo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("calendar")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
                activeTab === "calendar"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Kalender
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
                activeTab === "users"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              Cari User
            </button>
          </div>
        </div>
      </header>

      {/* KONTEN UTAMA BERDASARKAN TAB AKTIF */}
      <main className="pb-16">
        {activeTab === "list" && (
          <TodoList
            stats={stats}
            todos={todos}
            isLoading={isLoading}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            visibilityFilter={visibilityFilter}
            setVisibilityFilter={setVisibilityFilter}
            priorityFilter={priorityFilter}
            setPriorityFilter={setPriorityFilter}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            dateFilter={dateFilter}
            setDateFilter={setDateFilter}
            availableCategories={knownCategories}
            hasActiveFilter={hasActiveFilter}
            resetFilters={resetFilters}
            onToggleTodo={handleToggleTodo}
            onEditTodo={handleEditTodo}
            onDeleteTodo={handleRequestDeleteTodo}
            onPreviewImage={(url) => setPreviewImg(url)}
            onGoCreate={() => handleOpenCreate("")}
            page={page}
            lastPage={lastPage}
            totalFiltered={totalFiltered}
            onPageChange={(nextPage) => {
              setPage(nextPage)
              loadTodos(nextPage)
            }}
          />
        )}

        {activeTab === "calendar" && (
          <CalendarDeadlineView
            refreshSignal={calendarRefreshSignal}
            onToggleTodo={handleToggleTodo}
            onEditTodo={handleEditTodo}
            onDeleteTodo={handleRequestDeleteTodo}
            onCreateForDate={(dateKey) => handleOpenCreate(dateKey)}
          />
        )}

        {activeTab === "create" && (
          <TodoForm
            key={editingTodo?.id || prefillDate || "new-todo"}
            initialDueDate={prefillDate}
            initialData={editingTodo}
            isSubmitting={isSubmitting}
            onCancel={() => {
              setEditingTodo(null)
              setPrefillDate("")
              setActiveTab("list")
            }}
            onSubmit={handleSubmitTodo}
          />
        )}

        {activeTab === "users" && (
          <UserSearch onSelectUser={(user) => setSelectedUser(user)} />
        )}
      </main>

      {/* MODAL PROFIL USER */}
      {selectedUser && (
        <UserProfileModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          onPreviewImage={(url) => setPreviewImg(url)}
        />
      )}

      {/* MODAL PREVIEW GAMBAR */}
      <ImageModal src={previewImg} onClose={() => setPreviewImg(null)} />

      {/* MODAL KONFIRMASI HAPUS TODO */}
      <ConfirmDialog
        open={!!todoPendingDelete}
        title="Hapus Todo?"
        description={
          todoPendingDelete
            ? `Tugas "${todoPendingDelete.title}" beserta lampirannya akan dihapus permanen dan tidak dapat dikembalikan.`
            : ""
        }
        confirmLabel="Ya, Hapus Todo"
        variant="danger"
        isLoading={isDeletingTodo}
        onConfirm={handleConfirmDeleteTodo}
        onCancel={() => setTodoPendingDelete(null)}
      />

      {/* MODAL KONFIRMASI LOGOUT */}
      <ConfirmDialog
        open={showLogoutConfirm}
        title="Keluar dari Akun?"
        description={`Anda sedang masuk sebagai ${displayName}. Yakin ingin mengakhiri sesi sekarang?`}
        confirmLabel="Ya, Keluar"
        variant="logout"
        isLoading={isLoggingOut}
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />

      {/* TOAST NOTIFICATIONS */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                toast.type === "success"
                  ? "bg-emerald-400"
                  : toast.type === "error"
                  ? "bg-rose-400"
                  : "bg-indigo-400"
              }`}
            />
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  )
}
