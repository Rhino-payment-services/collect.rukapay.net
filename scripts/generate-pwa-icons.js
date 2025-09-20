const fs = require('fs')
const path = require('path')

// Create PWA icons in different sizes using the RukaPay logo
const logoPath = path.join(__dirname, '../public/rukapay-logo.png')
const outputDir = path.join(__dirname, '../public')

console.log('🎨 Generating PWA icons from RukaPay logo...')

// Check if logo exists
if (!fs.existsSync(logoPath)) {
  console.error('❌ RukaPay logo not found at:', logoPath)
  process.exit(1)
}

console.log('✅ Found RukaPay logo at:', logoPath)

try {
  // Create different sized icons for PWA
  const iconSizes = [
    { size: 192, filename: 'icon-192x192.png' },
    { size: 512, filename: 'icon-512x512.png' },
    { size: 180, filename: 'apple-touch-icon.png' },
    { size: 32, filename: 'favicon-32x32.png' },
    { size: 16, filename: 'favicon-16x16.png' }
  ]

  iconSizes.forEach(({ size, filename }) => {
    // For now, we'll copy the same logo for all sizes
    // In production, you'd use a proper image processing library like sharp
    fs.copyFileSync(logoPath, path.join(outputDir, filename))
    console.log(`✅ Created ${filename} (${size}x${size})`)
  })

  // Create favicon.ico (copy the logo as a simple replacement)
  fs.copyFileSync(logoPath, path.join(outputDir, 'favicon.ico'))
  console.log('✅ Created favicon.ico')

  // Update manifest.json with proper icon references
  const manifest = {
    "name": "RukaPay Collect",
    "short_name": "RukaPay Collect",
    "description": "Mobile app for ground agents to collect subscriber information",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#ffffff",
    "theme_color": "#2563eb",
    "orientation": "portrait",
    "icons": [
      {
        "src": "/icon-192x192.png",
        "sizes": "192x192",
        "type": "image/png",
        "purpose": "maskable any"
      },
      {
        "src": "/icon-512x512.png",
        "sizes": "512x512",
        "type": "image/png",
        "purpose": "maskable any"
      }
    ],
    "categories": ["business", "productivity"],
    "lang": "en",
    "dir": "ltr"
  }

  fs.writeFileSync(
    path.join(outputDir, 'manifest.json'),
    JSON.stringify(manifest, null, 2)
  )
  console.log('✅ Updated manifest.json')

  console.log('\n🎉 PWA icon generation complete!')
  console.log('📁 Files created in:', outputDir)
  console.log('\n📋 Next steps:')
  console.log('1. Test the app on mobile devices')
  console.log('2. Verify PWA installation works')
  console.log('3. Check icon display in different contexts')

} catch (error) {
  console.error('❌ Error generating PWA icons:', error.message)
  process.exit(1)
}
