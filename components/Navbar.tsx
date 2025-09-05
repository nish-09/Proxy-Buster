"use client"

import type React from "react"

import { Button } from "./ui/button"
import { BookOpen, QrCode, Bell, Users, ClipboardList, BarChart3, LogOut, GraduationCap } from "lucide-react"

type User = {
  id: number
  username: string
  role: "student" | "teacher"
  studentId?: number
  teacherId?: number
  name: string
}

type Page = "login" | "dashboard" | "generate-qr" | "notifications" | "take-attendance" | "records" | "reports"

interface NavbarProps {
  user: User
  onNavigate: (page: Page) => void
  onLogout: () => void
  currentPage: Page
}

export const Navbar: React.FC<NavbarProps> = ({ user, onNavigate, onLogout, currentPage }) => {
  const studentNavItems = [
    { key: "dashboard" as Page, label: "Dashboard", icon: BookOpen },
    { key: "generate-qr" as Page, label: "Generate QR", icon: QrCode },
    { key: "notifications" as Page, label: "Notifications", icon: Bell },
  ]

  const teacherNavItems = [
    { key: "take-attendance" as Page, label: "Take Attendance", icon: Users },
    { key: "records" as Page, label: "Records", icon: ClipboardList },
    { key: "reports" as Page, label: "Reports", icon: BarChart3 },
  ]

  const navItems = user.role === "student" ? studentNavItems : teacherNavItems

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-lg">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Smart Attendance</h1>
              <p className="text-xs text-gray-500 capitalize">{user.role} Portal</p>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive =
                currentPage === item.key ||
                (currentPage === "dashboard" && item.key === (user.role === "student" ? "dashboard" : "records"))

              return (
                <Button
                  key={item.key}
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  onClick={() => onNavigate(item.key)}
                  className="flex items-center space-x-2"
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Button>
              )
            })}
          </div>

          {/* User Info and Logout */}
          <div className="flex items-center space-x-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">@{user.username}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              className="flex items-center space-x-2 bg-transparent"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden pb-4">
          <div className="flex space-x-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive =
                currentPage === item.key ||
                (currentPage === "dashboard" && item.key === (user.role === "student" ? "dashboard" : "records"))

              return (
                <Button
                  key={item.key}
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  onClick={() => onNavigate(item.key)}
                  className="flex items-center space-x-2 whitespace-nowrap"
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Button>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}
