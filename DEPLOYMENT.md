# Netlify Deployment Guide

## Prerequisites
1. GitHub account with your code repository
2. Netlify account
3. Supabase project set up

## Step-by-Step Deployment

### 1. Prepare Repository
\`\`\`bash
git add .
git commit -m "Configure for Netlify deployment"
git push origin main
\`\`\`

### 2. Deploy on Netlify

#### Option A: Netlify Dashboard
1. Go to [netlify.com](https://netlify.com)
2. Click "New site from Git"
3. Choose GitHub and select your repository
4. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `out`
   - **Node version:** `18`

#### Option B: Netlify CLI
\`\`\`bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
\`\`\`

### 3. Environment Variables
In Netlify dashboard, go to Site settings → Environment variables:

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
\`\`\`

### 4. Configure Supabase
1. Go to Supabase dashboard
2. Authentication → URL Configuration
3. Add your Netlify domain to allowed origins:
   - `https://your-site-name.netlify.app`
   - `https://your-custom-domain.com` (if using custom domain)

### 5. Database Setup
Run these SQL scripts in Supabase SQL Editor:
1. `scripts/create-tables.sql`
2. `scripts/create-functions.sql`

## Custom Domain (Optional)
1. In Netlify: Site settings → Domain management
2. Add custom domain
3. Update Supabase auth settings with new domain

## Troubleshooting

### Build Fails
- Check Node.js version (should be 18+)
- Verify all dependencies are in package.json
- Check environment variables are set

### Authentication Issues
- Verify Supabase URL configuration
- Check environment variables are prefixed with NEXT_PUBLIC_
- Ensure domain is added to Supabase allowed origins

### Static Export Issues
- All pages must be statically exportable
- No server-side only features in client components
- API routes won't work with static export
