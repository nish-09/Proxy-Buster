"use client"

import type React from "react"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select"
import { Badge } from "../../../components/ui/badge"
import { Table } from "../../../components/Table"
import attendanceData from "../../../data/attendance.json"
import subjectsData from "../../../data/subjects.json"
import studentsData from "../../../data/students.json"
import { Calendar, BookOpen, TrendingUp, TrendingDown } from "lucide-react"

interface DashboardProps {
  studentId: number
}

export const Dashboard: React.FC<DashboardProps> = ({ studentId }) => {
  const [selectedSubject, setSelectedSubject] = useState<string>("all")

  const student = studentsData.find((s) => s.id === studentId)
  const studentAttendance = attendanceData.filter((record) => record.studentId === studentId)

  const filteredAttendance = useMemo(() => {
    if (selectedSubject === "all") {
      return studentAttendance
    }
    return studentAttendance.filter((record) => record.subject === selectedSubject)
  }, [studentAttendance, selectedSubject])

  const attendanceStats = useMemo(() => {
    const stats: Record<string, { total: number; present: number; percentage: number }> = {}

    subjectsData.forEach((subject) => {
      const subjectRecords = studentAttendance.filter((record) => record.subject === subject.name)
      const presentCount = subjectRecords.filter((record) => record.status === "Present").length
      const totalCount = subjectRecords.length

      stats[subject.name] = {
        total: totalCount,
        present: presentCount,
        percentage: totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0,
      }
    })

    return stats
  }, [studentAttendance])

  const overallStats = useMemo(() => {
    const totalRecords = studentAttendance.length
    const presentRecords = studentAttendance.filter((record) => record.status === "Present").length
    return {
      total: totalRecords,
      present: presentRecords,
      percentage: totalRecords > 0 ? Math.round((presentRecords / totalRecords) * 100) : 0,
    }
  }, [studentAttendance])

  const tableColumns = [
    {
      key: "date",
      header: "Date",
      render: (value: string) => new Date(value).toLocaleDateString(),
    },
    {
      key: "subject",
      header: "Subject",
      render: (value: string) => (
        <div className="flex items-center space-x-2">
          <BookOpen className="w-4 h-4 text-gray-500" />
          <span className="font-medium">{value}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (value: string) => (
        <Badge variant={value === "Present" ? "default" : "destructive"} className="font-medium">
          {value}
        </Badge>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Student Dashboard</h1>
          <p className="text-gray-600">Welcome back, {student?.name}</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Calendar className="w-4 h-4" />
          <span>{new Date().toLocaleDateString()}</span>
        </div>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Overall Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <div className="text-2xl font-bold text-gray-900">{overallStats.percentage}%</div>
              {overallStats.percentage >= 75 ? (
                <TrendingUp className="w-5 h-5 text-green-500" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-500" />
              )}
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {overallStats.present} of {overallStats.total} classes attended
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Classes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{overallStats.total}</div>
            <p className="text-sm text-gray-600 mt-1">Across all subjects</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Classes Attended</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{overallStats.present}</div>
            <p className="text-sm text-gray-600 mt-1">Present in classes</p>
          </CardContent>
        </Card>
      </div>

      {/* Subject-wise Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Subject-wise Attendance</CardTitle>
          <CardDescription>Your attendance percentage for each subject</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(attendanceStats).map(([subject, stats]) => (
              <div key={subject} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{subject}</p>
                  <p className="text-sm text-gray-600">
                    {stats.present}/{stats.total} classes
                  </p>
                </div>
                <div className="text-right">
                  <div
                    className={`text-lg font-bold ${
                      stats.percentage >= 75
                        ? "text-green-600"
                        : stats.percentage >= 60
                          ? "text-yellow-600"
                          : "text-red-600"
                    }`}
                  >
                    {stats.percentage}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Attendance Records */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Attendance Records</CardTitle>
              <CardDescription>Your detailed attendance history</CardDescription>
            </div>
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {subjectsData.map((subject) => (
                  <SelectItem key={subject.id} value={subject.name}>
                    {subject.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {filteredAttendance.length > 0 ? (
            <Table
              columns={tableColumns}
              data={filteredAttendance.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())}
            />
          ) : (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No attendance records found for the selected filter.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
