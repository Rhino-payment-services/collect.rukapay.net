import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { smsService } from "@/lib/sms"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { message, targetRecruiters } = await request.json()

    if (!message) {
      return NextResponse.json({ message: "Message is required" }, { status: 400 })
    }

    // Get subscribers based on target recruiters
    const whereClause: {
      recruiterId?: { in: string[] }
    } = {}
    
    if (targetRecruiters && targetRecruiters.length > 0) {
      whereClause.recruiterId = { in: targetRecruiters }
    }

    const subscribers = await prisma.subscriber.findMany({
      where: whereClause,
      include: {
        recruiter: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    if (subscribers.length === 0) {
      return NextResponse.json({ 
        message: "No subscribers found",
        sent: 0,
        failed: 0
      })
    }

    let sentCount = 0
    let failedCount = 0
    const results = []

    // Send SMS to each subscriber
    for (const subscriber of subscribers) {
      try {
        const formattedPhoneNumber = smsService.formatPhoneNumber(subscriber.phoneNumber)
        
        if (smsService.validatePhoneNumber(formattedPhoneNumber)) {
          const smsResult = await smsService.sendPromotionalSms(
            formattedPhoneNumber,
            subscriber.firstName,
            message
          )
          
          if (smsResult.status === 'OK') {
            sentCount++
            results.push({
              subscriberId: subscriber.id,
              name: `${subscriber.firstName} ${subscriber.lastName}`,
              phoneNumber: formattedPhoneNumber,
              status: 'sent',
              messageId: smsResult.messageId
            })
          } else {
            failedCount++
            results.push({
              subscriberId: subscriber.id,
              name: `${subscriber.firstName} ${subscriber.lastName}`,
              phoneNumber: formattedPhoneNumber,
              status: 'failed',
              error: smsResult.errorMessage
            })
          }
        } else {
          failedCount++
          results.push({
            subscriberId: subscriber.id,
            name: `${subscriber.firstName} ${subscriber.lastName}`,
            phoneNumber: subscriber.phoneNumber,
            status: 'failed',
            error: 'Invalid phone number format'
          })
        }
      } catch (error) {
        failedCount++
        results.push({
          subscriberId: subscriber.id,
          name: `${subscriber.firstName} ${subscriber.lastName}`,
          phoneNumber: subscriber.phoneNumber,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return NextResponse.json({
      message: "Promotional SMS campaign completed",
      total: subscribers.length,
      sent: sentCount,
      failed: failedCount,
      results: results
    })

  } catch (error) {
    console.error("Error sending promotional SMS:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    // Get subscriber statistics
    const totalSubscribers = await prisma.subscriber.count()
    
    const subscribersByRecruiter = await prisma.subscriber.groupBy({
      by: ['recruiterId'],
      _count: {
        recruiterId: true
      }
    })

    // Get recruiter details separately
    const recruiterIds = subscribersByRecruiter.map(item => item.recruiterId)
    const recruiters = await prisma.user.findMany({
      where: {
        id: {
          in: recruiterIds
        }
      },
      select: {
        id: true,
        name: true,
        email: true
      }
    })

    // Combine the data
    const subscribersByRecruiterWithDetails = subscribersByRecruiter.map(item => {
      const recruiter = recruiters.find(r => r.id === item.recruiterId)
      return {
        ...item,
        recruiter: recruiter || null
      }
    })

    const subscribersByDevice = await prisma.subscriber.groupBy({
      by: ['deviceType'],
      _count: {
        deviceType: true
      }
    })

    return NextResponse.json({
      totalSubscribers,
      subscribersByRecruiter: subscribersByRecruiterWithDetails,
      subscribersByDevice
    })

  } catch (error) {
    console.error("Error fetching subscriber statistics:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
