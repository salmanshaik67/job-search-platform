import cron from 'node-cron';
import axios from 'axios';

// Job roles to search for daily
const TARGET_ROLES = [
    'PKI Engineer',
    'Systems Engineer',
    'Systems Administrator',
    'Web Infrastructure Engineer',
    'Site Reliability Engineer',
    'DevOps Engineer'
];

// User email (to be configured)
let userEmail = process.env.ALERT_EMAIL || '';

// Function to search for jobs
async function searchJobs(query: string) {
    try {
        const response = await axios.get('http://localhost:3001/api/v1/jobs', {
            params: { q: query },
            timeout: 10000
        });
        return response.data.data || [];
    } catch (error) {
        console.error(`Error searching for ${query}:`, error);
        return [];
    }
}

// Function to perform daily job search
async function performDailySearch() {
    console.log(`🔍 [${new Date().toISOString()}] Starting daily job search...`);

    const allJobs: any[] = [];
    const jobsByRole: { [key: string]: any[] } = {};

    // Search for each role
    for (const role of TARGET_ROLES) {
        console.log(`   Searching for: ${role}`);
        const jobs = await searchJobs(role);
        jobsByRole[role] = jobs;
        allJobs.push(...jobs);

        // Small delay between searches
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Remove duplicates based on job ID
    const uniqueJobs = Array.from(
        new Map(allJobs.map(job => [job.id, job])).values()
    );

    console.log(`   ✅ Found ${uniqueJobs.length} unique jobs across ${TARGET_ROLES.length} roles`);

    // Log summary
    for (const role of TARGET_ROLES) {
        console.log(`   - ${role}: ${jobsByRole[role].length} jobs`);
    }

    // Send email if configured
    if (userEmail) {
        await sendJobAlertEmail(userEmail, jobsByRole, uniqueJobs);
    } else {
        console.log('   ⚠️  No email configured. Set ALERT_EMAIL environment variable.');
    }

    return uniqueJobs;
}

// Function to send email alert
async function sendJobAlertEmail(email: string, jobsByRole: any, allJobs: any[]) {
    console.log(`   📧 Sending job alert to: ${email}`);

    // TODO: Implement email sending with Resend
    // For now, just log the summary
    console.log(`   📊 Email Summary:`);
    console.log(`      Total Jobs: ${allJobs.length}`);
    console.log(`      Roles Searched: ${TARGET_ROLES.length}`);

    // In production, this would send an actual email
    // using the Resend API or similar service
}

// Schedule daily job search at 8 AM CST (14:00 UTC)
// Cron format: minute hour day month weekday
// 0 14 * * * = Every day at 14:00 UTC (8 AM CST)
export function startJobAlertScheduler() {
    console.log('🕐 Job Alert Scheduler initialized');
    console.log('📅 Schedule: Daily at 8:00 AM CST (14:00 UTC)');
    console.log(`🎯 Target Roles: ${TARGET_ROLES.join(', ')}`);

    // Schedule for 8 AM CST (14:00 UTC)
    cron.schedule('0 14 * * *', async () => {
        await performDailySearch();
    }, {
        timezone: 'America/Chicago'
    });

    // Also run immediately on startup for testing
    console.log('🚀 Running initial search...');
    performDailySearch();
}

// Function to update user email
export function setAlertEmail(email: string) {
    userEmail = email;
    console.log(`✅ Alert email updated to: ${email}`);
}

// Function to get current configuration
export function getAlertConfig() {
    return {
        email: userEmail,
        roles: TARGET_ROLES,
        schedule: '8:00 AM CST daily',
        timezone: 'America/Chicago'
    };
}
