import { Resend } from 'resend';

// In production, use actual API key
const resend = new Resend(process.env.RESEND_API_KEY || 're_123456789');

interface EmailPayload {
    to: string;
    subject: string;
    html: string;
}

export async function sendEmail({ to, subject, html }: EmailPayload) {
    if (!process.env.RESEND_API_KEY) {
        console.log(`[DEV MODE] Email to ${to}: ${subject}`);
        return;
    }

    try {
        await resend.emails.send({
            from: 'FindJob <system@findjob.app>',
            to,
            subject,
            html,
        });
    } catch (error) {
        console.error('Failed to send email', error);
    }
}

export function generateDigestHtml(jobs: any[]) {
    return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #000; color: #fff; padding: 40px;">
      <h1 style="font-size: 24px; font-weight: 600; margin-bottom: 24px;">Daily Briefing</h1>
      <p style="color: #888; margin-bottom: 40px;">Here are the top matches for your profile today.</p>
      
      ${jobs.map(job => `
        <div style="border-bottom: 1px solid #333; padding-bottom: 20px; margin-bottom: 20px;">
          <h2 style="font-size: 18px; font-weight: 500; margin: 0 0 8px 0;">${job.title}</h2>
          <p style="color: #666; font-size: 14px; margin: 0 0 12px 0;">${job.company.name} • ${job.location}</p>
          <a href="${job.applyUrl}" style="display: inline-block; background: #fff; color: #000; padding: 8px 16px; text-decoration: none; border-radius: 6px; font-size: 13px; font-weight: 500;">Apply Now</a>
        </div>
      `).join('')}
      
      <p style="color: #444; font-size: 12px; margin-top: 40px;">Unsubscribe from these alerts in your dashboard.</p>
    </div>
  `;
}
