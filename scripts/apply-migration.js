const { PrismaClient } = require('@prisma/client')
require('dotenv').config()

const prisma = new PrismaClient()

async function applyMigration() {
  try {
    console.log('🔄 Applying migration: Add collectionType column...')
    
    // Check if the column already exists
    const result = await prisma.$queryRaw`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'subscribers' 
      AND column_name = 'collectionType'
    `
    
    if (result.length > 0) {
      console.log('✅ collectionType column already exists')
      return
    }
    
    // Add the column
    await prisma.$executeRaw`
      ALTER TABLE "subscribers" 
      ADD COLUMN "collectionType" TEXT NOT NULL DEFAULT 'SUBSCRIBER'
    `
    
    console.log('✅ Migration applied successfully!')
    console.log('✅ Added collectionType column to subscribers table')
    
  } catch (error) {
    console.error('❌ Migration failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

applyMigration()
  .then(() => {
    console.log('🎉 Migration completed successfully!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Migration failed:', error)
    process.exit(1)
  })
