import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
    console.log('🌱 Seeding database with comprehensive USA job listings...');

    // Create sample companies
    const companies = [
        { name: 'TechCorp Solutions', domain: 'techcorp.com', careersPageUrl: 'https://techcorp.com/careers', logoUrl: 'https://via.placeholder.com/150' },
        { name: 'CloudNative Inc', domain: 'cloudnative.io', careersPageUrl: 'https://cloudnative.io/jobs', logoUrl: 'https://via.placeholder.com/150' },
        { name: 'SecureDefense Systems', domain: 'securedefense.com', careersPageUrl: 'https://securedefense.com/careers', logoUrl: 'https://via.placeholder.com/150' },
        { name: 'DataFlow Analytics', domain: 'dataflow.ai', careersPageUrl: 'https://dataflow.ai/careers', logoUrl: 'https://via.placeholder.com/150' },
    ];

    const createdCompanies = [];
    for (const company of companies) {
        const c = await prisma.company.upsert({
            where: { domain: company.domain },
            update: {},
            create: company
        });
        createdCompanies.push(c);
    }

    // Comprehensive job listings
    const jobs = [
        // System Engineer roles
        {
            title: 'Senior System Engineer',
            location: 'San Francisco, CA',
            description: 'We are seeking a Senior System Engineer to design and maintain our infrastructure. Experience with Linux, networking, and automation required.',
            salaryMin: 140000,
            salaryMax: 180000,
            skills: ['Linux', 'Networking', 'Ansible', 'Docker', 'Kubernetes'],
            workplace: 'HYBRID',
            requiresVisaSponsorship: false,
            securityClearance: 'NONE',
            companyId: createdCompanies[0].id
        },
        {
            title: 'System Engineer - Remote',
            location: 'Austin, TX (Remote)',
            description: 'Join our team as a System Engineer working on cloud infrastructure. Must have experience with AWS, system administration, and automation tools.',
            salaryMin: 120000,
            salaryMax: 160000,
            skills: ['AWS', 'Linux', 'Python', 'Terraform', 'System Administration'],
            workplace: 'REMOTE',
            requiresVisaSponsorship: true,
            securityClearance: 'NONE',
            companyId: createdCompanies[1].id
        },
        {
            title: 'Systems Engineer with Security Clearance',
            location: 'Washington, DC',
            description: 'Defense contractor seeking Systems Engineer with active Secret clearance. Work on critical government systems.',
            salaryMin: 150000,
            salaryMax: 190000,
            skills: ['Linux', 'Windows Server', 'VMware', 'Security', 'Networking'],
            workplace: 'ONSITE',
            requiresVisaSponsorship: false,
            securityClearance: 'SECRET',
            companyId: createdCompanies[2].id
        },
        // Software Engineer roles
        {
            title: 'Software Engineer - Full Stack',
            location: 'New York, NY',
            description: 'Build amazing products with React, Node.js, and PostgreSQL. We sponsor H1B visas for qualified candidates.',
            salaryMin: 130000,
            salaryMax: 170000,
            skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS'],
            workplace: 'HYBRID',
            requiresVisaSponsorship: true,
            securityClearance: 'NONE',
            companyId: createdCompanies[0].id
        },
        {
            title: 'Senior Software Engineer - Remote',
            location: 'Seattle, WA (Remote)',
            description: 'Work remotely on cutting-edge cloud applications. Strong TypeScript and React experience required.',
            salaryMin: 150000,
            salaryMax: 200000,
            skills: ['TypeScript', 'React', 'Node.js', 'GraphQL', 'Docker'],
            workplace: 'REMOTE',
            requiresVisaSponsorship: false,
            securityClearance: 'NONE',
            companyId: createdCompanies[1].id
        },
        // DevOps roles
        {
            title: 'DevOps Engineer',
            location: 'Boston, MA',
            description: 'Seeking DevOps Engineer to build and maintain CI/CD pipelines. Kubernetes and cloud experience essential.',
            salaryMin: 135000,
            salaryMax: 175000,
            skills: ['Kubernetes', 'Docker', 'Jenkins', 'AWS', 'Terraform'],
            workplace: 'HYBRID',
            requiresVisaSponsorship: false,
            securityClearance: 'NONE',
            companyId: createdCompanies[3].id
        },
        {
            title: 'DevOps Engineer - TS/SCI Required',
            location: 'Arlington, VA',
            description: 'Top Secret clearance required. Work on classified defense systems with cutting-edge DevOps practices.',
            salaryMin: 160000,
            salaryMax: 210000,
            skills: ['Kubernetes', 'Docker', 'GitLab', 'Security', 'Linux'],
            workplace: 'ONSITE',
            requiresVisaSponsorship: false,
            securityClearance: 'TS_SCI',
            companyId: createdCompanies[2].id
        },
        // Data Engineer roles
        {
            title: 'Data Engineer',
            location: 'San Jose, CA',
            description: 'Build scalable data pipelines using Python, Spark, and cloud technologies. Remote work available.',
            salaryMin: 140000,
            salaryMax: 180000,
            skills: ['Python', 'Spark', 'SQL', 'AWS', 'Airflow'],
            workplace: 'REMOTE',
            requiresVisaSponsorship: true,
            securityClearance: 'NONE',
            companyId: createdCompanies[3].id
        },
        // Cloud Engineer roles
        {
            title: 'Cloud Engineer - AWS',
            location: 'Denver, CO',
            description: 'Design and implement cloud solutions on AWS. Experience with infrastructure as code required.',
            salaryMin: 130000,
            salaryMax: 170000,
            skills: ['AWS', 'Terraform', 'Python', 'Kubernetes', 'CloudFormation'],
            workplace: 'HYBRID',
            requiresVisaSponsorship: false,
            securityClearance: 'NONE',
            companyId: createdCompanies[1].id
        },
        {
            title: 'Cloud Security Engineer',
            location: 'Chicago, IL',
            description: 'Secure our cloud infrastructure. Experience with AWS security services and compliance frameworks needed.',
            salaryMin: 145000,
            salaryMax: 185000,
            skills: ['AWS', 'Security', 'Python', 'Terraform', 'Compliance'],
            workplace: 'REMOTE',
            requiresVisaSponsorship: false,
            securityClearance: 'NONE',
            companyId: createdCompanies[0].id
        },
    ];

    let count = 0;
    for (const job of jobs) {
        const fingerprint = Buffer.from(`${job.title}-${job.companyId}-${Date.now()}`).toString('base64');
        await prisma.job.upsert({
            where: { fingerprint },
            update: {},
            create: {
                ...job,
                applyUrl: `https://jobs.example.com/apply/${Date.now()}`,
                fingerprint,
                postedAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000), // Random date in last 14 days
            }
        });
        count++;
    }

    console.log(`✅ Seeded ${count} comprehensive USA job listings`);
    console.log('📊 Job breakdown:');
    console.log('   - System Engineer roles: 3');
    console.log('   - Software Engineer roles: 2');
    console.log('   - DevOps Engineer roles: 2');
    console.log('   - Data Engineer roles: 1');
    console.log('   - Cloud Engineer roles: 2');
}

seed()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
