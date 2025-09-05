import type React from "react"

interface QRCodePlaceholderProps {
  value?: string
  size?: number
  className?: string
}

export const QRCodePlaceholder: React.FC<QRCodePlaceholderProps> = ({
  value = "Sample QR Code",
  size = 200,
  className = "",
}) => {
  return (
    <div className={`flex flex-col items-center space-y-4 ${className}`}>
      <div
        className="bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center rounded-lg"
        style={{ width: size, height: size }}
      >
        <div className="text-center p-4">
          <div className="text-2xl mb-2">📱</div>
          <div className="text-sm text-gray-600 font-medium">QR Code</div>
          <div className="text-xs text-gray-500 mt-1">Scan to mark attendance</div>
        </div>
      </div>
      <div className="text-sm text-gray-600 text-center max-w-xs">
        <p className="font-medium">Attendance QR Code</p>
        <p className="text-xs mt-1">{value}</p>
      </div>
    </div>
  )
}
