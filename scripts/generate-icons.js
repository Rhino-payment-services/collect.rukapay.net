const fs = require('fs')
const path = require('path')

// Create a simple SVG icon for RukaPay Collect
const svgIcon = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" fill="#2563eb" rx="64"/>
  <circle cx="256" cy="200" r="60" fill="white"/>
  <rect x="196" y="280" width="120" height="80" rx="20" fill="white"/>
  <circle cx="216" cy="300" r="8" fill="#2563eb"/>
  <circle cx="296" cy="300" r="8" fill="#2563eb"/>
  <rect x="220" y="320" width="72" height="4" rx="2" fill="#2563eb"/>
  <text x="256" y="420" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="24" font-weight="bold">RukaPay</text>
  <text x="256" y="450" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="16">Collect</text>
</svg>
`

// Create public directory if it doesn't exist
const publicDir = path.join(__dirname, '..', 'public')
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true })
}

// Write SVG icon
fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgIcon)

console.log('PWA icons generated successfully!')
console.log('Note: For production, you should create proper PNG icons in 192x192 and 512x512 sizes.')
console.log('You can use online tools to convert the SVG to PNG formats.')
