"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { LoginPage } from "@/components/auth/login-page"
import { RegisterPage } from "@/components/auth/register-page"
import { TodoDashboard } from "@/components/todo/todo-dashboard"
import { apiClient } from "@/lib/api-client"

export default function Home() {
  const [currentPage, setCurrentPage] = useState<
    "login" | "register" | "dashboard"
  >("login")
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [loginNotice, setLoginNotice] = useState<string | null>(null)

  useEffect(() => {
    const user = localStorage.getItem("currentUser")
    if (user && apiClient.isAuthenticated()) {
      setIsLoggedIn(true)
      setCurrentPage("dashboard")
    }
    setIsLoading(false)
  }, [])

  const handleLogin = async (username: string, password: string) => {
    await apiClient.login(username, password)
    setLoginNotice(null)
    setIsLoggedIn(true)
    setCurrentPage("dashboard")
  }

  const handleRegister = async (
    email: string,
    username: string,
    name: string,
    password: string
  ) => {
    await apiClient.register(email, username, name, password)
    setLoginNotice("Registrasi berhasil! Silakan masuk dengan akun barumu.")
    setCurrentPage("login")
  }

  const handleLogout = async () => {
    try {
      await apiClient.logout()
    } catch (error) {
      console.error("Logout error:", error)
    }
    setIsLoggedIn(false)
    setCurrentPage("login")
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          <p className="mt-2.5 text-sm font-medium">Memuat TodoFlow...</p>
        </div>
      </div>
    )
  }

  if (!isLoggedIn) {
    return (
      <>
        {currentPage === "login" && (
          <LoginPage
            onLogin={handleLogin}
            notice={loginNotice}
            onSwitchToRegister={() => {
              setLoginNotice(null)
              setCurrentPage("register")
            }}
          />
        )}
        {currentPage === "register" && (
          <RegisterPage
            onRegister={handleRegister}
            onSwitchToLogin={() => setCurrentPage("login")}
          />
        )}
      </>
    )
  }

  return <TodoDashboard onLogout={handleLogout} />
}
