# 🚀 Job Search Platform Deployment Guide

## Quick Start - Push to GitHub

### 1. Initialize Git Repository

```bash
cd c:\Users\salma\Downloads\FIndJobApp
git init
git add .
git commit -m "Initial commit: Job search platform with live API integration"
```

### 2. Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `job-search-platform` (or your preferred name)
3. Description: "AI-powered job search platform with live job listings, advanced filters, and automated alerts"
4. Choose Public or Private
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

### 3. Push to GitHub

```bash
# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/job-search-platform.git
git branch -M main
git push -u origin main
```

---

## Deployment Options

### Option 1: Vercel (Recommended for Frontend) + Railway (Backend)

#### **Frontend on Vercel**

1. Go to https://vercel.com
2. Click "New Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `web`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
5. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL`: Your backend URL (from Railway)
6. Click "Deploy"

#### **Backend on Railway**

1. Go to https://railway.app
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Click "Add PostgreSQL" (for database)
5. Click "Add Redis" (for job queue)
6. Configure Backend Service:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npx prisma generate`
   - **Start Command**: `npm run dev`
7. Add Environment Variables:
   ```
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   REDIS_URL=${{Redis.REDIS_URL}}
   PORT=3001
   ADZUNA_APP_ID=your_app_id
   ADZUNA_API_KEY=your_api_key
   RESEND_API_KEY=your_resend_key
   ALERT_EMAIL=your-email@example.com
   ```
8. Click "Deploy"

---

### Option 2: All-in-One on Render

1. Go to https://render.com
2. Create **Web Service** for Backend:
   - Connect GitHub repo
   - Root Directory: `backend`
   - Build Command: `npm install && npx prisma generate && npx prisma migrate deploy`
   - Start Command: `npm start`
   - Add environment variables
3. Create **Static Site** for Frontend:
   - Root Directory: `web`
   - Build Command: `npm install && npm run build`
   - Publish Directory: `.next`
4. Create **PostgreSQL** database
5. Create **Redis** instance

---

## Environment Variables Setup

### Get API Keys

1. **Adzuna API** (Job Search):
   - Go to https://developer.adzuna.com/
   - Sign up for free account
   - Get your `app_id` and `api_key`

2. **Resend API** (Email Alerts):
   - Go to https://resend.com
   - Sign up
   - Get your API key

### Configure in Deployment Platform

Add these environment variables in your deployment platform:

**Backend:**
```
DATABASE_URL=<provided by platform>
REDIS_URL=<provided by platform>
PORT=3001
ADZUNA_APP_ID=<your adzuna app id>
ADZUNA_API_KEY=<your adzuna api key>
RESEND_API_KEY=<your resend api key>
ALERT_EMAIL=<your email>
```

**Frontend:**
```
NEXT_PUBLIC_API_URL=<your backend URL>
```

---

## Post-Deployment Checklist

- [ ] Test job search functionality
- [ ] Test filters and sorting
- [ ] Test job alerts configuration
- [ ] Verify email notifications work
- [ ] Check mobile responsiveness
- [ ] Test all API endpoints
- [ ] Monitor error logs
- [ ] Set up custom domain (optional)

---

## Custom Domain Setup (Optional)

### Vercel
1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records as instructed

### Railway/Render
1. Go to Settings → Custom Domain
2. Add your domain
3. Update DNS records

---

## Monitoring & Maintenance

### Logs
- **Vercel**: Dashboard → Your Project → Logs
- **Railway**: Project → Service → Logs
- **Render**: Dashboard → Service → Logs

### Database Backups
- Enable automatic backups in your database provider
- Railway: Automatic
- Render: Automatic for paid plans

---

## Troubleshooting

### Frontend can't connect to backend
- Check `NEXT_PUBLIC_API_URL` is set correctly
- Ensure backend is deployed and running
- Check CORS settings in backend

### Database connection errors
- Verify `DATABASE_URL` is correct
- Run migrations: `npx prisma migrate deploy`
- Check database is running

### Job search returns no results
- Verify Adzuna API keys are correct
- Check API rate limits
- Review backend logs

---

## Cost Estimate

### Free Tier (Good for testing)
- **Vercel**: Free (Hobby plan)
- **Railway**: $5/month credit (then pay-as-you-go)
- **Render**: Free tier available
- **Total**: ~$0-10/month

### Production (Recommended)
- **Vercel Pro**: $20/month
- **Railway**: ~$15-30/month
- **Total**: ~$35-50/month

---

## Next Steps

1. ✅ Push code to GitHub
2. ✅ Get API keys (Adzuna, Resend)
3. ✅ Deploy frontend to Vercel
4. ✅ Deploy backend to Railway
5. ✅ Configure environment variables
6. ✅ Test live application
7. ✅ Set up custom domain (optional)
8. ✅ Monitor and maintain

**Need help?** Check the logs in your deployment platform or review the troubleshooting section above.
