import { Job } from '@prisma/client';

export interface ScrapedJob {
    title: string;
    company: string;
    location: string;
    description: string;
    descriptionHtml?: string;
    applyUrl: string;
    salaryMin?: number;
    salaryMax?: number;
    currency?: string;
    postedAt?: Date;
    remote?: boolean;
    visa?: boolean;
    clearance?: 'NONE' | 'SECRET' | 'TOP_SECRET' | 'TS_SCI';
    skills?: string[];
}

export interface ScraperConfig {
    url: string;
    selectors?: {
        jobCard?: string;
        title?: string;
        location?: string;
        link?: string;
    };
}

export interface IScraper {
    scrape(config: ScraperConfig): Promise<ScrapedJob[]>;
}
