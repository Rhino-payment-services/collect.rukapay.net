"use client"

import { useState, useEffect, useCallback } from "react"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Pagination } from "@/components/ui/pagination"
import { LogOut, Users, CheckCircle, Store, User } from "lucide-react"

interface Subscriber {
  id: string
  firstName: string
  middleName?: string
  lastName: string
  phoneNumber: string
  deviceType: "ANDROID" | "IOS"
  collectionType: "SUBSCRIBER" | "MERCHANT"
  createdAt: string
}

interface PaginationInfo {
  page: number
  limit: number
  totalCount: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

function RecruiterPageContent() {
  const { data: session } = useSession()
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    totalCount: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false
  })
  const [isLoading, setIsLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [activeTab, setActiveTab] = useState("QUESTIONNAIRE")
  const [currentPage, setCurrentPage] = useState(1)
  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    phoneNumber: "",
    deviceType: "ANDROID" as "ANDROID" | "IOS",
    collectionType: "SUBSCRIBER" as "SUBSCRIBER" | "MERCHANT"
  })

  const fetchSubscribers = useCallback(async () => {
    // Don't fetch data when on questionnaire tab
    if (activeTab === "QUESTIONNAIRE") {
      return
    }
    
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "10",
        type: activeTab
      })
      
      const response = await fetch(`/api/recruiter/subscribers?${params}`)
      if (response.ok) {
        const data = await response.json()
        setSubscribers(data.subscribers)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error("Failed to fetch subscribers:", error)
    }
  }, [currentPage, activeTab])

  useEffect(() => {
    if (session?.user?.role === "RECRUITER") {
      fetchSubscribers()
    }
  }, [session, activeTab, currentPage, fetchSubscribers])

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
    setCurrentPage(1)
    
    // Update form collection type when switching to specific tabs (not questionnaire)
    if (tab !== "QUESTIONNAIRE") {
      setFormData(prev => ({
        ...prev,
        collectionType: tab as "SUBSCRIBER" | "MERCHANT"
      }))
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Set collection type based on active tab if not on "QUESTIONNAIRE" tab
    const submissionData = {
      ...formData,
      collectionType: activeTab === "QUESTIONNAIRE" ? formData.collectionType : activeTab as "SUBSCRIBER" | "MERCHANT"
    }

    try {
      const response = await fetch("/api/recruiter/subscribers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submissionData),
      })

      if (response.ok) {
        setFormData({
          firstName: "",
          middleName: "",
          lastName: "",
          phoneNumber: "",
          deviceType: "ANDROID",
          collectionType: "SUBSCRIBER"
        })
        setShowSuccess(true)
        // Switch to the appropriate tab based on collection type
        if (submissionData.collectionType === "MERCHANT") {
          setActiveTab("MERCHANT")
        } else {
          setActiveTab("SUBSCRIBER")
        }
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
                RukaProof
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
            Entry added successfully!
          </div>
        )}

        {/* Main Collection Interface */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5" />
              My Collection ({pagination.totalCount})
            </CardTitle>
            <CardDescription>
              Collect and manage subscriber or merchant information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={handleTabChange}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="QUESTIONNAIRE">
                  <User className="h-4 w-4 mr-1" />
                  Questionnaire
                </TabsTrigger>
                <TabsTrigger value="SUBSCRIBER">
                  <User className="h-4 w-4 mr-1" />
                  Subscribers
                </TabsTrigger>
                <TabsTrigger value="MERCHANT">
                  <Store className="h-4 w-4 mr-1" />
                  Merchants
                </TabsTrigger>
              </TabsList>
              
              {/* Questionnaire Tab */}
              <TabsContent value="QUESTIONNAIRE">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Collect Information</CardTitle>
                    <CardDescription>
                      Fill out the questionnaire to collect subscriber or merchant information for RukaPay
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
                        <Label htmlFor="collectionType">Collection Type *</Label>
                        <Select
                          id="collectionType"
                          value={formData.collectionType}
                          onChange={(e) => setFormData({ ...formData, collectionType: e.target.value as "SUBSCRIBER" | "MERCHANT" })}
                          required
                        >
                          <option value="SUBSCRIBER">Subscriber</option>
                          <option value="MERCHANT">Merchant</option>
                        </Select>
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
                        {isLoading ? "Adding..." : "Add Entry"}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Subscribers Tab */}
              <TabsContent value="SUBSCRIBER">
                <div className="space-y-3">
                  {subscribers.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      No subscribers added yet
                    </div>
                  ) : (
                    subscribers.map((subscriber) => (
                      <div
                        key={subscriber.id}
                        className="p-3 bg-gray-50 rounded-lg border"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="font-medium text-gray-900">
                                {subscriber.firstName} {subscriber.middleName} {subscriber.lastName}
                              </div>
                              <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                                <User className="h-3 w-3 inline mr-1" />Subscriber
                              </span>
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
                </div>
                
                {pagination.totalPages > 1 && (
                  <div className="mt-4">
                    <Pagination
                      currentPage={pagination.page}
                      totalPages={pagination.totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}
              </TabsContent>

              {/* Merchants Tab */}
              <TabsContent value="MERCHANT">
                <div className="space-y-3">
                  {subscribers.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      No merchants added yet
                    </div>
                  ) : (
                    subscribers.map((subscriber) => (
                      <div
                        key={subscriber.id}
                        className="p-3 bg-gray-50 rounded-lg border"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="font-medium text-gray-900">
                                {subscriber.firstName} {subscriber.middleName} {subscriber.lastName}
                              </div>
                              <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                                <Store className="h-3 w-3 inline mr-1" />Merchant
                              </span>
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
                </div>
                
                {pagination.totalPages > 1 && (
                  <div className="mt-4">
                    <Pagination
                      currentPage={pagination.page}
                      totalPages={pagination.totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}
              </TabsContent>
            </Tabs>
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

