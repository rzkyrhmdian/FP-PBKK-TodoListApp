import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export const metadata: Metadata = {
  title: "TodoFlow - Manajemen Tugas & Kalender Deadline",
  description:
    "Aplikasi manajemen tugas modern terintegrasi dengan kalender tenggat, lampiran gambar, dan kolaborasi tugas publik.",
  icons: {
    icon: "/todoflow_icon.svg",
    shortcut: "/todoflow_icon.svg",
    apple: "/todoflow_icon.svg",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" className={`${geist.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased bg-slate-50 text-slate-900">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
