"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

interface AuthWrapperProps {
  children: React.ReactNode
  requireAuth?: boolean
  allowedRoles?: string[]
}

export function AuthWrapper({ 
  children, 
  requireAuth = false, 
  allowedRoles = [] 
}: AuthWrapperProps) {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (requireAuth && status === "unauthenticated") {
      router.push("/auth/login")
    } else if (requireAuth && status === "authenticated" && allowedRoles.length > 0 && session?.user?.role) {
      if (!allowedRoles.includes(session.user.role)) {
        // Redirect based on role
        if (session.user.role === "ADMIN") {
          router.push("/admin")
        } else {
          router.push("/recruiter")
        }
      }
    }
  }, [session, status, router, requireAuth, allowedRoles])

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (requireAuth && status === "unauthenticated") {
    return null // Will redirect
  }

  if (requireAuth && allowedRoles.length > 0 && session?.user?.role && !allowedRoles.includes(session.user.role)) {
    return null // Will redirect
  }

  return <>{children}</>
}
