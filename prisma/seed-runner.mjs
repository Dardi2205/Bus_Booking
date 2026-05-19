import { execSync } from 'child_process'
execSync('npx tsx prisma/seed.ts', { stdio: 'inherit' })
