"use client";

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';

export type SortOption = 'relevance' | 'date-desc' | 'date-asc' | 'salary-desc' | 'salary-asc';

interface SortDropdownProps {
    value: SortOption;
    onChange: (value: SortOption) => void;
}

const sortOptions = [
    { value: 'relevance' as SortOption, label: 'Relevance' },
    { value: 'date-desc' as SortOption, label: 'Newest First' },
    { value: 'date-asc' as SortOption, label: 'Oldest First' },
    { value: 'salary-desc' as SortOption, label: 'Highest Salary' },
    { value: 'salary-asc' as SortOption, label: 'Lowest Salary' },
];

export function SortDropdown({ value, onChange }: SortDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedLabel = sortOptions.find(opt => opt.value === value)?.label || 'Relevance';

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="group flex items-center gap-2 px-4 py-2 rounded-xl bg-card border border-border hover:bg-secondary transition-apple text-sm text-muted-foreground hover:text-foreground"
            >
                <span className="font-medium">Sort by: <span className="text-foreground">{selectedLabel}</span></span>
                <ChevronDown
                    size={16}
                    className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-48 py-2 rounded-xl bg-card border border-border shadow-apple-xl z-50 overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
                        {sortOptions.map((option) => (
                            <button
                                key={option.value}
                                onClick={() => {
                                    onChange(option.value);
                                    setIsOpen(false);
                                }}
                                className="relative w-full px-4 py-2.5 text-left text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-apple flex items-center justify-between group"
                            >
                                <span>{option.label}</span>
                                {value === option.value && (
                                    <Check size={16} className="text-primary" />
                                )}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
