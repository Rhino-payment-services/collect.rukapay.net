import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const recruiters = await prisma.user.findMany({
      where: {
        role: "RECRUITER"
      },
      include: {
        _count: {
          select: {
            subscribers: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    const formattedRecruiters = recruiters.map(recruiter => ({
      id: recruiter.id,
      name: recruiter.name,
      email: recruiter.email,
      createdAt: recruiter.createdAt.toISOString(),
      subscriberCount: recruiter._count.subscribers
    }))

    return NextResponse.json(formattedRecruiters)
  } catch (error) {
    console.error("Error fetching recruiters:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { name, email, password } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json({ message: "User with this email already exists" }, { status: 400 })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create recruiter
    const recruiter = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "RECRUITER"
      }
    })

    return NextResponse.json({
      id: recruiter.id,
      name: recruiter.name,
      email: recruiter.email,
      createdAt: recruiter.createdAt.toISOString()
    }, { status: 201 })
  } catch (error) {
    console.error("Error creating recruiter:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
