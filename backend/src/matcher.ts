import { PrismaClient } from '@prisma/client';
import { sendEmail, generateDigestHtml } from './email';

const prisma = new PrismaClient();

export async function matchAndNotify(jobId: string) {
    const job = await prisma.job.findUnique({
        where: { id: jobId },
        include: { company: true }
    });

    if (!job) return;

    // Find matching alerts
    // In a real system, use ElasticSearch or Postgres Full Text Search for this
    const alerts = await prisma.alert.findMany({
        where: {
            OR: [
                { location: job.location },
                { keywords: { hasSome: job.skills } }
            ]
        },
        include: { user: true }
    });

    console.log(`Found ${alerts.length} matching alerts for job ${job.title}`);

    // Batch notifications (Simplified for this architecture)
    for (const alert of alerts) {
        await sendEmail({
            to: alert.user.email,
            subject: `New Match: ${job.title} at ${job.company.name}`,
            html: generateDigestHtml([job])
        });
    }
}
