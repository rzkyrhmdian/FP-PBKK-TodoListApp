"use client"

import type React from "react"
import { useCallback, useEffect, useState } from "react"
import { ChevronRight, Loader2, Mail, Search } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import {
  TodoItemData,
  UserSummary,
  getUserGradient,
  getUserInitials,
} from "@/lib/todo-utils"

interface UserSearchProps {
  onSelectUser: (user: UserSummary) => void
}

export function UserSearch({ onSelectUser }: UserSearchProps) {
  const [userSearch, setUserSearch] = useState("")
  const [users, setUsers] = useState<UserSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSearchMode, setIsSearchMode] = useState(false)

  // Saat kolom pencarian kosong, tampilkan pengguna aktif dari feed publik (/todos/public)
  const loadCommunityUsers = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      setIsSearchMode(false)
      const res = await apiClient.getPublicTodos({ limit: 100 })
      const todos: TodoItemData[] = res?.data || []

      const map = new Map<string, UserSummary>()
      for (const todo of todos) {
        if (!todo.user) continue
        const existing = map.get(todo.user.id)
        if (existing) {
          existing.publicTodoCount = (existing.publicTodoCount || 0) + 1
        } else {
          map.set(todo.user.id, {
            id: todo.user.id,
            username: todo.user.username,
            name: todo.user.name || todo.user.username,
            email: todo.user.email || "",
            publicTodoCount: 1,
          })
        }
      }
      setUsers(Array.from(map.values()))
    } catch (err) {
      console.error("Error loading community users:", err)
      setError(
        err instanceof Error ? err.message : "Gagal memuat daftar pengguna."
      )
      setUsers([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  const runSearch = useCallback(
    async (query: string) => {
      const trimmed = query.trim()
      if (!trimmed) {
        await loadCommunityUsers()
        return
      }

      try {
        setIsLoading(true)
        setError(null)
        setIsSearchMode(true)
        const found = await apiClient.searchUsers(trimmed)
        setUsers(
          (found || []).map((u) => ({
            id: u.id,
            username: u.username,
            name: u.name || u.username,
            email: u.email,
          }))
        )
      } catch (err) {
        console.error("Error searching users:", err)
        setError(
          err instanceof Error ? err.message : "Gagal mencari pengguna."
        )
        setUsers([])
      } finally {
        setIsLoading(false)
      }
    },
    [loadCommunityUsers]
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      runSearch(userSearch)
    }, 250)
    return () => clearTimeout(timer)
  }, [userSearch, runSearch])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    runSearch(userSearch)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Cari User
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Temukan pengguna lain berdasarkan nama, username, atau email untuk
          melihat todo publik mereka.
        </p>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2.5 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Cari user berdasarkan email, nama, atau username..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <button
          type="submit"
          className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700"
        >
          Cari
        </button>
      </form>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {error}
        </div>
      )}

      {/* Hasil Pencarian */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {isLoading
            ? "Memuat daftar user..."
            : isSearchMode
            ? `Ditemukan ${users.length} user`
            : `Pengguna dengan Todo Publik (${users.length})`}
        </p>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-14 text-slate-400 shadow-sm">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            <p className="mt-2 text-xs">Mencari pengguna...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/70 py-14 text-center">
            <p className="text-sm font-medium text-slate-700">
              {userSearch.trim()
                ? `Tidak ada user yang cocok dengan "${userSearch}"`
                : "Belum ada pengguna dengan todo publik saat ini"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Coba kata kunci lain seperti nama, username, atau email.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {users.map((user) => {
              const initials = getUserInitials(user.name, user.username)
              const gradient = getUserGradient(user.username || user.id)

              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => onSelectUser(user)}
                  className="group flex w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${gradient} text-sm font-bold text-white shadow-sm`}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                        {user.name || user.username}
                      </h3>
                      <p className="text-xs font-medium text-indigo-600">
                        @{user.username}
                      </p>
                      {user.email && (
                        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-400">
                          <Mail className="h-3 w-3 shrink-0" />
                          <span className="truncate">{user.email}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="ml-3 flex shrink-0 items-center gap-2">
                    {typeof user.publicTodoCount === "number" && (
                      <span className="hidden rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 sm:inline-block">
                        {user.publicTodoCount} Public
                      </span>
                    )}
                    <ChevronRight className="h-5 w-5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
