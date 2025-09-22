"use client"

import { useState, useEffect } from "react"
import { useSession, signOut } from "next-auth/react"
// Removed unused useRouter import
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select } from "@/components/ui/select"
import { Logo } from "@/components/ui/logo"
import { AuthWrapper } from "@/components/auth/auth-wrapper"
import { AppStoreLinks } from "@/components/ui/app-store-links"
import { LogOut, Users, CheckCircle } from "lucide-react"

interface Subscriber {
  id: string
  firstName: string
  middleName?: string
  lastName: string
  phoneNumber: string
  deviceType: "ANDROID" | "IOS"
  createdAt: string
}

function RecruiterPageContent() {
  const { data: session } = useSession()
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    phoneNumber: "",
    deviceType: "ANDROID" as "ANDROID" | "IOS"
  })

  useEffect(() => {
    if (session?.user?.role === "RECRUITER") {
      fetchSubscribers()
    }
  }, [session])

  const fetchSubscribers = async () => {
    try {
      const response = await fetch("/api/recruiter/subscribers")
      if (response.ok) {
        const data = await response.json()
        setSubscribers(data)
      }
    } catch (error) {
      console.error("Failed to fetch subscribers:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("/api/recruiter/subscribers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setFormData({
          firstName: "",
          middleName: "",
          lastName: "",
          phoneNumber: "",
          deviceType: "ANDROID"
        })
        setShowSuccess(true)
        fetchSubscribers()
        setTimeout(() => setShowSuccess(false), 3000)
      } else {
        const error = await response.json()
        alert(error.message || "Failed to add subscriber")
      }
    } catch {
      alert("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/auth/login" })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Logo width={24} height={24} />
              <h1 className="ml-2 text-lg font-semibold text-gray-900">
                Collect
              </h1>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="flex items-center gap-1"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto py-4 px-4">
        {/* Success Message */}
        {showSuccess && (
          <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Subscriber added successfully!
          </div>
        )}

        {/* Collection Form */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl">Add New Subscriber</CardTitle>
            <CardDescription>
              Collect subscriber information for RukaPay
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  required
                  placeholder="Enter first name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="middleName">Middle Name</Label>
                <Input
                  id="middleName"
                  value={formData.middleName}
                  onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
                  placeholder="Enter middle name (optional)"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  required
                  placeholder="Enter last name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number *</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  required
                  placeholder="Enter phone number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deviceType">Device Type *</Label>
                <Select
                  id="deviceType"
                  value={formData.deviceType}
                  onChange={(e) => setFormData({ ...formData, deviceType: e.target.value as "ANDROID" | "IOS" })}
                  required
                >
                  <option value="ANDROID">Android</option>
                  <option value="IOS">iOS</option>
                </Select>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? "Adding..." : "Add Subscriber"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Subscribers List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5" />
              My Subscribers ({subscribers.length})
            </CardTitle>
            <CardDescription>
              Recently added subscribers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {subscribers.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  No subscribers added yet
                </div>
              ) : (
                subscribers.slice(0, 5).map((subscriber) => (
                  <div
                    key={subscriber.id}
                    className="p-3 bg-gray-50 rounded-lg border"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium text-gray-900">
                          {subscriber.firstName} {subscriber.middleName} {subscriber.lastName}
                        </div>
                        <div className="text-sm text-gray-600">
                          {subscriber.phoneNumber}
                        </div>
                        <div className="text-xs text-gray-500">
                          {subscriber.deviceType} • {new Date(subscriber.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
              {subscribers.length > 5 && (
                <div className="text-center text-sm text-gray-500 pt-2">
                  And {subscribers.length - 5} more...
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* App Store Links */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Share RukaPay App</CardTitle>
            <CardDescription>
              Help your subscribers download the official RukaPay app
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AppStoreLinks variant="detailed" />
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

export default function RecruiterPage() {
  return (
    <AuthWrapper requireAuth={true} allowedRoles={["RECRUITER"]}>
      <RecruiterPageContent />
    </AuthWrapper>
  )
}

