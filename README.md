# 🎯 Job Search Platform

> AI-powered job search platform with live job listings, advanced filters, and automated daily alerts

[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://your-app.vercel.app)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## ✨ Features

- **🔍 Live Job Search** - Real-time job listings from Adzuna API
- **🎨 Modern UI** - Apple-inspired design with gradient effects
- **🔔 Smart Alerts** - Automated daily job alerts at 8 AM CST
- **⚡ Advanced Filters** - Remote, visa sponsorship, security clearance
- **📊 Smart Sorting** - By relevance, date, or salary
- **💾 Save Jobs** - Build your personal job collection
- **📧 Email Notifications** - Get notified about matching jobs

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL
- Redis

### Installation

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/job-search-platform.git
cd job-search-platform

# Install backend dependencies
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials

# Run database migrations
npx prisma migrate dev

# Start backend
npm run dev

# In new terminal - Install frontend dependencies
cd ../web
npm install
cp .env.example .env.local
# Edit .env.local with backend URL

# Start frontend
npm run dev
```

Visit `http://localhost:3000`

## 📁 Project Structure

```
├── backend/              # Express.js API server
│   ├── src/
│   │   ├── index.ts     # Main server & job search API
│   │   ├── scheduler.ts # Daily job alert scheduler
│   │   ├── email.ts     # Email service (Resend)
│   │   └── scrapers/    # Job scraping modules
│   └── prisma/          # Database schema & migrations
│
└── web/                 # Next.js frontend
    ├── app/             # App router pages
    └── src/
        ├── components/  # React components
        └── lib/         # Utilities & API client
```

## 🔧 Configuration

### Backend Environment Variables

```env
DATABASE_URL="postgresql://..."
REDIS_URL="redis://..."
ADZUNA_APP_ID="your_app_id"
ADZUNA_API_KEY="your_api_key"
RESEND_API_KEY="your_resend_key"
ALERT_EMAIL="your-email@example.com"
```

### Frontend Environment Variables

```env
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

## 🌐 Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

**Recommended Stack:**
- Frontend: Vercel
- Backend: Railway
- Database: Railway PostgreSQL
- Cache: Railway Redis

## 🎯 Target Roles (Default Alerts)

- PKI Engineer
- Systems Engineer
- Systems Administrator
- Web Infrastructure Engineer
- Site Reliability Engineer (SRE)
- DevOps Engineer

## 🛠️ Tech Stack

**Frontend:**
- Next.js 14
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide Icons

**Backend:**
- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis
- BullMQ
- node-cron

**APIs:**
- Adzuna (Job Search)
- Resend (Email)

## 📸 Screenshots

*Add screenshots of your app here*

## 🤝 Contributing

Contributions welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## 📄 License

MIT License - see [LICENSE](LICENSE) file

## 🙏 Acknowledgments

- Job data powered by [Adzuna API](https://developer.adzuna.com/)
- Email service by [Resend](https://resend.com)

---

Made with ❤️ by [Your Name]
