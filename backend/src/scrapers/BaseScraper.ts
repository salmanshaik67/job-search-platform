import { chromium } from 'playwright-extra';
import stealthPlugin from 'puppeteer-extra-plugin-stealth';
import { IScraper, ScrapedJob, ScraperConfig } from './types';

// @ts-ignore
chromium.use(stealthPlugin());

export abstract class BaseScraper implements IScraper {
    protected async getBrowser() {
        return await chromium.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
    }

    protected async extractMetadata(text: string): Promise<Partial<ScrapedJob>> {
        const lower = text.toLowerCase();
        const isRemote = lower.includes('remote') || lower.includes('work from home');
        const hasVisa = lower.includes('visa sponsorship') || lower.includes('h1b');

        let clearance: 'NONE' | 'SECRET' | 'TOP_SECRET' | 'TS_SCI' = 'NONE';
        if (lower.includes('ts/sci') || lower.includes('top secret/sci')) clearance = 'TS_SCI';
        else if (lower.includes('top secret')) clearance = 'TOP_SECRET';
        else if (lower.includes('secret clearance')) clearance = 'SECRET';

        return { remote: isRemote, visa: hasVisa, clearance };
    }

    abstract scrape(config: ScraperConfig): Promise<ScrapedJob[]>;
}
