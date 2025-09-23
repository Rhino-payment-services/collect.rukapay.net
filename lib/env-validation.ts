// Environment validation utility
export function validateEnvironment() {
  const requiredEnvVars = [
    'DATABASE_URL',
    'NEXTAUTH_SECRET',
    'NEXTAUTH_URL'
  ]

  const missingVars = requiredEnvVars.filter(varName => !process.env[varName])
  
  if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:', missingVars.join(', '))
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`)
  }

  // Validate DATABASE_URL format
  if (!process.env.DATABASE_URL?.startsWith('postgresql://')) {
    console.error('❌ Invalid DATABASE_URL format. Must start with postgresql://')
    throw new Error('Invalid DATABASE_URL format')
  }

  console.log('✅ Environment variables validated successfully')
}
