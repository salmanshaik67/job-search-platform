import { BaseScraper } from './BaseScraper';
import { ScrapedJob, ScraperConfig } from './types';

export class GenericScraper extends BaseScraper {
    async scrape(config: ScraperConfig): Promise<ScrapedJob[]> {
        const browser = await this.getBrowser();
        const page = await browser.newPage();
        const jobs: ScrapedJob[] = [];

        try {
            await page.goto(config.url, { waitUntil: 'networkidle', timeout: 60000 });

            // Auto-scroll to trigger lazy loading
            await page.evaluate(async () => {
                await new Promise<void>((resolve) => {
                    let totalHeight = 0;
                    const distance = 100;
                    const timer = setInterval(() => {
                        const scrollHeight = document.body.scrollHeight;
                        window.scrollBy(0, distance);
                        totalHeight += distance;
                        if (totalHeight >= scrollHeight) {
                            clearInterval(timer);
                            resolve();
                        }
                    }, 100);
                });
            });

            // Heuristic extraction
            const rawJobs = await page.evaluate(() => {
                const jobElements = Array.from(document.querySelectorAll('a[href*="job"], div[class*="job"], li[class*="job"]'));
                return jobElements.slice(0, 20).map(el => {
                    const titleEl = el.querySelector('h1, h2, h3, h4, [class*="title"]');
                    const title = titleEl?.textContent?.trim() || '';
                    const link = (el as HTMLAnchorElement).href || (el.querySelector('a') as HTMLAnchorElement)?.href || '';
                    const text = el.textContent || '';
                    return { title, link, text };
                }).filter(j => j.title && j.link && j.title.length < 100);
            });

            for (const raw of rawJobs) {
                const metadata = await this.extractMetadata(raw.text);
                jobs.push({
                    title: raw.title,
                    company: 'Unknown', // Should be passed in config or extracted
                    location: 'Remote/US', // Placeholder
                    description: raw.text,
                    applyUrl: raw.link,
                    ...metadata
                });
            }

        } catch (e) {
            console.error('Scrape failed:', e);
        } finally {
            await browser.close();
        }

        return jobs;
    }
}
