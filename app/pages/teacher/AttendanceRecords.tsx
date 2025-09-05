"use client"

import type React from "react"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select"
import { Input } from "../../../components/ui/input"
import { Badge } from "../../../components/ui/badge"
import { Button } from "../../../components/ui/button"
import { Table } from "../../../components/Table"
import attendanceData from "../../../data/attendance.json"
import subjectsData from "../../../data/subjects.json"
import studentsData from "../../../data/students.json"
import { Search, Filter, Download, Calendar, Users, BookOpen } from "lucide-react"

export const AttendanceRecords: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<string>("all")
  const [selectedDate, setSelectedDate] = useState<string>("all")
  const [searchTerm, setSearchTerm] = useState<string>("")

  const filteredRecords = useMemo(() => {
    let filtered = attendanceData

    // Filter by subject
    if (selectedSubject !== "all") {
      filtered = filtered.filter((record) => record.subject === selectedSubject)
    }

    // Filter by date
    if (selectedDate !== "all") {
      filtered = filtered.filter((record) => record.date === selectedDate)
    }

    // Filter by search term (student name or roll number)
    if (searchTerm) {
      filtered = filtered.filter((record) => {
        const student = studentsData.find((s) => s.id === record.studentId)
        return (
          student?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student?.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
        )
      })
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [selectedSubject, selectedDate, searchTerm])

  const attendanceStats = useMemo(() => {
    const stats = {
      totalRecords: filteredRecords.length,
      presentCount: filteredRecords.filter((r) => r.status === "Present").length,
      absentCount: filteredRecords.filter((r) => r.status === "Absent").length,
    }

    return {
      ...stats,
      presentPercentage: stats.totalRecords > 0 ? Math.round((stats.presentCount / stats.totalRecords) * 100) : 0,
    }
  }, [filteredRecords])

  const uniqueDates = useMemo(() => {
    const dates = [...new Set(attendanceData.map((record) => record.date))].sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime(),
    )
    return ["all", ...dates]
  }, [])

  const tableColumns = [
    {
      key: "date",
      header: "Date",
      render: (value: string) => (
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-gray-500" />
          <span>{new Date(value).toLocaleDateString()}</span>
        </div>
      ),
    },
    {
      key: "studentName",
      header: "Student",
      render: (_: any, row: any) => {
        const student = studentsData.find((s) => s.id === row.studentId)
        return (
          <div>
            <p className="font-medium text-gray-900">{student?.name}</p>
            <p className="text-sm text-gray-500">{student?.rollNumber}</p>
          </div>
        )
      },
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

  const exportData = () => {
    const csvContent = [
      ["Date", "Student Name", "Roll Number", "Subject", "Status"],
      ...filteredRecords.map((record) => {
        const student = studentsData.find((s) => s.id === record.studentId)
        return [
          new Date(record.date).toLocaleDateString(),
          student?.name || "",
          student?.rollNumber || "",
          record.subject,
          record.status,
        ]
      }),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `attendance-records-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Attendance Records</h1>
          <p className="text-gray-600">View and manage student attendance records</p>
        </div>
        <Button onClick={exportData} className="flex items-center space-x-2">
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Total Records</p>
                <p className="text-2xl font-bold text-gray-900">{attendanceStats.totalRecords}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Present</p>
                <p className="text-2xl font-bold text-green-600">{attendanceStats.presentCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-red-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Absent</p>
                <p className="text-2xl font-bold text-red-600">{attendanceStats.absentCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 bg-blue-500 rounded-full" />
              <div>
                <p className="text-sm font-medium text-gray-600">Attendance Rate</p>
                <p className="text-2xl font-bold text-blue-600">{attendanceStats.presentPercentage}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5" />
            <span>Filters</span>
          </CardTitle>
          <CardDescription>Filter attendance records by subject, date, or student</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Subject</label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="All subjects" />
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

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Date</label>
              <Select value={selectedDate} onValueChange={setSelectedDate}>
                <SelectTrigger>
                  <SelectValue placeholder="All dates" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Dates</SelectItem>
                  {uniqueDates.slice(1).map((date) => (
                    <SelectItem key={date} value={date}>
                      {new Date(date).toLocaleDateString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Search Student</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search by name or roll number"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Records</CardTitle>
          <CardDescription>
            Showing {filteredRecords.length} records
            {selectedSubject !== "all" && ` for ${selectedSubject}`}
            {selectedDate !== "all" && ` on ${new Date(selectedDate).toLocaleDateString()}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredRecords.length > 0 ? (
            <Table columns={tableColumns} data={filteredRecords} />
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium mb-2">No records found</p>
              <p className="text-sm">Try adjusting your filters to see more results.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
