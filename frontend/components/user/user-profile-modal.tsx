"use client"

import { useEffect, useState } from "react"
import { Loader2, X } from "lucide-react"
import { apiClient, getAssetUrl } from "@/lib/api-client"
import {
  TodoItemData,
  UserSummary,
  formatDate,
  getPriorityLabel,
  getPriorityStyle,
  getUserGradient,
  getUserInitials,
} from "@/lib/todo-utils"

interface UserProfileModalProps {
  user: UserSummary
  onClose: () => void
  onPreviewImage: (url: string) => void
}

export function UserProfileModal({
  user,
  onClose,
  onPreviewImage,
}: UserProfileModalProps) {
  const [publicTodos, setPublicTodos] = useState<TodoItemData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const data = await apiClient.getUserPublicTodos(user.id)
        if (active) setPublicTodos((data as TodoItemData[]) || [])
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat todo publik user."
          )
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [user.id])

  const initials = getUserInitials(user.name, user.username)
  const gradient = getUserGradient(user.username || user.id)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between border-b border-slate-100 p-5">
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${gradient} text-sm font-bold text-white shadow-sm`}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-slate-900">
                {user.name || user.username}
              </h2>
              <p className="text-xs font-medium text-indigo-600">
                @{user.username}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-400">
                {user.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Daftar Public Todos */}
        <div className="max-h-96 space-y-2.5 overflow-y-auto p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Todo Publik ({publicTodos.length})
            </p>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
              <p className="mt-2 text-xs">Memuat daftar todo publik...</p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-600">
              {error}
            </div>
          ) : publicTodos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-8 text-center text-xs text-slate-400">
              Pengguna ini belum memiliki todo publik.
            </div>
          ) : (
            publicTodos.map((item) => {
              const imageUrl = item.imagePath ? getAssetUrl(item.imagePath) : ""

              return (
                <div
                  key={item.id}
                  className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <p
                        className={`text-sm font-semibold ${
                          item.completed
                            ? "text-slate-400 line-through"
                            : "text-slate-800"
                        }`}
                      >
                        {item.title}
                      </p>
                      {item.description && (
                        <p className="text-xs text-slate-500">
                          {item.description}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getPriorityStyle(
                            item.priority
                          )}`}
                        >
                          {getPriorityLabel(item.priority)}
                        </span>
                        {item.category && (
                          <span className="text-xs text-slate-500">
                            {item.category}
                          </span>
                        )}
                        <span className="text-xs text-slate-400">
                          • {formatDate(item.dueDate)}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        item.completed
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {item.completed ? "Selesai" : "Pending"}
                    </span>
                  </div>

                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt={item.title}
                      onClick={() => onPreviewImage(imageUrl)}
                      loading="lazy"
                      className="h-32 w-full cursor-pointer rounded-lg border border-slate-200 object-cover transition hover:opacity-90"
                    />
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Footer Modal */}
        <div className="flex justify-end border-t border-slate-100 bg-slate-50/60 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}
