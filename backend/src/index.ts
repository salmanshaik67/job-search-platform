import express from 'express';
import cors from 'cors';
import axios from 'axios';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// Adzuna API configuration
const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID || 'demo';
const ADZUNA_API_KEY = process.env.ADZUNA_API_KEY || 'demo';

// Helper function to extract skills from job description
function extractSkills(description: string): string[] {
    const commonSkills = [
        'JavaScript', 'TypeScript', 'Python', 'Java', 'React', 'Node.js',
        'AWS', 'Docker', 'Kubernetes', 'SQL', 'MongoDB', 'Git',
        'Linux', 'Terraform', 'Jenkins', 'CI/CD', 'Agile', 'REST API',
        'PKI', 'Security', 'Networking', 'Encryption', 'SSL', 'TLS'
    ];

    const foundSkills: string[] = [];
    const lowerDesc = description.toLowerCase();

    commonSkills.forEach(skill => {
        if (lowerDesc.includes(skill.toLowerCase())) {
            foundSkills.push(skill);
        }
    });

    return foundSkills.slice(0, 6);
}

// Helper function to determine workplace type
function determineWorkplace(job: any): 'REMOTE' | 'ONSITE' | 'HYBRID' {
    const title = (job.title || '').toLowerCase();
    const location = (job.location?.display_name || '').toLowerCase();
    const description = (job.description || '').toLowerCase();

    if (title.includes('remote') || location.includes('remote') || description.includes('fully remote')) {
        return 'REMOTE';
    }
    if (description.includes('hybrid')) {
        return 'HYBRID';
    }
    return 'ONSITE';
}

// Demo data generator for fallback
function generateDemoJobs(query: string): any[] {
    const roles = [
        {
            title: `Senior ${query}`,
            company: 'TechCorp Solutions',
            location: 'San Francisco, CA',
            salaryMin: 140000,
            salaryMax: 180000,
            skills: ['Security', 'Encryption', 'Networking', 'Linux'],
            workplace: 'HYBRID',
            description: `We are seeking an experienced ${query} to join our security team.`
        },
        {
            title: `${query} - Remote`,
            company: 'CloudNative Inc',
            location: 'Remote (USA)',
            salaryMin: 130000,
            salaryMax: 170000,
            skills: ['Certificates', 'SSL/TLS', 'Security', 'Python'],
            workplace: 'REMOTE',
            description: `Remote opportunity for a ${query}. Work on cutting-edge security projects.`
        },
        {
            title: `Lead ${query}`,
            company: 'Enterprise Security',
            location: 'Washington, DC',
            salaryMin: 160000,
            salaryMax: 200000,
            skills: ['PKI', 'Cryptography', 'Security Clearance', 'Compliance'],
            workplace: 'ONSITE',
            description: `Lead ${query} position requiring active security clearance.`
        },
        {
            title: `${query} Specialist`,
            company: 'FinTech Solutions',
            location: 'New York, NY',
            salaryMin: 135000,
            salaryMax: 175000,
            skills: ['HSM', 'Key Management', 'Security', 'Java'],
            workplace: 'HYBRID',
            description: `Join our security team as a ${query} Specialist.`
        },
        {
            title: `Junior ${query}`,
            company: 'StartupSec',
            location: 'Austin, TX',
            salaryMin: 90000,
            salaryMax: 120000,
            skills: ['Security', 'Networking', 'Linux', 'Scripting'],
            workplace: 'REMOTE',
            description: `Entry-level opportunity for a ${query}.`
        }
    ];

    return roles.map((job, i) => ({
        id: `demo-${query.replace(/\s+/g, '-')}-${i}`,
        title: job.title,
        company: { name: job.company },
        location: job.location,
        description: job.description,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        skills: job.skills,
        postedAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
        applyUrl: `https://jobs.example.com/apply/${i}`,
        workplace: job.workplace,
        securityClearance: 'NONE',
        requiresVisaSponsorship: false
    }));
}

// Live job search endpoint
app.get('/api/v1/jobs', async (req, res) => {
    const { q, remote, visa, clearance, page = 1 } = req.query;

    try {
        const searchQuery = q ? String(q).trim() : 'software engineer';
        const results_per_page = 50;
        const pageNum = parseInt(String(page)) || 1;

        console.log(`[API] Searching for: "${searchQuery}"`);

        // Adzuna API - US jobs
        const adzunaUrl = `https://api.adzuna.com/v1/api/jobs/us/search/${pageNum}`;
        const adzunaParams: any = {
            app_id: ADZUNA_APP_ID,
            app_key: ADZUNA_API_KEY,
            results_per_page,
            what: searchQuery
        };

        if (remote === 'true') {
            adzunaParams.what = `${searchQuery} remote`;
        }

        const response = await axios.get(adzunaUrl, {
            params: adzunaParams,
            timeout: 10000
        });

        let jobs = response.data.results?.map((job: any) => ({
            id: job.id,
            title: job.title,
            company: {
                name: job.company?.display_name || 'Company',
            },
            location: job.location?.display_name || 'Remote',
            description: job.description || '',
            salaryMin: job.salary_min || null,
            salaryMax: job.salary_max || null,
            skills: extractSkills(job.description || ''),
            postedAt: job.created || new Date().toISOString(),
            applyUrl: job.redirect_url || '#',
            workplace: determineWorkplace(job),
            securityClearance: 'NONE',
            requiresVisaSponsorship: false
        })) || [];

        // If API returns no results, use demo data
        if (jobs.length === 0) {
            console.log(`[API] No results from Adzuna, using demo data`);
            jobs = generateDemoJobs(searchQuery);
        }

        // Apply filters
        let filteredJobs = jobs;

        if (remote === 'true') {
            filteredJobs = filteredJobs.filter((job: any) =>
                job.workplace === 'REMOTE' ||
                job.title.toLowerCase().includes('remote') ||
                job.location.toLowerCase().includes('remote')
            );
        }

        if (visa === 'true') {
            filteredJobs = filteredJobs.filter((job: any) =>
                job.description.toLowerCase().includes('visa') ||
                job.description.toLowerCase().includes('sponsorship')
            );
        }

        if (clearance === 'true') {
            filteredJobs = filteredJobs.filter((job: any) =>
                job.description.toLowerCase().includes('clearance') ||
                job.description.toLowerCase().includes('secret')
            );
        }

        console.log(`[API] Returning ${filteredJobs.length} jobs`);

        res.json({
            data: filteredJobs,
            total: filteredJobs.length,
            page: pageNum,
            source: jobs.length > 0 && response.data.results?.length > 0 ? 'adzuna' : 'demo'
        });

    } catch (error: any) {
        console.error('[API] Error:', error.message);

        // Fallback to demo data
        const demoJobs = generateDemoJobs(q ? String(q) : 'software engineer');
        res.json({
            data: demoJobs,
            total: demoJobs.length,
            page: 1,
            source: 'demo'
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Job Search API running on port ${PORT}`);
    console.log(`📡 Live job search enabled`);
});
