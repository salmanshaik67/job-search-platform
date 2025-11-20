# RUTHLESS SYSTEM ARCHITECTURE & SPECIFICATION

## 1. SYSTEM ARCHITECTURE OVERVIEW

We are building a distributed, event-driven system. Monoliths are for amateurs. We decouple ingestion (scraping) from presentation (web).

### COMPONENTS

1.  **Frontend (The Face):** Next.js 14 (App Router). Server-Side Rendering (SSR) for SEO. Static generation where possible. Hosted on Vercel Edge Network.
2.  **Backend API (The Brain):** Node.js with NestJS or Fastify. Strict typing. High throughput. Hosted on AWS ECS or Render.
3.  **Scraper Cluster (The Muscle):** Headless Playwright instances managed by a fleet of workers. Rotates proxies. Mimics human behavior.
4.  **Job Queue (The Nervous System):** Redis-backed BullMQ. Handles asynchronous scraping tasks, email dispatch, and data processing.
5.  **Database (The Memory):** PostgreSQL 16. Relational integrity is non-negotiable.
6.  **Search Engine (The Eyes):** PostgreSQL Full Text Search (v1) -> Elasticsearch (v2 if scale demands >1M rows).
7.  **Cache Layer (The Reflex):** Redis. Caches API responses, session data, and scraper deduplication keys.

### DIAGRAM (Abstract)

[User] -> [CDN/Edge] -> [Next.js Frontend]
                          |
                          v
                    [Backend API] <--> [Redis Cache]
                          |
        +-----------------+------------------+
        |                 |                  |
    [PostgreSQL]    [BullMQ Redis]     [Email Service]
                          |
                    [Scraper Workers]
                          |
                    [Target Sites]

---

## 2. EXACT TECH STACK (NO WEAK TOOLS)

*   **Frontend:** **Next.js 14** + **TypeScript**. React is the standard; Next.js is the production standard.
*   **Styling:** **Tailwind CSS**. Speed of development + low bundle size.
*   **Animations:** **Framer Motion**. CSS transitions are insufficient for "Apple-level" physics.
*   **Backend:** **NestJS** (Node.js). Enforces architecture. Opinionated. Scalable.
*   **Database:** **PostgreSQL**. Reliable. JSONB support for flexible job metadata.
*   **ORM:** **Prisma**. Type safety from DB to Frontend.
*   **Queue:** **BullMQ** (Redis). Robust retry logic, priority queues, and delayed jobs.
*   **Scraping:** **Playwright**. Puppeteer is detectable. Selenium is a dinosaur. Playwright is the modern weapon.
*   **Validation:** **Zod**. Runtime validation for all IO.
*   **Deployment:** **Vercel** (Frontend), **Render/Railway** (Backend/DB/Redis).

---

## 3. DATABASE SCHEMA (PRODUCTION-VALID)

```sql
-- ENUMS
CREATE TYPE "JobType" AS ENUM ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP');
CREATE TYPE "Workplace" AS ENUM ('REMOTE', 'ONSITE', 'HYBRID');
CREATE TYPE "Clearance" AS ENUM ('NONE', 'SECRET', 'TOP_SECRET', 'TS_SCI');

-- TABLES

CREATE TABLE "Company" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "domain" TEXT UNIQUE NOT NULL,
  "logoUrl" TEXT,
  "careersPageUrl" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Job" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "companyId" UUID NOT NULL REFERENCES "Company"("id"),
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "descriptionHtml" TEXT,
  "location" TEXT NOT NULL,
  "applyUrl" TEXT NOT NULL,
  "salaryMin" INTEGER,
  "salaryMax" INTEGER,
  "currency" TEXT DEFAULT 'USD',
  "jobType" "JobType" NOT NULL DEFAULT 'FULL_TIME',
  "workplace" "Workplace" NOT NULL DEFAULT 'ONSITE',
  "postedAt" TIMESTAMP(3) NOT NULL,
  "scrapedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "fingerprint" TEXT UNIQUE NOT NULL, -- Hash of title+company+location to prevent dupes
  "requiresVisaSponsorship" BOOLEAN DEFAULT false,
  "securityClearance" "Clearance" DEFAULT 'NONE',
  "skills" TEXT[], -- Array of extracted skills
  "keywords" TSVECTOR -- For Full Text Search
);

CREATE TABLE "User" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" TEXT UNIQUE NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "role" TEXT DEFAULT 'USER',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Alert" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL REFERENCES "User"("id"),
  "keywords" TEXT[],
  "location" TEXT,
  "minSalary" INTEGER,
  "visaRequired" BOOLEAN,
  "clearanceRequired" "Clearance",
  "lastSentAt" TIMESTAMP(3)
);

-- INDEXES
CREATE INDEX "job_search_idx" ON "Job" USING GIN("keywords");
CREATE INDEX "job_company_idx" ON "Job"("companyId");
CREATE INDEX "job_active_idx" ON "Job"("active");
CREATE INDEX "job_fingerprint_idx" ON "Job"("fingerprint");
```

---

## 4. BACKEND API SPECIFICATION

**Base URL:** `/api/v1`

### Endpoints

*   `GET /jobs`
    *   **Query Params:** `q` (search), `location`, `remote` (bool), `salary_min`, `clearance`, `page`, `limit`.
    *   **Response:** `{ data: Job[], meta: { total, page, pages } }`
    *   **Performance:** Cached for 60s.
*   `GET /jobs/:id`
    *   **Response:** Single Job detail.
*   `POST /alerts`
    *   **Body:** `{ email, criteria: { ... } }`
    *   **Auth:** Bearer Token.
*   `POST /admin/scrape`
    *   **Body:** `{ target: "company_domain" | "all" }`
    *   **Auth:** Admin Only. Triggers BullMQ job.

**Security:**
*   Rate Limiting: 100 req/min per IP.
*   Helmet headers enabled.
*   CORS restricted to frontend domain.

---

## 5. HARDCORE SCRAPER ARCHITECTURE

**Strategy:**
We do not rely on APIs. We rely on the DOM.

**Components:**
1.  **Discovery Worker:** Crawls seed list of company career pages. Extracts links to individual job posts.
2.  **Extraction Worker:** Visits individual job links. Renders JS. Extracts data.
3.  **Stealth Layer:**
    *   `playwright-extra` with `stealth` plugin.
    *   User-Agent rotation (Desktop Chrome/Edge/Firefox).
    *   Viewport randomization.
    *   Request interception (block images/fonts/analytics to speed up).

**Code Template (Concept):**

```typescript
import { chromium } from 'playwright-extra';
import stealth from 'puppeteer-extra-plugin-stealth';

chromium.use(stealth());

async function scrapeJobPage(url: string) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });

  // Ruthless extraction
  const data = await page.evaluate(() => {
    return {
      title: document.querySelector('h1')?.innerText,
      description: document.querySelector('.job-description')?.innerHTML,
      // ... sophisticated selectors
    };
  });

  await browser.close();
  return data;
}
```

---

## 6. AUTOMATED JOB MATCHING ENGINE

**Logic:**
1.  **Ingest:** New job saved to DB -> Event `JOB_CREATED` emitted.
2.  **Process:** `MatchWorker` listens to `JOB_CREATED`.
3.  **Query:** Fetch all active `Alerts` where criteria match the new job.
    *   *Optimization:* Inverted index. Map keywords to Alert IDs in Redis.
4.  **Queue:** For every match, add to `EmailQueue`.
5.  **Batching:** Do not send 1 email per job. Batch by User ID. Send "Daily Digest" or "Instant Alert" based on user preference.

---

## 7. EMAIL NOTIFICATION PIPELINE

**Provider:** Resend (Developer friendly, high deliverability) or AWS SES (Cheapest, industrial).

**Template Design:**
*   Minimalist HTML.
*   Apple-system font stack.
*   Card layout for jobs.
*   "Apply Now" prominent button.
*   No images (blocked by clients anyway).

---

## 8. ELITE-LEVEL FRONTEND BLUEPRINT

**Design System: "Obsidian Glass"**
*   **Background:** `#050505` (Almost black).
*   **Surface:** `rgba(255, 255, 255, 0.03)` + Backdrop Blur `12px`.
*   **Accent:** `#3B82F6` (Electric Blue) or `#F43F5E` (Rose) - User configurable.
*   **Typography:** `Inter` or `Geist Sans`. Tight tracking.

**Component Tree:**
*   `Layout` (Navbar, Footer, Blur blobs)
*   `Hero` (Search input, animated text)
*   `FilterBar` (Sticky, glassmorphism)
*   `JobCard` (Hover: Scale 1.01, border glow)
*   `JobDetailModal` (AnimatePresence slide-up)

---

## 9. DEPLOYMENT ROADMAP

1.  **Repo:** Monorepo (Turborepo).
2.  **CI:** GitHub Actions.
    *   `lint` -> `test` -> `build` -> `deploy`.
3.  **Secrets:** stored in GitHub Secrets / Vercel Env.
4.  **Monitoring:** Sentry (Errors), Axiom (Logs).

---

## 10. INITIALIZATION COMMANDS

See `README.md` in root.
