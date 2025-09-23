import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma, testDatabaseConnection } from "@/lib/prisma"
import { smsService } from "@/lib/sms"

export async function GET(request: NextRequest) {
  try {
    // Test database connection first
    const dbConnected = await testDatabaseConnection()
    if (!dbConnected) {
      return NextResponse.json({ message: "Database connection failed" }, { status: 500 })
    }

    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "RECRUITER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const collectionType = searchParams.get('type') || 'ALL'
    const skip = (page - 1) * limit

    // Build where clause
    const whereClause: {
      recruiterId: string
      collectionType?: string
    } = {
      recruiterId: session.user.id
    }

    if (collectionType !== 'ALL') {
      whereClause.collectionType = collectionType
    }

    // Get total count for pagination
    const totalCount = await prisma.subscriber.count({
      where: whereClause
    })

    const subscribers = await prisma.subscriber.findMany({
      where: whereClause,
      orderBy: {
        createdAt: "desc"
      },
      skip,
      take: limit
    })

    const formattedSubscribers = subscribers.map((subscriber) => ({
      id: subscriber.id,
      firstName: subscriber.firstName,
      middleName: subscriber.middleName,
      lastName: subscriber.lastName,
      phoneNumber: subscriber.phoneNumber,
      deviceType: subscriber.deviceType,
      collectionType: subscriber.collectionType,
      createdAt: subscriber.createdAt.toISOString()
    }))

    return NextResponse.json({
      subscribers: formattedSubscribers,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNextPage: page < Math.ceil(totalCount / limit),
        hasPrevPage: page > 1
      }
    })
  } catch (error) {
    console.error("Error fetching subscribers:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    // Test database connection first
    const dbConnected = await testDatabaseConnection()
    if (!dbConnected) {
      return NextResponse.json({ message: "Database connection failed" }, { status: 500 })
    }

    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "RECRUITER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { firstName, middleName, lastName, phoneNumber, deviceType, collectionType } = await request.json()

    if (!firstName || !lastName || !phoneNumber || !deviceType || !collectionType) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 })
    }

    // Check if subscriber with this phone number already exists
    const existingSubscriber = await prisma.subscriber.findFirst({
      where: { phoneNumber }
    })

    if (existingSubscriber) {
      return NextResponse.json({ message: "Subscriber with this phone number already exists" }, { status: 400 })
    }

    // Create subscriber
    const subscriber = await prisma.subscriber.create({
      data: {
        firstName,
        middleName: middleName || null,
        lastName,
        phoneNumber,
        deviceType: deviceType as "ANDROID" | "IOS",
        collectionType: collectionType as "SUBSCRIBER" | "MERCHANT",
        recruiterId: session.user.id
      }
    })

    // Send SMS invitation with app store link
    try {
      const formattedPhoneNumber = smsService.formatPhoneNumber(phoneNumber);
      
      if (smsService.validatePhoneNumber(formattedPhoneNumber)) {
        const smsResult = await smsService.sendAppInvitation(
          formattedPhoneNumber,
          firstName,
          deviceType as "ANDROID" | "IOS"
        );
        
        console.log(`SMS sent to ${firstName} (${formattedPhoneNumber}):`, smsResult);
      } else {
        console.warn(`Invalid phone number format: ${phoneNumber}`);
      }
    } catch (smsError) {
      console.error("Failed to send SMS invitation:", smsError);
      // Don't fail the subscriber creation if SMS fails
    }

    return NextResponse.json({
      id: subscriber.id,
      firstName: subscriber.firstName,
      middleName: subscriber.middleName,
      lastName: subscriber.lastName,
      phoneNumber: subscriber.phoneNumber,
      deviceType: subscriber.deviceType,
      collectionType: subscriber.collectionType,
      createdAt: subscriber.createdAt.toISOString()
    }, { status: 201 })
  } catch (error) {
    console.error("Error creating subscriber:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
