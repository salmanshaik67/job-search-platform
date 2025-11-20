"use client";

import { motion } from 'framer-motion';
import { Filter, MapPin, FileCheck, Shield } from 'lucide-react';

interface FilterBarProps {
    selected: { remote: boolean; visa: boolean; clearance: boolean };
    onToggle: (key: 'remote' | 'visa' | 'clearance') => void;
}

export function FilterBar({ selected, onToggle }: FilterBarProps) {
    const filters = [
        { key: 'remote', label: 'Remote', icon: MapPin, color: 'blue' },
        { key: 'visa', label: 'Visa Sponsored', icon: FileCheck, color: 'purple' },
        { key: 'clearance', label: 'Security Clearance', icon: Shield, color: 'amber' },
    ];

    return (
        <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="w-full max-w-3xl mx-auto mt-8"
        >
            <div className="flex flex-wrap justify-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-blue-600/10 to-purple-600/10 border border-white/10 shrink-0 relative group">
                    <Filter size={16} className="text-white/60 relative z-10" />
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                {filters.map((f) => {
                    const Icon = f.icon;
                    const isSelected = selected[f.key as keyof typeof selected];
                    return (
                        <motion.button
                            key={f.key}
                            onClick={() => onToggle(f.key as any)}
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            className={`group relative px-5 py-2.5 rounded-full text-sm font-medium transition-all border overflow-hidden ${isSelected
                                    ? `bg-${f.color}-600 text-white border-${f.color}-500 shadow-lg shadow-${f.color}-900/30`
                                    : 'text-white/60 bg-white/5 border-white/10 hover:bg-white/10 hover:text-white hover:border-white/20'
                                }`}
                        >
                            {isSelected && (
                                <motion.div
                                    layoutId={`filter-bg-${f.key}`}
                                    className={`absolute inset-0 bg-gradient-to-r from-${f.color}-600 to-${f.color}-500`}
                                    initial={false}
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                            <span className="relative z-10 flex items-center gap-2">
                                <Icon size={14} className={isSelected ? 'text-white' : 'text-white/40 group-hover:text-white/60'} />
                                {f.label}
                            </span>
                            {!isSelected && (
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 blur-xl transition-opacity" />
                            )}
                        </motion.button>
                    );
                })}
            </div>
        </motion.div>
    );
}
