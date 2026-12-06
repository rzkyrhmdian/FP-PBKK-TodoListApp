"use client"

import {
  Calendar,
  Check,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  Layers,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Tag,
  Trash2,
} from "lucide-react"
import { getAssetUrl } from "@/lib/api-client"
import {
  TodoItemData,
  formatDate,
  getPriorityLabel,
  getPriorityStyle,
} from "@/lib/todo-utils"

interface TodoListProps {
  stats: {
    total: number
    completed: number
    pending: number
  }
  todos: TodoItemData[]
  isLoading: boolean
  searchQuery: string
  setSearchQuery: (v: string) => void
  visibilityFilter: string
  setVisibilityFilter: (v: string) => void
  priorityFilter: string
  setPriorityFilter: (v: string) => void
  statusFilter: string
  setStatusFilter: (v: string) => void
  categoryFilter: string
  setCategoryFilter: (v: string) => void
  dateFilter: string
  setDateFilter: (v: string) => void
  availableCategories: string[]
  hasActiveFilter: boolean
  resetFilters: () => void
  onToggleTodo: (id: string) => void
  onEditTodo: (todo: TodoItemData) => void
  onDeleteTodo: (todo: TodoItemData) => void
  onPreviewImage: (url: string) => void
  onGoCreate: () => void
  page: number
  lastPage: number
  totalFiltered: number
  onPageChange: (page: number) => void
}

export function TodoList({
  stats,
  todos,
  isLoading,
  searchQuery,
  setSearchQuery,
  visibilityFilter,
  setVisibilityFilter,
  priorityFilter,
  setPriorityFilter,
  statusFilter,
  setStatusFilter,
  categoryFilter,
  setCategoryFilter,
  dateFilter,
  setDateFilter,
  availableCategories,
  hasActiveFilter,
  resetFilters,
  onToggleTodo,
  onEditTodo,
  onDeleteTodo,
  onPreviewImage,
  onGoCreate,
  page,
  lastPage,
  totalFiltered,
  onPageChange,
}: TodoListProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* 1. Kartu Statistik di Atas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-medium text-slate-500">Total Todo</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {stats.total}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <Layers className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-medium text-slate-500">Selesai</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-emerald-600">
              {stats.completed}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-medium text-slate-500">Pending</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-amber-600">
              {stats.pending}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* 2. Filter Bar Ringkas */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3">
          {/* Baris Pencarian + Tombol Reset */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berdasarkan judul atau deskripsi..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filter
              </button>
            )}
          </div>

          {/* Baris Dropdown Filter */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            <select
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">Semua Todo</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">Semua Prioritas</option>
              <option value="high">Tinggi</option>
              <option value="medium">Sedang</option>
              <option value="low">Rendah</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Selesai</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">Semua Kategori</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:col-span-1"
            />
          </div>
        </div>
      </div>

      {/* 3. Daftar Todo, Loading Skeleton, atau Empty State */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 h-5 w-5 rounded-md bg-slate-200" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-4 w-1/3 rounded bg-slate-200" />
                  <div className="h-3 w-2/3 rounded bg-slate-100" />
                  <div className="flex gap-2 pt-1">
                    <div className="h-5 w-16 rounded-lg bg-slate-100" />
                    <div className="h-5 w-20 rounded-lg bg-slate-100" />
                    <div className="h-5 w-24 rounded-lg bg-slate-100" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : todos.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white/70 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Calendar className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            Tidak ada todo yang cocok
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {hasActiveFilter
              ? "Coba ubah atau reset filter pencarian untuk melihat daftar tugas lainnya."
              : "Mulai catat tugasmu hari ini agar semua pekerjaan lebih terorganisir."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Filter
              </button>
            )}
            <button
              type="button"
              onClick={onGoCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Buat Todo Baru
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Menampilkan {todos.length} dari {totalFiltered} tugas
            </p>
          </div>

          {todos.map((todo) => {
            const imageUrl = todo.imagePath ? getAssetUrl(todo.imagePath) : ""

            return (
              <div
                key={todo.id}
                className={`group flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm transition-all sm:flex-row sm:items-start sm:justify-between sm:p-5 ${
                  todo.completed
                    ? "border-slate-200/70 bg-slate-50/50"
                    : "border-slate-200/80 hover:border-indigo-200 hover:shadow-md"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  {/* Checkbox Selesai */}
                  <button
                    type="button"
                    onClick={() => onToggleTodo(todo.id)}
                    aria-label="Tandai selesai"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                      todo.completed
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-slate-300 bg-white hover:border-indigo-500"
                    }`}
                  >
                    {todo.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>

                  {/* Detail Todo */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div>
                      <h3
                        className={`text-base font-semibold transition-colors ${
                          todo.completed
                            ? "text-slate-400 line-through"
                            : "text-slate-900"
                        }`}
                      >
                        {todo.title}
                      </h3>
                      {todo.description && (
                        <p
                          className={`mt-1 text-sm leading-relaxed ${
                            todo.completed ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          {todo.description}
                        </p>
                      )}
                    </div>

                    {/* Lampiran Gambar jika ada */}
                    {imageUrl && (
                      <div className="pt-1">
                        <img
                          src={imageUrl}
                          alt={todo.title}
                          onClick={() => onPreviewImage(imageUrl)}
                          loading="lazy"
                          className="h-32 w-48 cursor-pointer rounded-xl border border-slate-200 object-cover transition hover:opacity-90"
                        />
                      </div>
                    )}

                    {/* Meta Badges */}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <span
                        className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${getPriorityStyle(
                          todo.priority
                        )}`}
                      >
                        {getPriorityLabel(todo.priority)}
                      </span>

                      {todo.category && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          <Tag className="h-3 w-3 text-slate-400" />
                          {todo.category}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100/80 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        {formatDate(todo.dueDate)}
                      </span>

                      {todo.isPublic ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600">
                          <Globe className="h-3 w-3" />
                          Public
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                          <Lock className="h-3 w-3" />
                          Private
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Tombol Aksi Edit & Hapus */}
                <div className="flex items-center justify-end gap-1 sm:pl-2">
                  <button
                    type="button"
                    onClick={() => onEditTodo(todo)}
                    title="Edit Todo"
                    className="rounded-xl p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTodo(todo)}
                    title="Hapus Todo"
                    className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })}

          {/* Pagination */}
          {lastPage > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </button>

              <span className="text-xs font-semibold text-slate-500">
                Halaman {page} dari {lastPage}
              </span>

              <button
                type="button"
                disabled={page >= lastPage}
                onClick={() => onPageChange(page + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Selanjutnya
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
