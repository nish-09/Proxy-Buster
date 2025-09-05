"use client"

import type React from "react"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card"
import { Badge } from "../../../components/ui/badge"
import { Progress } from "../../../components/ui/progress"
import attendanceData from "../../../data/attendance.json"
import subjectsData from "../../../data/subjects.json"
import studentsData from "../../../data/students.json"
import { BarChart3, TrendingDown, Users, AlertTriangle, Award, BookOpen } from "lucide-react"

interface StudentStats {
  id: number
  name: string
  rollNumber: string
  totalClasses: number
  presentClasses: number
  percentage: number
  status: "excellent" | "good" | "warning" | "critical"
}

interface SubjectStats {
  name: string
  code: string
  teacher: string
  totalClasses: number
  averageAttendance: number
  studentsCount: number
}

export const Reports: React.FC = () => {
  const studentStats = useMemo(() => {
    const stats: StudentStats[] = studentsData.map((student) => {
      const studentRecords = attendanceData.filter((record) => record.studentId === student.id)
      const presentRecords = studentRecords.filter((record) => record.status === "Present")
      const percentage =
        studentRecords.length > 0 ? Math.round((presentRecords.length / studentRecords.length) * 100) : 0

      let status: StudentStats["status"] = "critical"
      if (percentage >= 90) status = "excellent"
      else if (percentage >= 75) status = "good"
      else if (percentage >= 60) status = "warning"

      return {
        id: student.id,
        name: student.name,
        rollNumber: student.rollNumber,
        totalClasses: studentRecords.length,
        presentClasses: presentRecords.length,
        percentage,
        status,
      }
    })

    return stats.sort((a, b) => a.percentage - b.percentage)
  }, [])

  const subjectStats = useMemo(() => {
    const stats: SubjectStats[] = subjectsData.map((subject) => {
      const subjectRecords = attendanceData.filter((record) => record.subject === subject.name)
      const presentRecords = subjectRecords.filter((record) => record.status === "Present")
      const uniqueStudents = new Set(subjectRecords.map((record) => record.studentId)).size
      const averageAttendance =
        subjectRecords.length > 0 ? Math.round((presentRecords.length / subjectRecords.length) * 100) : 0

      return {
        name: subject.name,
        code: subject.code,
        teacher: subject.teacher,
        totalClasses: subjectRecords.length,
        averageAttendance,
        studentsCount: uniqueStudents,
      }
    })

    return stats.sort((a, b) => b.averageAttendance - a.averageAttendance)
  }, [])

  const overallStats = useMemo(() => {
    const totalRecords = attendanceData.length
    const presentRecords = attendanceData.filter((record) => record.status === "Present").length
    const overallPercentage = totalRecords > 0 ? Math.round((presentRecords / totalRecords) * 100) : 0

    const excellentStudents = studentStats.filter((s) => s.status === "excellent").length
    const criticalStudents = studentStats.filter((s) => s.status === "critical").length

    return {
      totalRecords,
      presentRecords,
      overallPercentage,
      excellentStudents,
      criticalStudents,
      totalStudents: studentsData.length,
    }
  }, [studentStats])

  const topDefaulters = studentStats.slice(0, 5)
  const topPerformers = [...studentStats].reverse().slice(0, 5)

  const getStatusColor = (status: StudentStats["status"]) => {
    switch (status) {
      case "excellent":
        return "bg-green-500"
      case "good":
        return "bg-blue-500"
      case "warning":
        return "bg-yellow-500"
      case "critical":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusBadge = (status: StudentStats["status"]) => {
    const variants = {
      excellent: "default",
      good: "secondary",
      warning: "secondary",
      critical: "destructive",
    } as const

    return (
      <Badge variant={variants[status]} className="capitalize">
        {status}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Attendance Reports</h1>
        <p className="text-gray-600">Comprehensive analytics and insights on student attendance</p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Overall Attendance</p>
                <p className="text-2xl font-bold text-blue-600">{overallStats.overallPercentage}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Excellent Students</p>
                <p className="text-2xl font-bold text-green-600">{overallStats.excellentStudents}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">At Risk Students</p>
                <p className="text-2xl font-bold text-red-600">{overallStats.criticalStudents}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total Students</p>
                <p className="text-2xl font-bold text-gray-900">{overallStats.totalStudents}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subject-wise Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5" />
            <span>Subject-wise Performance</span>
          </CardTitle>
          <CardDescription>Average attendance percentage for each subject</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {subjectStats.map((subject) => (
              <div key={subject.name} className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div>
                      <p className="font-medium text-gray-900">{subject.name}</p>
                      <p className="text-sm text-gray-500">
                        {subject.code} • {subject.teacher} • {subject.studentsCount} students
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">{subject.averageAttendance}%</p>
                      <p className="text-sm text-gray-500">{subject.totalClasses} classes</p>
                    </div>
                  </div>
                  <Progress value={subject.averageAttendance} className="h-2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Defaulters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-red-600">
              <TrendingDown className="w-5 h-5" />
              <span>Students Needing Attention</span>
            </CardTitle>
            <CardDescription>Students with lowest attendance percentages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topDefaulters.map((student, index) => (
                <div key={student.id} className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center justify-center w-8 h-8 bg-red-100 rounded-full text-red-600 font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{student.name}</p>
                    <p className="text-sm text-gray-500">{student.rollNumber}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(student.status)}`} />
                      <span className="font-bold text-red-600">{student.percentage}%</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {student.presentClasses}/{student.totalClasses} classes
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Performers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-green-600">
              <Award className="w-5 h-5" />
              <span>Top Performers</span>
            </CardTitle>
            <CardDescription>Students with highest attendance percentages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topPerformers.map((student, index) => (
                <div key={student.id} className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-full text-green-600 font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{student.name}</p>
                    <p className="text-sm text-gray-500">{student.rollNumber}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(student.status)}`} />
                      <span className="font-bold text-green-600">{student.percentage}%</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {student.presentClasses}/{student.totalClasses} classes
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Student List */}
      <Card>
        <CardHeader>
          <CardTitle>All Students Overview</CardTitle>
          <CardDescription>Complete attendance summary for all students</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {studentStats.map((student) => (
              <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600">
                      {student.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{student.name}</p>
                    <p className="text-sm text-gray-500">{student.rollNumber}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm text-gray-600">
                      {student.presentClasses}/{student.totalClasses} classes
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(student.status)}`} />
                    <span className="font-bold text-lg">{student.percentage}%</span>
                  </div>
                  {getStatusBadge(student.status)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
