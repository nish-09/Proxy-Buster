"use client"

import { useState, useEffect } from "react"
import { Login } from "./pages/Login"
import { Dashboard as StudentDashboard } from "./pages/student/Dashboard"
import { GenerateQR } from "./pages/student/GenerateQR"
import { Notifications } from "./pages/student/Notifications"
import { TakeAttendance } from "./pages/teacher/TakeAttendance"
import { AttendanceRecords } from "./pages/teacher/AttendanceRecords"
import { Reports } from "./pages/teacher/Reports"
import { Navbar } from "../components/Navbar"

type User = {
  id: number
  username: string
  role: "student" | "teacher"
  studentId?: number
  teacherId?: number
  name: string
}

type Page = "login" | "dashboard" | "generate-qr" | "notifications" | "take-attendance" | "records" | "reports"

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [currentPage, setCurrentPage] = useState<Page>("login")

  useEffect(() => {
    // Check for saved user session
    const savedUser = localStorage.getItem("currentUser")
    if (savedUser) {
      const user = JSON.parse(savedUser)
      setCurrentUser(user)
      setCurrentPage("dashboard")
    }
  }, [])

  const handleLogin = (user: User) => {
    setCurrentUser(user)
    localStorage.setItem("currentUser", JSON.stringify(user))
    setCurrentPage("dashboard")
  }

  const handleLogout = () => {
    setCurrentUser(null)
    localStorage.removeItem("currentUser")
    setCurrentPage("login")
  }

  const handleNavigation = (page: Page) => {
    setCurrentPage(page)
  }

  if (!currentUser) {
    return <Login onLogin={handleLogin} />
  }

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return currentUser.role === "student" ? (
          <StudentDashboard studentId={currentUser.studentId!} />
        ) : (
          <AttendanceRecords />
        )
      case "generate-qr":
        return <GenerateQR studentId={currentUser.studentId!} />
      case "notifications":
        return <Notifications studentId={currentUser.studentId!} />
      case "take-attendance":
        return <TakeAttendance />
      case "records":
        return <AttendanceRecords />
      case "reports":
        return <Reports />
      default:
        return currentUser.role === "student" ? (
          <StudentDashboard studentId={currentUser.studentId!} />
        ) : (
          <AttendanceRecords />
        )
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={currentUser} onNavigate={handleNavigation} onLogout={handleLogout} currentPage={currentPage} />
      <main className="container mx-auto px-4 py-8">{renderPage()}</main>
    </div>
  )
}
