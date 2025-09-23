"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Logo } from "@/components/ui/logo"
import { AppStoreLinks } from "@/components/ui/app-store-links"
import { UserPlus, Users } from "lucide-react"

export function HomePage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "authenticated") {
      if (session.user.role === "ADMIN") {
        router.push("/admin")
      } else {
        router.push("/recruiter")
      }
    }
  }, [session, status, router])

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (status === "authenticated") {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Logo 
            className="justify-center mb-4" 
            width={80} 
            height={80} 
            showText={true}
          />
          <h1 className="text-3xl font-bold text-gray-900">Collect</h1>
          <p className="mt-2 text-gray-600">
            Mobile app for ground agents to collect subscriber information
          </p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle>Welcome to RukaPay Collect</CardTitle>
            <CardDescription>
              Sign in to access your account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => router.push("/auth/login")}
              className="w-full"
              size="lg"
            >
              Sign In
            </Button>
            
            <div className="text-center text-sm text-gray-500">
              <p>For ground agents recruiting subscribers</p>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <div className="flex items-center justify-center gap-4 text-sm text-gray-500 mb-6">
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>Mobile Friendly</span>
            </div>
            <div className="flex items-center gap-1">
              <UserPlus className="h-4 w-4" />
              <span>PWA Ready</span>
            </div>
          </div>
          
          {/* App Store Links */}
          <AppStoreLinks variant="compact" showTitle={false} />
        </div>
      </div>
    </div>
  )
}
