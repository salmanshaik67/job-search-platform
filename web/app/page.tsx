"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, Loader2, Terminal, Bell, Menu, X, Bookmark, Briefcase } from 'lucide-react';
import { ScraperDashboard } from '@/src/components/ScraperDashboard';
import { SortDropdown, SortOption } from '@/src/components/SortDropdown';
import { AdvancedFilterPanel } from '@/src/components/AdvancedFilterPanel';
import { AlertConfigModal } from '@/src/components/AlertConfigModal';
import { JobCard } from '@/src/components/JobCard';
import { Toast, ToastType } from '@/src/components/Toast';
import { searchJobs, Job } from '@/src/lib/api';

export default function Home() {
    const [search, setSearch] = useState('');
    const [filters, setFilters] = useState({ remote: false, visa: false, clearance: false });
    const [advancedFilters, setAdvancedFilters] = useState<any>({});
    const [showFilters, setShowFilters] = useState(true);
    const [sortBy, setSortBy] = useState<SortOption>('relevance');
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(false);
    const [scraping, setScraping] = useState(false);
    const [showSubscribe, setShowSubscribe] = useState(false);
    const [toast, setToast] = useState<{ msg: string, type: ToastType } | null>(null);
    const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
    const [activeTab, setActiveTab] = useState<'all' | 'saved'>('all');

    const handleSearch = async (e?: React.FormEvent, activeFilters = filters) => {
        if (e) e.preventDefault();
        setLoading(true);

        try {
            const results = await searchJobs(search, activeFilters);
            setJobs(results);
        } finally {
            setLoading(false);
        }
    };

    const sortJobs = (jobsToSort: Job[], sortOption: SortOption): Job[] => {
        const sorted = [...jobsToSort];

        switch (sortOption) {
            case 'date-desc':
                return sorted.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
            case 'date-asc':
                return sorted.sort((a, b) => new Date(a.postedAt).getTime() - new Date(b.postedAt).getTime());
            case 'salary-desc':
                return sorted.sort((a, b) => {
                    const salaryA = a.salaryMin || 0;
                    const salaryB = b.salaryMin || 0;
                    return salaryB - salaryA;
                });
            case 'salary-asc':
                return sorted.sort((a, b) => {
                    const salaryA = a.salaryMin || 0;
                    const salaryB = b.salaryMin || 0;
                    return salaryA - salaryB;
                });
            case 'relevance':
            default:
                return sorted;
        }
    };

    const handleFilterToggle = (key: keyof typeof filters) => {
        const newFilters = { ...filters, [key]: !filters[key] };
        setFilters(newFilters);
        handleSearch(undefined, newFilters);
    };

    const triggerScrape = async () => {
        setScraping(true);
        setToast({ msg: 'Initiating deep web scan...', type: 'success' });
        try {
            await fetch('http://localhost:3001/api/v1/scrape', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: 'https://www.anthropic.com/careers' })
            });
            setTimeout(() => {
                setToast({ msg: 'Scraper active. Jobs will stream in shortly.', type: 'success' });
                handleSearch();
            }, 2000);
        } catch (e) {
            setToast({ msg: 'Connection failed. Backend offline?', type: 'error' });
        } finally {
            setScraping(false);
        }
    };

    useEffect(() => {
        handleSearch();
    }, []);

    const sortedJobs = sortJobs(jobs, sortBy);
    const filteredJobs = activeTab === 'saved'
        ? sortedJobs.filter(job => savedJobs.has(job.id))
        : sortedJobs;

    return (
        <main className="min-h-screen bg-background dark">
            <AnimatePresence>
                {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
            </AnimatePresence>

            {/* Navigation */}
            <nav className="sticky top-0 z-50 glass-apple-dark border-b border-border/50">
                <div className="max-w-[1400px] mx-auto px-6 h-14 flex items-center justify-between">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center">
                                <Sparkles size={16} className="text-white" />
                            </div>
                            <span className="text-sm font-semibold text-foreground">Mission</span>
                        </div>

                        <div className="hidden md:flex items-center gap-1">
                            {[
                                { id: 'all', label: 'All Jobs', icon: Briefcase },
                                { id: 'saved', label: 'Saved', icon: Bookmark },
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-apple ${activeTab === tab.id
                                        ? 'bg-secondary text-foreground'
                                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                                        }`}
                                >
                                    <tab.icon size={14} />
                                    {tab.label}
                                    {tab.id === 'saved' && savedJobs.size > 0 && (
                                        <span className="ml-1 px-1.5 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-bold">
                                            {savedJobs.size}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowSubscribe(true)}
                            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-apple"
                        >
                            <Bell size={14} />
                            Alerts
                        </button>

                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="p-2 rounded-lg hover:bg-secondary transition-apple"
                        >
                            {showFilters ? <X size={18} /> : <Menu size={18} />}
                        </button>
                    </div>
                </div>
            </nav>

            <div className="flex">
                {/* Sidebar */}
                <AnimatePresence>
                    {showFilters && (
                        <AdvancedFilterPanel
                            filters={{ ...filters, ...advancedFilters }}
                            onFilterChange={(newFilters) => {
                                const { remote, visa, clearance, ...advanced } = newFilters;
                                setFilters({ remote, visa, clearance });
                                setAdvancedFilters(advanced);
                                handleSearch(undefined, { remote, visa, clearance });
                            }}
                            jobCount={filteredJobs.length}
                        />
                    )}
                </AnimatePresence>

                {/* Main Content */}
                <div className="flex-1 overflow-y-auto">
                    <div className="max-w-[1000px] mx-auto px-6 py-8">
                        {/* Hero */}
                        <div className="text-center mb-12 pt-8">
                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-5xl md:text-6xl font-bold mb-4 gradient-text"
                            >
                                Find Your Dream Job
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.1 }}
                                className="text-lg text-muted-foreground max-w-2xl mx-auto"
                            >
                                Discover thousands of opportunities from top companies. Your next career move starts here.
                            </motion.p>
                        </div>

                        {/* Search */}
                        <div className="mb-8">
                            <form onSubmit={(e) => handleSearch(e, filters)} className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search jobs, companies, or skills..."
                                    className="w-full h-12 pl-11 pr-24 rounded-xl bg-card border-2 border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-apple shadow-apple"
                                />
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 px-5 h-8 rounded-lg gradient-primary text-white text-xs font-medium hover:opacity-90 disabled:opacity-50 transition-apple"
                                >
                                    {loading ? <Loader2 className="animate-spin" size={14} /> : 'Search'}
                                </button>
                            </form>
                        </div>

                        {/* Scraper Dashboard */}
                        <ScraperDashboard />

                        {/* Results Header */}
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-xl font-semibold text-foreground">
                                    {activeTab === 'saved' ? 'Saved Jobs' : 'All Positions'}
                                </h2>
                                <p className="text-sm text-muted-foreground mt-0.5">
                                    {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'} found
                                </p>
                            </div>
                            <SortDropdown value={sortBy} onChange={setSortBy} />
                        </div>

                        {/* Job List */}
                        <AnimatePresence mode="popLayout">
                            {filteredJobs.length === 0 && !loading ? (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-center py-20 rounded-2xl bg-card border border-border"
                                >
                                    <div className="max-w-sm mx-auto">
                                        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-secondary flex items-center justify-center">
                                            <Briefcase size={28} className="text-muted-foreground" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-foreground mb-2">
                                            {activeTab === 'saved' ? 'No saved jobs yet' : 'No jobs found'}
                                        </h3>
                                        <p className="text-sm text-muted-foreground mb-6">
                                            {activeTab === 'saved'
                                                ? 'Start saving jobs to build your collection'
                                                : 'Try adjusting your filters or search terms'}
                                        </p>
                                        {activeTab !== 'saved' && (
                                            <button
                                                onClick={triggerScrape}
                                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-apple"
                                            >
                                                <Terminal size={16} />
                                                Scan for Jobs
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            ) : (
                                <div className="space-y-3">
                                    {filteredJobs.map((job) => (
                                        <JobCard
                                            key={job.id}
                                            title={job.title}
                                            company={job.company.name}
                                            location={job.location}
                                            salary={job.salaryMin ? `$${Math.round(job.salaryMin / 1000)}k` : undefined}
                                            tags={job.skills.slice(0, 6)}
                                            postedAt={new Date(job.postedAt).toLocaleDateString()}
                                            applyUrl={job.applyUrl}
                                            workplace={job.workplace as any}
                                            clearance={job.securityClearance}
                                            isSaved={savedJobs.has(job.id)}
                                            onSave={() => {
                                                const newSaved = new Set(savedJobs);
                                                if (newSaved.has(job.id)) {
                                                    newSaved.delete(job.id);
                                                } else {
                                                    newSaved.add(job.id);
                                                }
                                                setSavedJobs(newSaved);
                                            }}
                                            matchScore={Math.floor(Math.random() * 30) + 70}
                                        />
                                    ))}
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            <AlertConfigModal
                isOpen={showSubscribe}
                onClose={() => setShowSubscribe(false)}
            />
        </main>
    );
}
