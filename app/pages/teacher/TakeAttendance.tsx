"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card"
import { Button } from "../../../components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select"
import { Badge } from "../../../components/ui/badge"
import { Alert, AlertDescription } from "../../../components/ui/alert"
import teacherAssignmentsData from "../../../data/teacher-assignments.json"
import studentsData from "../../../data/students.json"
import { QrCode, Camera, CheckCircle, Users, BookOpen, Clock } from "lucide-react"

interface AttendanceRecord {
  studentId: number
  studentName: string
  rollNumber: string
  status: "Present" | "Absent"
  timestamp?: Date
}

interface TeacherAssignment {
  subjectId: number
  subjectName: string
  subjectCode: string
  classes: string[]
}

export const TakeAttendance: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<string>("")
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [isScanning, setIsScanning] = useState(false)
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [lastScannedStudent, setLastScannedStudent] = useState<string | null>(null)
  const [teacherSubjects, setTeacherSubjects] = useState<TeacherAssignment[]>([])
  const [filteredStudents, setFilteredStudents] = useState<typeof studentsData>([])

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    if (currentUser.role === "teacher") {
      const teacherData = teacherAssignmentsData.find((t) => t.teacherId === currentUser.teacherId)
      if (teacherData) {
        setTeacherSubjects(teacherData.assignments)
      }
    }
  }, [])

  useEffect(() => {
    if (selectedSubject && selectedClass) {
      const classStudents = studentsData.filter((student) => student.class === selectedClass)
      setFilteredStudents(classStudents)
    } else {
      setFilteredStudents([])
    }
    setAttendanceRecords([])
    setLastScannedStudent(null)
  }, [selectedSubject, selectedClass])

  const selectedSubjectData = teacherSubjects.find((s) => s.subjectName === selectedSubject)

  const simulateQRScan = async () => {
    if (!selectedSubject || !selectedClass || filteredStudents.length === 0) return

    setIsScanning(true)

    await new Promise((resolve) => setTimeout(resolve, 2000))

    const randomStudent = filteredStudents[Math.floor(Math.random() * filteredStudents.length)]

    const existingRecord = attendanceRecords.find((record) => record.studentId === randomStudent.id)

    if (existingRecord) {
      setLastScannedStudent(`${randomStudent.name} (Already marked present)`)
    } else {
      const newRecord: AttendanceRecord = {
        studentId: randomStudent.id,
        studentName: randomStudent.name,
        rollNumber: randomStudent.rollNumber,
        status: "Present",
        timestamp: new Date(),
      }

      setAttendanceRecords((prev) => [...prev, newRecord])
      setLastScannedStudent(randomStudent.name)
    }

    setIsScanning(false)
  }

  const markStudentPresent = (studentId: number) => {
    const student = filteredStudents.find((s) => s.id === studentId)
    if (!student) return

    const existingRecord = attendanceRecords.find((record) => record.studentId === studentId)
    if (existingRecord) return

    const newRecord: AttendanceRecord = {
      studentId: student.id,
      studentName: student.name,
      rollNumber: student.rollNumber,
      status: "Present",
      timestamp: new Date(),
    }

    setAttendanceRecords((prev) => [...prev, newRecord])
  }

  const markAllAbsent = () => {
    const presentStudentIds = attendanceRecords.map((record) => record.studentId)
    const absentStudents = filteredStudents.filter((student) => !presentStudentIds.includes(student.id))

    const absentRecords: AttendanceRecord[] = absentStudents.map((student) => ({
      studentId: student.id,
      studentName: student.name,
      rollNumber: student.rollNumber,
      status: "Absent",
    }))

    setAttendanceRecords((prev) => [...prev, ...absentRecords])
  }

  const resetAttendance = () => {
    setAttendanceRecords([])
    setLastScannedStudent(null)
  }

  const presentCount = attendanceRecords.filter((record) => record.status === "Present").length
  const totalStudents = filteredStudents.length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Take Attendance</h1>
        <p className="text-gray-600">Scan QR codes or manually mark attendance for your assigned classes</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5" />
            <span>Select Subject & Class</span>
          </CardTitle>
          <CardDescription>Choose the subject and class for which you want to take attendance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Subject</label>
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a subject" />
              </SelectTrigger>
              <SelectContent>
                {teacherSubjects.map((subject) => (
                  <SelectItem key={subject.subjectId} value={subject.subjectName}>
                    <div className="flex flex-col">
                      <span className="font-medium">{subject.subjectName}</span>
                      <span className="text-sm text-gray-500">{subject.subjectCode}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedSubject && selectedSubjectData && (
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Class</label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  {selectedSubjectData.classes.map((className) => (
                    <SelectItem key={className} value={className}>
                      {className}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {selectedSubjectData && selectedClass && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-blue-900">{selectedSubjectData.subjectName}</p>
                  <p className="text-sm text-blue-700">
                    {selectedSubjectData.subjectCode} - Class {selectedClass}
                  </p>
                  <p className="text-xs text-blue-600 mt-1">{totalStudents} students enrolled</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-blue-900">Today's Class</p>
                  <p className="text-xs text-blue-700 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedSubject && selectedClass && totalStudents > 0 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <QrCode className="w-5 h-5" />
                <span>QR Code Scanner</span>
              </CardTitle>
              <CardDescription>Students can show their QR codes to mark attendance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center space-y-4">
                <div className="w-64 h-64 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                  {isScanning ? (
                    <div className="text-center">
                      <Camera className="w-12 h-12 mx-auto mb-2 text-blue-500 animate-pulse" />
                      <p className="text-sm text-gray-600">Scanning QR Code...</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <QrCode className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                      <p className="text-sm text-gray-600">QR Scanner Area</p>
                      <p className="text-xs text-gray-500">Students show QR here</p>
                    </div>
                  )}
                </div>

                <Button onClick={simulateQRScan} disabled={isScanning} size="lg" className="w-full max-w-xs">
                  {isScanning ? "Scanning..." : "Simulate QR Scan"}
                </Button>

                {lastScannedStudent && (
                  <Alert className="max-w-md">
                    <CheckCircle className="w-4 h-4" />
                    <AlertDescription>
                      <strong>Last scanned:</strong> {lastScannedStudent}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Students</p>
                    <p className="text-2xl font-bold text-gray-900">{totalStudents}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-600">Present</p>
                    <p className="text-2xl font-bold text-green-600">{presentCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-red-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-600">Remaining</p>
                    <p className="text-2xl font-bold text-red-600">{totalStudents - attendanceRecords.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Manual Attendance - {selectedClass}</CardTitle>
                  <CardDescription>Mark students present manually or finalize attendance</CardDescription>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={resetAttendance} size="sm">
                    Reset
                  </Button>
                  <Button onClick={markAllAbsent} variant="secondary" size="sm">
                    Mark Remaining Absent
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {filteredStudents.map((student) => {
                  const record = attendanceRecords.find((r) => r.studentId === student.id)
                  return (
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
                          <p className="text-sm text-gray-500">
                            {student.rollNumber} - {student.class}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {record ? (
                          <Badge variant={record.status === "Present" ? "default" : "destructive"}>
                            {record.status}
                            {record.timestamp && (
                              <span className="ml-1 text-xs">
                                {record.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </span>
                            )}
                          </Badge>
                        ) : (
                          <Button size="sm" onClick={() => markStudentPresent(student.id)}>
                            Mark Present
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {selectedSubject && selectedClass && totalStudents === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Users className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">No students found for class {selectedClass}</p>
              <p className="text-sm text-gray-500">Please check if students are enrolled in this class</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
