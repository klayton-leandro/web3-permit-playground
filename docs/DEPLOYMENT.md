# Deployment Guide

## Prerequisites

- Node.js 20+ installed
- npm or yarn package manager
- Vercel or Netlify account (for deployment)
- Environment variables configured

## Local Testing

Before deploying, ensure the app works locally:

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Fill in your environment variables
# Edit .env with your actual values

# Run development server
npm run dev

# Build for production
npm run build

# Test production build locally
npm run preview
```

Visit `http://localhost:5173` (dev) or `http://localhost:4173` (preview) to test.

## Deploy to Vercel

### Method 1: Vercel CLI

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   # First deployment (will ask questions)
   vercel

   # Production deployment
   vercel --prod
   ```

4. **Set Environment Variables**:
   ```bash
   # Interactive mode
   vercel env add VITE_INFURA_PROJECT_ID

   # Or via Vercel dashboard
   # https://vercel.com/your-username/project/settings/environment-variables
   ```

   Add all variables from `.env.example`:
   - `VITE_INFURA_PROJECT_ID`
   - `VITE_CLIENT_ID`
   - `VITE_CONTRACT_REWARDS_ETH`
   - `VITE_CONTRACT_REWARDS_BSC`
   - `VITE_CONTRACT_REWARDS_POLYGON`
   - `VITE_BACKEND_TRACKER`
   - `VITE_BACKEND_PERMIT`
   - `VITE_BACKEND_ALLOWANCE`
   - `VITE_BACKEND_APPROVE`
   - `VITE_EIP261_PERMIT`

5. **Redeploy** after adding env vars:
   ```bash
   vercel --prod
   ```

### Method 2: GitHub Integration

1. **Push code to GitHub**:
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Import in Vercel**:
   - Go to [vercel.com/new](https://vercel.com/new)
   - Click "Import Project"
   - Select your GitHub repository
   - Configure project:
     - Framework Preset: **Vite**
     - Build Command: `npm run build`
     - Output Directory: `dist`
     - Install Command: `npm install`

3. **Add Environment Variables** in Vercel dashboard

4. **Deploy** - Vercel will auto-deploy on every push to main

### Vercel Configuration

The `vercel.json` file is already configured:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

## Deploy to Netlify

### Method 1: Netlify CLI

1. **Install Netlify CLI**:
   ```bash
   npm install -g netlify-cli
   ```

2. **Login**:
   ```bash
   netlify login
   ```

3. **Initialize and Deploy**:
   ```bash
   # Initialize site
   netlify init

   # Deploy to production
   netlify deploy --prod
   ```

4. **Set Environment Variables**:
   ```bash
   # Interactive
   netlify env:set VITE_INFURA_PROJECT_ID your-key

   # Or via Netlify dashboard
   ```

### Method 2: Git Integration

1. **Push to GitHub** (same as Vercel method)

2. **Create new site in Netlify**:
   - Go to [app.netlify.com/start](https://app.netlify.com/start)
   - Choose "Import from Git"
   - Select repository
   - Configure build:
     - Build command: `npm run build`
     - Publish directory: `dist`
     - Node version: 20

3. **Add Environment Variables** in Site Settings → Build & Deploy → Environment

4. **Trigger Deploy**

### Netlify Configuration

The `netlify.toml` file is configured:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## Post-Deployment Checklist

### 1. Verify Environment Variables

Check that all required env vars are set:

```bash
# Vercel
vercel env ls

# Netlify
netlify env:list
```

### 2. Test Core Functionality

- [ ] Wallet connection works
- [ ] Token balances load correctly
- [ ] Permit signatures can be created
- [ ] Error messages display properly
- [ ] Mobile responsiveness works

### 3. Check Console for Errors

Open browser DevTools and check for:
- Missing environment variables
- Failed API calls
- CORS issues
- TypeScript/runtime errors

### 4. Update README

Add your live demo URL:

```markdown
## 🚀 Live Demo

**[View Live Demo →](https://your-project.vercel.app)**
```

### 5. Configure Custom Domain (Optional)

#### Vercel:
```bash
vercel domains add your-domain.com
```

Then update DNS records as shown in Vercel dashboard.

#### Netlify:
- Go to Site Settings → Domain Management
- Click "Add custom domain"
- Update DNS records

## Continuous Deployment

Both Vercel and Netlify support auto-deployment:

### Vercel
- Auto-deploys on every push to `main` (production)
- Preview deployments for pull requests
- Branch deployments: `vercel --prod` from any branch

### Netlify
- Auto-deploys on git push
- Deploy previews for PRs
- Branch deploys configurable in settings

## Rollback

### Vercel
```bash
# List deployments
vercel ls

# Promote a previous deployment
vercel promote <deployment-url>
```

Or use the Vercel dashboard → Deployments → "Promote to Production"

### Netlify
- Dashboard → Deploys → Find previous deploy → "Publish deploy"

## Monitoring & Analytics

### Vercel Analytics
Enable in dashboard:
- Project Settings → Analytics → Enable

### Netlify Analytics
Enable in dashboard:
- Site Settings → Analytics → Enable (paid feature)

### Custom Analytics
Add Google Analytics or Plausible:

```typescript
// src/utils/analytics.ts
export const trackEvent = (event: string, data?: object) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', event, data);
  }
};
```

## Performance Optimization

### 1. Enable Caching

Already configured in `vercel.json` and `netlify.toml` for static assets.

### 2. Enable Compression

Both platforms auto-enable gzip/brotli compression.

### 3. Optimize Images

Use WebP format and lazy loading:

```tsx
<img 
  src="image.webp" 
  loading="lazy" 
  alt="Description"
/>
```

### 4. Code Splitting

Vite automatically code-splits. To optimize further:

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom'],
          'web3': ['ethers', 'web3', '@thirdweb-dev/react'],
        }
      }
    }
  }
});
```

## Troubleshooting

### Build Fails

**Error**: `Missing environment variable`
- **Fix**: Add all `VITE_*` variables in deployment dashboard

**Error**: `Module not found`
- **Fix**: Run `npm install` locally, ensure `package.json` is committed

### Runtime Errors

**Error**: `VITE_* is undefined`
- **Fix**: Ensure variables start with `VITE_` prefix
- Redeploy after adding variables

**Error**: CORS errors
- **Fix**: Configure backend to allow your domain in CORS headers

### Performance Issues

**Slow load times**:
- Check bundle size: `npm run build -- --analyze`
- Enable compression
- Use CDN for static assets

## Security Checklist

- [ ] All sensitive data in environment variables
- [ ] `.env` file in `.gitignore`
- [ ] HTTPS enabled (automatic on Vercel/Netlify)
- [ ] Content Security Policy configured
- [ ] No API keys exposed in client code
- [ ] Backend validates all signatures

## Next Steps

1. **Monitor errors**: Set up Sentry or LogRocket
2. **Track usage**: Enable analytics
3. **Optimize performance**: Run Lighthouse audits
4. **Add E2E tests**: Use Playwright or Cypress
5. **Set up staging**: Create staging environment for testing

## Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com/)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Environment Variables Best Practices](https://12factor.net/config)
