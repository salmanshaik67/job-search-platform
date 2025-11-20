# Automated Daily Job Alerts - Setup Instructions

## ✅ What's Been Implemented

### 1. **Automated Daily Searches**
- Searches run automatically every day at **8:00 AM CST**
- Searches for 6 specific roles:
  - PKI Engineer
  - Systems Engineer  
  - Systems Administrator
  - Web Infrastructure Engineer
  - Site Reliability Engineer (SRE)
  - DevOps Engineer

### 2. **Smart Job Aggregation**
- Searches all 6 roles
- Removes duplicate jobs
- Groups results by role
- Provides summary statistics

### 3. **Email Configuration**
- API endpoint to set your email
- Stores email preference
- Ready for email delivery integration

## 🚀 How to Use

### Step 1: Configure Your Email
Send a POST request to configure your email:

```bash
curl -X POST http://localhost:3001/api/v1/alerts/config \
  -H "Content-Type: application/json" \
  -d '{"email": "your.email@example.com"}'
```

Or use the frontend "Create Monitor" button (when integrated).

### Step 2: Verify Configuration
Check your alert settings:

```bash
curl http://localhost:3001/api/v1/alerts/config
```

### Step 3: Wait for Daily Search
- System runs automatically at 8 AM CST
- Or restart backend to trigger immediate test search

## 📧 Email Setup (Next Step)

To receive actual emails, you need to:

1. Get a Resend API key from https://resend.com
2. Add to `.env` file:
   ```
   RESEND_API_KEY=your_api_key_here
   ALERT_EMAIL=your.email@example.com
   ```
3. Restart backend

## 🔧 Files Created

- `backend/src/scheduler.ts` - Job search scheduler
- `backend/src/index-scheduler.ts` - API with scheduler integration

## ⏰ Schedule Details

- **Time**: 8:00 AM CST (Central Standard Time)
- **Frequency**: Daily
- **Timezone**: America/Chicago
- **Cron Expression**: `0 14 * * *` (14:00 UTC = 8:00 AM CST)

## 📊 What You'll Receive

Daily email will include:
- Total number of jobs found
- Jobs grouped by role
- Job titles, companies, salaries
- Direct apply links
- Summary statistics

Would you like me to integrate the Resend email service now, or would you prefer to provide your email first?
