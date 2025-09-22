const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const prisma = new PrismaClient()

async function createAdminUser() {
  try {
    // Get admin credentials from environment variables
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@rukapay.co.ug'
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
    const adminName = process.env.ADMIN_NAME || 'Admin User'

    // Validate required environment variables
    if (!process.env.ADMIN_PASSWORD) {
      console.warn('⚠️  ADMIN_PASSWORD not set in environment variables. Using default password.')
      console.warn('   Please set ADMIN_PASSWORD in your .env file for security.')
    }

    // Check if admin already exists
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    })

    if (existingAdmin) {
      console.log('✅ Admin user already exists:', existingAdmin.email)
      return
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash(adminPassword, 12)
    
    const admin = await prisma.user.create({
      data: {
        name: adminName,
        email: adminEmail,
        password: hashedPassword,
        role: 'ADMIN'
      }
    })

    console.log('✅ Admin user created successfully:')
    console.log(`   Email: ${adminEmail}`)
    console.log(`   Name: ${adminName}`)
    console.log(`   Password: ${adminPassword}`)
    console.log('   Please change the password after first login.')
  } catch (error) {
    console.error('❌ Error creating admin user:', error)
    // Don't exit with error code in production to avoid breaking deployment
    if (process.env.NODE_ENV === 'production') {
      console.log('⚠️  Continuing deployment despite admin user creation error...')
    } else {
      process.exit(1)
    }
  } finally {
    await prisma.$disconnect()
  }
}

createAdminUser()
