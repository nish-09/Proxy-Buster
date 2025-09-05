"use client"

import type React from "react"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card"
import { Alert, AlertDescription } from "../../../components/ui/alert"
import { Badge } from "../../../components/ui/badge"
import attendanceData from "../../../data/attendance.json"
import subjectsData from "../../../data/subjects.json"
import studentsData from "../../../data/students.json"
import { Bell, AlertTriangle, CheckCircle, Calendar, TrendingDown, BookOpen } from "lucide-react"

interface NotificationsProps {
  studentId: number
}

type NotificationType = "warning" | "critical" | "info" | "success"

interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  subject?: string
  percentage?: number
  date: Date
}

export const Notifications: React.FC<NotificationsProps> = ({ studentId }) => {
  const student = studentsData.find((s) => s.id === studentId)
  const studentAttendance = attendanceData.filter((record) => record.studentId === studentId)

  const notifications = useMemo(() => {
    const notifs: Notification[] = []

    // Calculate attendance percentage for each subject
    subjectsData.forEach((subject) => {
      const subjectRecords = studentAttendance.filter((record) => record.subject === subject.name)
      const presentCount = subjectRecords.filter((record) => record.status === "Present").length
      const totalCount = subjectRecords.length

      if (totalCount > 0) {
        const percentage = Math.round((presentCount / totalCount) * 100)

        if (percentage < 50) {
          notifs.push({
            id: `critical-${subject.id}`,
            type: "critical",
            title: "Critical Attendance Alert",
            message: `Your ${subject.name} attendance is critically low at ${percentage}%. Immediate action required to avoid academic consequences.`,
            subject: subject.name,
            percentage,
            date: new Date(),
          })
        } else if (percentage < 75) {
          notifs.push({
            id: `warning-${subject.id}`,
            type: "warning",
            title: "Low Attendance Warning",
            message: `Your ${subject.name} attendance is ${percentage}%. Please attend upcoming classes to maintain the required 75% attendance.`,
            subject: subject.name,
            percentage,
            date: new Date(),
          })
        } else if (percentage >= 90) {
          notifs.push({
            id: `success-${subject.id}`,
            type: "success",
            title: "Excellent Attendance",
            message: `Great job! Your ${subject.name} attendance is ${percentage}%. Keep up the good work!`,
            subject: subject.name,
            percentage,
            date: new Date(),
          })
        }
      }
    })

    // Add general notifications
    const recentAbsences = studentAttendance
      .filter((record) => record.status === "Absent")
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3)

    if (recentAbsences.length >= 2) {
      notifs.push({
        id: "recent-absences",
        type: "warning",
        title: "Recent Absences Detected",
        message: `You have been absent from ${recentAbsences.length} recent classes. Consider attending upcoming sessions to improve your attendance.`,
        date: new Date(),
      })
    }

    // Overall attendance notification
    const totalRecords = studentAttendance.length
    const presentRecords = studentAttendance.filter((record) => record.status === "Present").length
    const overallPercentage = totalRecords > 0 ? Math.round((presentRecords / totalRecords) * 100) : 0

    if (overallPercentage < 75) {
      notifs.push({
        id: "overall-attendance",
        type: "warning",
        title: "Overall Attendance Below Requirement",
        message: `Your overall attendance is ${overallPercentage}%, which is below the required 75%. Focus on attending all upcoming classes.`,
        percentage: overallPercentage,
        date: new Date(),
      })
    }

    return notifs.sort((a, b) => {
      const typeOrder = { critical: 0, warning: 1, info: 2, success: 3 }
      return typeOrder[a.type] - typeOrder[b.type]
    })
  }, [studentAttendance])

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case "critical":
        return <AlertTriangle className="w-5 h-5 text-red-500" />
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />
      case "success":
        return <CheckCircle className="w-5 h-5 text-green-500" />
      default:
        return <Bell className="w-5 h-5 text-blue-500" />
    }
  }

  const getNotificationVariant = (type: NotificationType) => {
    switch (type) {
      case "critical":
        return "destructive"
      case "warning":
        return "default"
      case "success":
        return "default"
      default:
        return "default"
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600">Stay updated on your attendance status and important alerts</p>
        </div>
        <Badge variant="secondary" className="flex items-center space-x-1">
          <Bell className="w-3 h-3" />
          <span>{notifications.length} notifications</span>
        </Badge>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Critical Alerts</p>
                <p className="text-2xl font-bold text-red-600">
                  {notifications.filter((n) => n.type === "critical").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingDown className="w-5 h-5 text-yellow-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Warnings</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {notifications.filter((n) => n.type === "warning").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Good News</p>
                <p className="text-2xl font-bold text-green-600">
                  {notifications.filter((n) => n.type === "success").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bell className="w-5 h-5" />
            <span>All Notifications</span>
          </CardTitle>
          <CardDescription>Recent alerts and updates about your attendance</CardDescription>
        </CardHeader>
        <CardContent>
          {notifications.length > 0 ? (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <Alert key={notification.id} variant={getNotificationVariant(notification.type)}>
                  <div className="flex items-start space-x-3">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-medium">{notification.title}</h4>
                        <div className="flex items-center space-x-2">
                          {notification.subject && (
                            <Badge variant="outline" className="text-xs">
                              <BookOpen className="w-3 h-3 mr-1" />
                              {notification.subject}
                            </Badge>
                          )}
                          {notification.percentage !== undefined && (
                            <Badge
                              variant={
                                notification.percentage < 50
                                  ? "destructive"
                                  : notification.percentage < 75
                                    ? "secondary"
                                    : "default"
                              }
                              className="text-xs"
                            >
                              {notification.percentage}%
                            </Badge>
                          )}
                        </div>
                      </div>
                      <AlertDescription className="text-sm">{notification.message}</AlertDescription>
                      <div className="flex items-center space-x-1 mt-2 text-xs text-gray-500">
                        <Calendar className="w-3 h-3" />
                        <span>{notification.date.toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </Alert>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Bell className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium mb-2">No notifications</p>
              <p className="text-sm">You're all caught up! Check back later for updates.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tips Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">Attendance Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div>
              <h4 className="font-medium mb-2">Maintain Good Attendance:</h4>
              <ul className="space-y-1 text-xs">
                <li>• Aim for 90%+ attendance in all subjects</li>
                <li>• Set reminders for class schedules</li>
                <li>• Inform teachers about planned absences</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">If You're Behind:</h4>
              <ul className="space-y-1 text-xs">
                <li>• Attend all remaining classes</li>
                <li>• Speak with your academic advisor</li>
                <li>• Consider makeup sessions if available</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
