"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card"
import { Button } from "../../../components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select"
import { QRCodePlaceholder } from "../../../components/QRCodePlaceholder"
import { Badge } from "../../../components/ui/badge"
import subjectsData from "../../../data/subjects.json"
import studentsData from "../../../data/students.json"
import { QrCode, RefreshCw, Clock, BookOpen } from "lucide-react"

interface GenerateQRProps {
  studentId: number
}

export const GenerateQR: React.FC<GenerateQRProps> = ({ studentId }) => {
  const [selectedSubject, setSelectedSubject] = useState<string>("")
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [expiryTime, setExpiryTime] = useState<Date | null>(null)

  const student = studentsData.find((s) => s.id === studentId)

  const generateQRCode = async () => {
    if (!selectedSubject) return

    setIsGenerating(true)

    // Simulate QR generation delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const timestamp = new Date().toISOString()
    const qrData = `ATTENDANCE:${studentId}:${selectedSubject}:${timestamp}`
    setQrCode(qrData)

    // Set expiry time to 5 minutes from now
    const expiry = new Date()
    expiry.setMinutes(expiry.getMinutes() + 5)
    setExpiryTime(expiry)

    setIsGenerating(false)
  }

  const regenerateQRCode = () => {
    setQrCode(null)
    setExpiryTime(null)
    generateQRCode()
  }

  const selectedSubjectData = subjectsData.find((s) => s.name === selectedSubject)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Generate QR Code</h1>
        <p className="text-gray-600">Generate your attendance QR code for today's classes</p>
      </div>

      {/* Subject Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5" />
            <span>Select Subject</span>
          </CardTitle>
          <CardDescription>Choose the subject for which you want to generate the attendance QR code</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={selectedSubject} onValueChange={setSelectedSubject}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a subject" />
            </SelectTrigger>
            <SelectContent>
              {subjectsData.map((subject) => (
                <SelectItem key={subject.id} value={subject.name}>
                  <div className="flex flex-col">
                    <span className="font-medium">{subject.name}</span>
                    <span className="text-sm text-gray-500">
                      {subject.code} - {subject.teacher}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedSubjectData && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-blue-900">{selectedSubjectData.name}</p>
                  <p className="text-sm text-blue-700">{selectedSubjectData.code}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-blue-900">{selectedSubjectData.teacher}</p>
                  <p className="text-xs text-blue-700">{selectedSubjectData.schedule}</p>
                </div>
              </div>
            </div>
          )}

          <Button onClick={generateQRCode} disabled={!selectedSubject || isGenerating} className="w-full" size="lg">
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Generating QR Code...
              </>
            ) : (
              <>
                <QrCode className="w-4 h-4 mr-2" />
                Generate Attendance QR Code
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* QR Code Display */}
      {qrCode && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center space-x-2">
                  <QrCode className="w-5 h-5" />
                  <span>Your Attendance QR Code</span>
                </CardTitle>
                <CardDescription>Show this QR code to your teacher to mark attendance</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={regenerateQRCode}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Regenerate
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center space-y-4">
              <QRCodePlaceholder
                value={`${selectedSubject} - ${student?.name}`}
                size={250}
                className="bg-white p-4 rounded-lg border"
              />

              <div className="text-center space-y-2">
                <div className="flex items-center justify-center space-x-2">
                  <Badge variant="secondary" className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>Expires: {expiryTime?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 max-w-md">
                  This QR code is valid for 5 minutes. Your teacher can scan this code to mark your attendance for{" "}
                  <span className="font-medium">{selectedSubject}</span>.
                </p>
              </div>

              <div className="w-full max-w-md p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start space-x-2">
                  <div className="text-yellow-600 mt-0.5">⚠️</div>
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium mb-1">Important Notes:</p>
                    <ul className="space-y-1 text-xs">
                      <li>• QR code expires in 5 minutes</li>
                      <li>• Only valid for the selected subject</li>
                      <li>• Show this to your teacher during class</li>
                      <li>• Generate a new code if expired</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
