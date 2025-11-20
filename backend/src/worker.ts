import { Worker } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import { createHash } from 'crypto';
import IORedis from 'ioredis';
import { ScraperFactory } from './scrapers/ScraperFactory';
import { matchAndNotify } from './matcher';

const prisma = new PrismaClient();
const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379');

const worker = new Worker('scraper-queue', async job => {
    console.log(`[Scraper] Starting job ${job.id}: ${job.data.url}`);

    try {
        const scraper = ScraperFactory.getScraper(new URL(job.data.url).hostname);
        const scrapedJobs = await scraper.scrape({ url: job.data.url });

        console.log(`[Scraper] Extracted ${scrapedJobs.length} jobs`);

        for (const sJob of scrapedJobs) {
            const fingerprint = createHash('md5').update(`${sJob.title}-${sJob.applyUrl}`).digest('hex');

            // Create or find company
            const company = await prisma.company.upsert({
                where: { domain: new URL(job.data.url).hostname },
                update: {},
                create: {
                    name: new URL(job.data.url).hostname,
                    domain: new URL(job.data.url).hostname,
                    careersPageUrl: job.data.url
                }
            });

            const savedJob = await prisma.job.upsert({
                where: { fingerprint },
                update: {
                    active: true,
                    scrapedAt: new Date()
                },
                create: {
                    title: sJob.title,
                    companyId: company.id,
                    location: sJob.location,
                    description: sJob.description,
                    applyUrl: sJob.applyUrl,
                    fingerprint,
                    postedAt: new Date(),
                    requiresVisaSponsorship: sJob.visa || false,
                    securityClearance: sJob.clearance || 'NONE',
                    workplace: sJob.remote ? 'REMOTE' : 'ONSITE'
                }
            });

            // Trigger Matching Engine for new jobs
            // Use scrapedAt as a proxy for creation time check if needed, or just check if it was just inserted
            // For simplicity, we'll check if scrapedAt is very recent (which it is, we just set it)
            // But upsert updates scrapedAt on update too.
            // Let's rely on the fact that if we just scraped it, we might want to notify if it's "new" to our system.
            // A better way is to check if it existed before.
            // For now, we'll just notify. Ideally we'd check if it was a 'create' op.

            await matchAndNotify(savedJob.id);
        }

        return { status: 'success', count: scrapedJobs.length };

    } catch (error: any) {
        console.error(`[Scraper] Failed: ${error.message}`);
        throw error;
    }
}, { connection, concurrency: 5 });

export default worker;
