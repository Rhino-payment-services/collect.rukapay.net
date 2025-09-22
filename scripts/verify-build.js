#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying build artifacts...');

const requiredFiles = [
  '.next/routes-manifest.json',
  '.next/build-manifest.json',
  '.next/app-build-manifest.json',
  '.next/prerender-manifest.json',
  '.next/required-server-files.json'
];

let allFilesExist = true;

requiredFiles.forEach(file => {
  const filePath = path.join(process.cwd(), file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} exists`);
  } else {
    console.log(`❌ ${file} missing`);
    allFilesExist = false;
  }
});

if (allFilesExist) {
  console.log('🎉 All required build artifacts are present!');
  process.exit(0);
} else {
  console.log('⚠️  Some build artifacts are missing. Build may have failed.');
  process.exit(1);
}
