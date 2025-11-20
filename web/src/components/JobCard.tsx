"use client";

import { motion } from 'framer-motion';
import { MapPin, Building2, DollarSign, Calendar, ExternalLink, Shield, Globe, Bookmark, BookmarkCheck, TrendingUp, Clock } from 'lucide-react';
import { useState } from 'react';

interface JobCardProps {
    title: string;
    company: string;
    location: string;
    salary?: string;
    tags: string[];
    postedAt: string;
    applyUrl: string;
    workplace?: 'REMOTE' | 'ONSITE' | 'HYBRID';
    clearance?: string;
    onSave?: () => void;
    isSaved?: boolean;
    matchScore?: number;
}

export function JobCard({ title, company, location, salary, tags, postedAt, applyUrl, workplace, clearance, onSave, isSaved = false, matchScore }: JobCardProps) {
    const [isHovered, setIsHovered] = useState(false);

    const handleSave = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onSave?.();
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            className="group"
        >
            <div className="relative bg-card border border-border rounded-xl p-5 hover:shadow-apple-lg transition-apple">

                {/* Header Row */}
                <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                            {matchScore && (
                                <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                                    <TrendingUp size={12} className="text-emerald-600 dark:text-emerald-400" />
                                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{matchScore}%</span>
                                </div>
                            )}
                            {workplace && (
                                <div className="px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20">
                                    <span className="text-xs font-medium text-primary uppercase tracking-wide">{workplace}</span>
                                </div>
                            )}
                            {clearance && clearance !== 'NONE' && (
                                <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20">
                                    <Shield size={12} className="text-amber-600 dark:text-amber-400" />
                                    <span className="text-xs font-medium text-amber-700 dark:text-amber-400">{clearance}</span>
                                </div>
                            )}
                        </div>

                        <h3 className="text-base font-semibold text-foreground mb-1 line-clamp-2 group-hover:text-primary transition-apple">
                            {title}
                        </h3>

                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                                <Building2 size={14} />
                                <span className="font-medium">{company}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <MapPin size={14} />
                                <span>{location}</span>
                            </div>
                        </div>
                    </div>

                    <motion.button
                        onClick={handleSave}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`shrink-0 p-2 rounded-lg transition-apple ${isSaved
                                ? 'bg-primary/10 text-primary'
                                : 'bg-secondary hover:bg-secondary/80 text-muted-foreground hover:text-foreground'
                            }`}
                    >
                        {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                    </motion.button>
                </div>

                {/* Meta Info */}
                <div className="flex items-center gap-4 mb-4 text-sm">
                    {salary && (
                        <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                            <DollarSign size={14} />
                            <span>{salary}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock size={14} />
                        <span>{postedAt}</span>
                    </div>
                </div>

                {/* Skills */}
                {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {tags.map((tag, i) => (
                            <span
                                key={i}
                                className="px-2.5 py-1 rounded-md bg-secondary text-xs font-medium text-foreground border border-border"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2">
                    <motion.a
                        href={applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        className="flex-1 flex items-center justify-center gap-2 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-apple"
                    >
                        Apply
                        <ExternalLink size={14} />
                    </motion.a>

                    <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        className="h-9 px-4 rounded-lg bg-secondary text-foreground text-sm font-medium hover:bg-secondary/80 border border-border transition-apple"
                    >
                        Details
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
}
