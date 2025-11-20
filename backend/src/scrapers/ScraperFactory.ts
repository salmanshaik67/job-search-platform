import { GenericScraper } from './GenericScraper';
import { IScraper } from './types';

export class ScraperFactory {
    static getScraper(domain: string): IScraper {
        // Future: Switch based on domain (e.g., if (domain.includes('anthropic')) return new AnthropicScraper())
        return new GenericScraper();
    }
}
