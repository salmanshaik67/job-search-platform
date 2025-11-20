const API_URL = 'http://localhost:3001/api/v1';

export interface Job {
    id: string;
    title: string;
    location: string;
    salaryMin: number | null;
    skills: string[];
    postedAt: string;
    applyUrl: string;
    workplace: 'REMOTE' | 'ONSITE' | 'HYBRID';
    securityClearance: string;
    company: {
        name: string;
    };
}

export async function searchJobs(query: string, filters?: { remote?: boolean, visa?: boolean, clearance?: boolean }) {
    const params = new URLSearchParams();

    // Add search query
    if (query && query.trim()) {
        params.append('q', query.trim());
    }

    // Add filters
    if (filters?.remote) params.append('remote', 'true');
    if (filters?.visa) params.append('visa', 'true');
    if (filters?.clearance) params.append('clearance', 'true');

    try {
        const res = await fetch(`${API_URL}/jobs?${params.toString()}`);
        if (!res.ok) throw new Error('Failed to fetch jobs');
        const json = await res.json();
        return json.data as Job[];
    } catch (error) {
        console.error(error);
        return [];
    }
}
