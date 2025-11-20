"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell, Plus, Trash2, Clock, Mail } from 'lucide-react';

interface AlertPreferences {
    email: string;
    roles: string[];
    frequency: 'daily' | 'weekly';
    time: string;
}

interface AlertConfigModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const DEFAULT_ROLES = [
    'PKI Engineer',
    'Systems Engineer',
    'Systems Administrator',
    'Web Infrastructure Engineer',
    'Site Reliability Engineer',
    'DevOps Engineer'
];

export function AlertConfigModal({ isOpen, onClose }: AlertConfigModalProps) {
    const [email, setEmail] = useState('');
    const [selectedRoles, setSelectedRoles] = useState<string[]>(DEFAULT_ROLES);
    const [customRole, setCustomRole] = useState('');
    const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
    const [time, setTime] = useState('08:00');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleAddCustomRole = () => {
        if (customRole.trim() && !selectedRoles.includes(customRole.trim())) {
            setSelectedRoles([...selectedRoles, customRole.trim()]);
            setCustomRole('');
        }
    };

    const handleRemoveRole = (role: string) => {
        setSelectedRoles(selectedRoles.filter(r => r !== role));
    };

    const handleSave = async () => {
        if (!email || !email.includes('@')) {
            setMessage('Please enter a valid email address');
            return;
        }

        if (selectedRoles.length === 0) {
            setMessage('Please select at least one role');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const response = await fetch('http://localhost:3001/api/v1/alerts/config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email,
                    roles: selectedRoles,
                    frequency,
                    time
                })
            });

            if (response.ok) {
                setMessage('✅ Alert preferences saved successfully!');
                setTimeout(() => {
                    onClose();
                }, 2000);
            } else {
                setMessage('❌ Failed to save preferences. Please try again.');
            }
        } catch (error) {
            setMessage('❌ Connection error. Please check if backend is running.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />

                {/* Modal */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-card border border-border rounded-2xl shadow-apple-xl"
                >
                    {/* Header */}
                    <div className="sticky top-0 bg-card border-b border-border p-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10">
                                <Bell className="text-primary" size={24} />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-foreground">Configure Job Alerts</h2>
                                <p className="text-sm text-muted-foreground">Get notified about new job opportunities</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg hover:bg-secondary transition-apple"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-6">
                        {/* Email */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                                <Mail size={16} />
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="your.email@example.com"
                                className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-apple"
                            />
                        </div>

                        {/* Roles */}
                        <div>
                            <label className="text-sm font-medium text-foreground mb-3 block">
                                Job Roles to Monitor ({selectedRoles.length})
                            </label>

                            {/* Selected Roles */}
                            <div className="flex flex-wrap gap-2 mb-3">
                                {selectedRoles.map((role) => (
                                    <motion.div
                                        key={role}
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 border border-primary/20 text-sm"
                                    >
                                        <span className="text-primary font-medium">{role}</span>
                                        <button
                                            onClick={() => handleRemoveRole(role)}
                                            className="p-0.5 rounded hover:bg-primary/20 transition-apple"
                                        >
                                            <Trash2 size={14} className="text-primary" />
                                        </button>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Add Custom Role */}
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={customRole}
                                    onChange={(e) => setCustomRole(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleAddCustomRole()}
                                    placeholder="Add custom role (e.g., Cloud Architect)"
                                    className="flex-1 px-4 py-2 rounded-lg bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-apple"
                                />
                                <button
                                    onClick={handleAddCustomRole}
                                    className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-apple flex items-center gap-2 text-sm font-medium"
                                >
                                    <Plus size={16} />
                                    Add
                                </button>
                            </div>
                        </div>

                        {/* Schedule */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-foreground mb-2 block">
                                    Frequency
                                </label>
                                <select
                                    value={frequency}
                                    onChange={(e) => setFrequency(e.target.value as 'daily' | 'weekly')}
                                    className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-apple"
                                >
                                    <option value="daily">Daily</option>
                                    <option value="weekly">Weekly</option>
                                </select>
                            </div>
                            <div>
                                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                                    <Clock size={16} />
                                    Time (CST)
                                </label>
                                <input
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-apple"
                                />
                            </div>
                        </div>

                        {/* Message */}
                        {message && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`p-4 rounded-xl text-sm ${message.includes('✅')
                                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                        : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                                    }`}
                            >
                                {message}
                            </motion.div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="sticky bottom-0 bg-card border-t border-border p-6 flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-6 py-3 rounded-xl bg-secondary text-foreground hover:bg-secondary/80 transition-apple font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={loading}
                            className="flex-1 px-6 py-3 rounded-xl gradient-primary text-white hover:opacity-90 disabled:opacity-50 transition-apple font-medium"
                        >
                            {loading ? 'Saving...' : 'Save Alert Preferences'}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
