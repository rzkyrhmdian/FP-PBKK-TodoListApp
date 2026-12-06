"use client"

import type React from "react"
import { useRef, useState } from "react"
import { Globe, Loader2, UploadCloud, X } from "lucide-react"
import { apiClient, getAssetUrl } from "@/lib/api-client"
import {
  TodoItemData,
  dateKeyToIso,
  extractDateKey,
  normalizePriority,
} from "@/lib/todo-utils"

export interface TodoSubmitPayload {
  title: string
  description?: string
  priority: "low" | "medium" | "high"
  category?: string
  dueDate?: string
  isPublic: boolean
  imagePath?: string
  completed?: boolean
}

interface TodoFormProps {
  initialDueDate?: string
  initialData?: TodoItemData | null
  isSubmitting?: boolean
  onCancel: () => void
  onSubmit: (payload: TodoSubmitPayload) => Promise<void>
}

const QUICK_CATEGORIES = ["Kuliah", "PBKK", "PPB", "Pekerjaan", "Pribadi"]

export function TodoForm({
  initialDueDate = "",
  initialData = null,
  isSubmitting = false,
  onCancel,
  onSubmit,
}: TodoFormProps) {
  const [title, setTitle] = useState(initialData?.title || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [priority, setPriority] = useState<"low" | "medium" | "high">(
    initialData ? normalizePriority(initialData.priority) : "medium"
  )
  const [category, setCategory] = useState(initialData?.category || "")
  const [dueDate, setDueDate] = useState(
    initialData?.dueDate ? extractDateKey(initialData.dueDate) : initialDueDate
  )
  const [isPublic, setIsPublic] = useState(initialData?.isPublic ?? false)
  const [imagePath, setImagePath] = useState<string>(initialData?.imagePath || "")
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const uploadSelectedFile = async (file: File) => {
    try {
      setIsUploadingImage(true)
      setError("")

      // Jika sebelumnya sudah ada file baru yang belum disimpan, hapus dulu agar tidak jadi orphan
      if (imagePath && imagePath !== initialData?.imagePath) {
        const oldFilename = imagePath.split("/").pop()
        if (oldFilename) {
          apiClient.deleteUploadedFile(oldFilename).catch(() => {})
        }
      }

      const uploaded = await apiClient.uploadImage(file)
      setImagePath(uploaded.imagePath)
    } catch (err) {
      console.error("Image upload error:", err)
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengunggah gambar. Pastikan format JPG/PNG/GIF/WEBP (maks. 5MB)."
      )
    } finally {
      setIsUploadingImage(false)
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    await uploadSelectedFile(file)
  }

  const handleDrop = async (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    await uploadSelectedFile(file)
  }

  const handleRemoveImage = async () => {
    const currentPath = imagePath
    setImagePath("")
    if (fileInputRef.current) fileInputRef.current.value = ""

    if (currentPath && currentPath !== initialData?.imagePath) {
      const filename = currentPath.split("/").pop()
      if (filename) {
        try {
          await apiClient.deleteUploadedFile(filename)
        } catch {
          // Abaikan jika file sudah terhapus
        }
      }
    }
  }

  const handleCancelClick = async () => {
    // Bersihkan file baru yang batal disubmit
    if (imagePath && imagePath !== initialData?.imagePath) {
      const filename = imagePath.split("/").pop()
      if (filename) {
        apiClient.deleteUploadedFile(filename).catch(() => {})
      }
    }
    onCancel()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError("Judul todo wajib diisi.")
      return
    }

    try {
      setError("")
      const payload: TodoSubmitPayload = {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        category: category.trim() || undefined,
        dueDate: dateKeyToIso(dueDate),
        isPublic,
        // Kirim string kosong saat edit menghapus gambar agar backend ikut menghapus file lama
        imagePath: imagePath || (initialData?.imagePath ? "" : undefined),
        ...(initialData ? { completed: initialData.completed } : {}),
      }
      await onSubmit(payload)
    } catch (err) {
      console.error("Form submit error:", err)
      setError(err instanceof Error ? err.message : "Gagal menyimpan todo.")
    }
  }

  const previewUrl = imagePath ? getAssetUrl(imagePath) : ""

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {initialData ? "Edit Todo" : "Buat Todo Baru"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {initialData
            ? "Perbarui detail tugas, prioritas, tenggat waktu, atau lampiran gambar."
            : "Tambahkan detail tugas, prioritas, tenggat waktu, dan lampiran gambar."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
      >
        {/* Judul & Deskripsi */}
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Judul <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              disabled={isSubmitting}
              onChange={(e) => {
                setTitle(e.target.value)
                if (error) setError("")
              }}
              placeholder="Contoh: Selesaikan revisi laporan PBKK"
              className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                error
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
              }`}
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Deskripsi
            </label>
            <textarea
              rows={4}
              value={description}
              disabled={isSubmitting}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tambahkan catatan atau langkah-langkah detail..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        {/* Grid 3 Kolom: Prioritas, Kategori, Tanggal */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Prioritas
            </label>
            <select
              value={priority}
              disabled={isSubmitting}
              onChange={(e) =>
                setPriority(e.target.value as "low" | "medium" | "high")
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="low">Rendah</option>
              <option value="medium">Sedang</option>
              <option value="high">Tinggi</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Kategori
            </label>
            <input
              type="text"
              value={category}
              disabled={isSubmitting}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Misal: Kuliah, Pribadi"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_CATEGORIES.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setCategory(chip)}
                  className={`rounded-lg px-2 py-0.5 text-xs font-medium transition ${
                    category === chip
                      ? "bg-indigo-100 text-indigo-700"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Tanggal Jatuh Tempo
            </label>
            <input
              type="date"
              value={dueDate}
              disabled={isSubmitting}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        {/* Upload Gambar */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Upload Gambar (Opsional)
          </label>
          {previewUrl ? (
            <div className="relative inline-block overflow-hidden rounded-xl border border-slate-200">
              <img
                src={previewUrl}
                alt="Preview lampiran"
                className="h-40 w-64 object-cover"
              />
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleRemoveImage}
                className="absolute right-2 top-2 rounded-full bg-slate-900/75 p-1.5 text-white transition hover:bg-rose-600"
                title="Hapus gambar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed py-7 transition ${
                isDragging
                  ? "border-indigo-500 bg-indigo-50/50"
                  : "border-slate-200 bg-slate-50/60 hover:border-indigo-400 hover:bg-indigo-50/30"
              }`}
            >
              {isUploadingImage ? (
                <>
                  <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
                  <span className="mt-2 text-sm font-medium text-indigo-700">
                    Mengunggah gambar...
                  </span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-7 w-7 text-slate-400" />
                  <span className="mt-2 text-sm font-medium text-slate-700">
                    Klik untuk pilih gambar atau seret ke sini
                  </span>
                  <span className="mt-0.5 text-xs text-slate-400">
                    PNG, JPG, GIF, atau WEBP (maks. 5MB)
                  </span>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                disabled={isSubmitting || isUploadingImage}
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Toggle Switch Jadikan Public */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
              <Globe className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Jadikan Public
              </p>
              <p className="text-xs text-slate-500">
                Pengguna lain dapat melihat todo ini di profilmu
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isPublic}
            disabled={isSubmitting}
            onClick={() => setIsPublic((prev) => !prev)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${
              isPublic ? "bg-indigo-600" : "bg-slate-300"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                isPublic ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Tombol Footer */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleCancelClick}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting || isUploadingImage}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {initialData ? "Simpan Perubahan" : "Tambah Todo"}
          </button>
        </div>
      </form>
    </div>
  )
}
