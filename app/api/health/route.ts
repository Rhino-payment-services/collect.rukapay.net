import { NextResponse } from "next/server"
import { testDatabaseConnection } from "@/lib/prisma"

export async function GET() {
  try {
    const health = {
      status: "ok",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      checks: {
        database: false,
        environment: false
      }
    }

    // Check database connection
    try {
      health.checks.database = await testDatabaseConnection()
    } catch (error) {
      console.error("Database health check failed:", error)
    }

    // Check environment variables
    const requiredEnvVars = ['DATABASE_URL', 'NEXTAUTH_SECRET', 'NEXTAUTH_URL']
    health.checks.environment = requiredEnvVars.every(varName => !!process.env[varName])

    const statusCode = health.checks.database && health.checks.environment ? 200 : 503
    
    return NextResponse.json(health, { status: statusCode })
  } catch (error) {
    console.error("Health check failed:", error)
    return NextResponse.json(
      { 
        status: "error", 
        message: "Health check failed",
        error: error instanceof Error ? error.message : "Unknown error"
      }, 
      { status: 500 }
    )
  }
}
