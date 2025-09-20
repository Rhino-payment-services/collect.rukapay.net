import Image from "next/image"
import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  width?: number
  height?: number
  showText?: boolean
}

export function Logo({ 
  className, 
  width = 40, 
  height = 40, 
  showText = false 
}: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Image
        src="/rukapay-logo.png"
        alt="RukaPay Logo"
        width={width}
        height={height}
        className="object-contain"
        priority
      />
      {showText && (
        <span className="font-bold text-lg text-gray-900">
          RukaPay
        </span>
      )}
    </div>
  )
}
