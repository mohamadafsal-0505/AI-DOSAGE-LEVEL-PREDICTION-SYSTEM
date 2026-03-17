# Environment Configuration Guide

## Development Environment

### Current Setup
```
Node.js: Latest LTS
npm: 10.x
Next.js: 16.1.6
React: 19.2.4
TypeScript: 5.7.3
```

### Environment Variables (Optional)

Create `.env.local` in project root:

```bash
# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000

# Feature Flags
NEXT_PUBLIC_ENABLE_PREDICTIONS=true
NEXT_PUBLIC_ENABLE_HISTORY=true

# Analytics (optional)
NEXT_PUBLIC_ANALYTICS_ID=your_analytics_id

# Database (if connecting)
DATABASE_URL=your_database_url
DATABASE_PASSWORD=your_password
```

### Build Configuration

The project uses Turbopack (Next.js 16 default):

```json
// next.config.mjs
{
  "experimental": {
    "turbopack": true
  }
}
```

## Production Deployment

### Build for Production
```bash
npm run build
npm start
```

### Environment Variables for Production
Create `.env.production.local`:

```bash
# Set to your production URL
NEXT_PUBLIC_API_BASE_URL=https://yourdomain.com

# Database
DATABASE_URL=your_production_database_url
DATABASE_PASSWORD=your_production_password

# Security
JWT_SECRET=your_jwt_secret_key
NEXT_PUBLIC_APP_ENV=production
```

### Deployment Options

#### Vercel (Recommended for Next.js)
```bash
npm install -g vercel
vercel
```
- Automatic deployments from Git
- Zero-config deployment
- Built-in serverless functions

#### Docker
```dockerfile
FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t anesthesia-dosage .
docker run -p 3000:3000 anesthesia-dosage
```

#### Self-hosted (Linux/Ubuntu)
```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone and setup
git clone <your-repo>
cd ai-dosage-prediction
npm install
npm run build

# Run with PM2 for persistence
npm install -g pm2
pm2 start "npm start" --name "dosage-api"
pm2 startup
pm2 save
```

## Database Integration (Optional)

### MongoDB Setup

Install MongoDB support:
```bash
npm install mongoose
```

Create `lib/db/mongodb.ts`:

```typescript
import mongoose from 'mongoose'

const MONGODB_URI = process.env.DATABASE_URL!

if (!MONGODB_URI) {
  throw new Error('Please define MONGODB_URI in .env.local')
}

export async function connectDB() {
  if (mongoose.connections[0].readyState) return

  return mongoose.connect(MONGODB_URI)
}
```

### PostgreSQL Setup

Install PostgreSQL support:
```bash
npm install @prisma/client
npm install -D prisma
```

Initialize Prisma:
```bash
npx prisma init
```

Configure `schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Prediction {
  id                  String    @id @default(cuid())
  patientName         String
  age                 Int
  weight              Float
  height              Float
  bmi                 Float
  lbm                 Float
  inductionAgent      String
  inductionDose       String
  warnings            String[]
  confidence          Int
  createdAt           DateTime  @default(now())
  updatedAt           DateTime  @updatedAt
}
```

## Monitoring & Logging

### Error Tracking (Sentry)

Install Sentry:
```bash
npm install @sentry/nextjs
```

Initialize in `_app.tsx` or layout:

```typescript
import * as Sentry from "@sentry/nextjs"

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_APP_ENV,
})
```

### Logging

Add structured logging in `lib/logger.ts`:

```typescript
export function logPrediction(prediction: PredictionResult) {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    type: 'PREDICTION',
    patientAge: prediction.id,
    confidence: prediction.confidence,
    warningCount: prediction.warnings.length,
  }))
}

export function logError(error: Error) {
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    type: 'ERROR',
    message: error.message,
    stack: error.stack,
  }))
}
```

## Performance Optimization

### Image Optimization
Use Next.js Image component:
```typescript
import Image from 'next/image'

<Image 
  src="/medical-icon.svg" 
  alt="Medical" 
  width={32} 
  height={32} 
/>
```

### API Route Optimization
```typescript
// Add caching headers for GET requests
export async function GET() {
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=60'
    }
  })
}
```

## Security Best Practices

### Input Validation
✅ Already implemented with Zod
- All patient data validated
- Type-safe API requests
- Error messages are safe

### CORS Configuration
Add to `next.config.mjs`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  headers: async () => [
    {
      source: '/api/:path*',
      headers: [
        {
          key: 'Access-Control-Allow-Origin',
          value: process.env.ALLOWED_ORIGINS || '*'
        }
      ]
    }
  ]
}
```

### Rate Limiting
Install rate limiter:
```bash
npm install bottleneck
```

Use in API routes:
```typescript
import Bottleneck from 'bottleneck'

const limiter = new Bottleneck({ 
  minTime: 100, 
  maxConcurrent: 10 
})

export async function POST(request: NextRequest) {
  return limiter.schedule(async () => {
    // Your API logic
  })
}
```

## Testing

### Unit Tests with Vitest
```bash
npm install -D vitest @testing-library/react
```

Test dosage calculations:
```typescript
import { predictAnesthesiaDosages } from '@/lib/ml-models/dosage-predictor'

describe('Dosage Predictor', () => {
  it('reduces propofol for elderly patients', () => {
    const result = predictAnesthesiaDosages(
      { age: '75', weight: '70', ... },
      { ... }
    )
    expect(result.inductionDose).toBeLessThan(140) // 70 * 2.0 * 0.5
  })
})
```

### E2E Tests with Playwright
```bash
npm install -D @playwright/test
```

## Maintenance

### Regular Updates
```bash
npm outdated  # Check for updates
npm update    # Update packages
npm audit     # Check for vulnerabilities
npm audit fix # Fix vulnerabilities
```

### Database Backups
If using MongoDB:
```bash
mongodump --uri=$DATABASE_URL --out=./backups
```

If using PostgreSQL:
```bash
pg_dump $DATABASE_URL > backup.sql
```

## Troubleshooting

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3000
kill -9 <PID>
```

### Clear Next.js Cache
```bash
rm -rf .next
npm run build
```

### TypeScript Errors
```bash
npx tsc --noEmit # Check types
npm run lint     # Run linter
```

---

**Need help?** Check the other documentation files:
- `SETUP_GUIDE.md` - Complete technical setup
- `QUICK_START.md` - Quick reference guide
