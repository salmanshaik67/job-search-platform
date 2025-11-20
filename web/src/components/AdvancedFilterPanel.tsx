"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { Filter, MapPin, FileCheck, Shield, Calendar, X, RotateCcw } from 'lucide-react';
import { useState } from 'react';

interface AdvancedFiltersProps {
    filters: {
        remote: boolean;
        visa: boolean;
        clearance: boolean;
        salary?: [number, number];
        experience?: string;
        jobType?: string;
        datePosted?: string;
    };
    onFilterChange: (filters: any) => void;
    onClose?: () => void;
    jobCount?: number;
}

export function AdvancedFilterPanel({ filters, onFilterChange, onClose, jobCount = 0 }: AdvancedFiltersProps) {
    const [localFilters, setLocalFilters] = useState(filters);

    const experienceLevels = [
        { value: 'entry', label: 'Entry Level' },
        { value: 'mid', label: 'Mid Level' },
        { value: 'senior', label: 'Senior' },
        { value: 'lead', label: 'Lead' }
    ];

    const jobTypes = [
        { value: 'fulltime', label: 'Full-time' },
        { value: 'parttime', label: 'Part-time' },
        { value: 'contract', label: 'Contract' },
        { value: 'internship', label: 'Internship' }
    ];

    const dateOptions = [
        { value: '24h', label: 'Past 24 hours' },
        { value: '7d', label: 'Past Week' },
        { value: '30d', label: 'Past Month' },
        { value: 'any', label: 'Any Time' }
    ];

    const handleToggle = (key: string) => {
        const newFilters = { ...localFilters, [key]: !localFilters[key as keyof typeof localFilters] };
        setLocalFilters(newFilters);
        onFilterChange(newFilters);
    };

    const handleSelect = (key: string, value: string) => {
        const newFilters = { ...localFilters, [key]: localFilters[key as keyof typeof localFilters] === value ? undefined : value };
        setLocalFilters(newFilters);
        onFilterChange(newFilters);
    };

    return (
        <motion.div
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            className="w-72 h-screen bg-card border-r border-border overflow-y-auto"
        >
            <div className="p-5 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-foreground">Filters</h2>
                        <p className="text-xs text-muted-foreground mt-0.5">{jobCount} jobs</p>
                    </div>
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="lg:hidden p-1.5 rounded-lg hover:bg-secondary transition-apple"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>

                {/* Quick Filters */}
                <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Quick Filters</h3>

                    <FilterToggle
                        icon={<MapPin size={16} />}
                        label="Remote"
                        active={localFilters.remote}
                        onClick={() => handleToggle('remote')}
                    />

                    <FilterToggle
                        icon={<FileCheck size={16} />}
                        label="Visa Sponsorship"
                        active={localFilters.visa}
                        onClick={() => handleToggle('visa')}
                    />

                    <FilterToggle
                        icon={<Shield size={16} />}
                        label="Security Clearance"
                        active={localFilters.clearance}
                        onClick={() => handleToggle('clearance')}
                    />
                </div>

                {/* Experience Level */}
                <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Experience</h3>
                    <div className="space-y-1.5">
                        {experienceLevels.map(level => (
                            <button
                                key={level.value}
                                onClick={() => handleSelect('experience', level.value)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-apple ${localFilters.experience === level.value
                                        ? 'bg-primary/10 text-primary border border-primary/20'
                                        : 'bg-secondary text-foreground hover:bg-secondary/80 border border-transparent'
                                    }`}
                            >
                                {level.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Job Type */}
                <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Job Type</h3>
                    <div className="grid grid-cols-2 gap-2">
                        {jobTypes.map(type => (
                            <button
                                key={type.value}
                                onClick={() => handleSelect('jobType', type.value)}
                                className={`px-3 py-2 rounded-lg text-xs font-medium transition-apple ${localFilters.jobType === type.value
                                        ? 'bg-primary/10 text-primary border border-primary/20'
                                        : 'bg-secondary text-foreground hover:bg-secondary/80 border border-transparent'
                                    }`}
                            >
                                {type.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Date Posted */}
                <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                        <Calendar size={14} />
                        Date Posted
                    </h3>
                    <div className="space-y-1.5">
                        {dateOptions.map(option => (
                            <button
                                key={option.value}
                                onClick={() => handleSelect('datePosted', option.value)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-apple ${localFilters.datePosted === option.value
                                        ? 'bg-primary/10 text-primary border border-primary/20'
                                        : 'bg-secondary text-foreground hover:bg-secondary/80 border border-transparent'
                                    }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Reset */}
                <button
                    onClick={() => {
                        const reset = { remote: false, visa: false, clearance: false };
                        setLocalFilters(reset);
                        onFilterChange(reset);
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-secondary text-foreground text-sm font-medium hover:bg-secondary/80 border border-border transition-apple"
                >
                    <RotateCcw size={14} />
                    Reset Filters
                </button>
            </div>
        </motion.div>
    );
}

function FilterToggle({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
    return (
        <motion.button
            onClick={onClick}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium text-sm transition-apple ${active
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'bg-secondary text-foreground hover:bg-secondary/80 border border-transparent'
                }`}
        >
            <div className="shrink-0">
                {icon}
            </div>
            <span className="flex-1 text-left">{label}</span>
            {active && (
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
            )}
        </motion.button>
    );
}
