"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell, Check, Loader2 } from 'lucide-react';

interface SubscribeModalProps {
    isOpen: boolean;
    onClose: () => void;
    filters: { remote: boolean; visa: boolean; clearance: boolean };
}

export function SubscribeModal({ isOpen, onClose, filters }: SubscribeModalProps) {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('http://localhost:3001/api/v1/alerts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email,
                    remote: filters.remote,
                    visa: filters.visa,
                    clearance: filters.clearance
                })
            });
            if (res.ok) {
                setSuccess(true);
                setTimeout(() => {
                    onClose();
                    setSuccess(false);
                    setEmail('');
                }, 2000);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-[101] px-4"
                    >
                        <div className="glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden bg-[#0A0A0A]">
                            {/* Ambient Glow */}
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500" />

                            <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
                                <X size={20} />
                            </button>

                            <div className="text-center mb-8">
                                <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-4 text-blue-400 border border-blue-500/20">
                                    {success ? <Check size={24} /> : <Bell size={24} />}
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-2">
                                    {success ? 'Protocol Activated' : 'Initialize Monitoring'}
                                </h2>
                                <p className="text-white/40 text-sm">
                                    {success
                                        ? 'You will receive high-priority briefings when matching roles are detected.'
                                        : 'Deploy an autonomous agent to track these parameters.'}
                                </p>
                            </div>

                            {!success ? (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-white/40 uppercase tracking-wider">Target Identity</label>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="operative@agency.com"
                                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all"
                                        />
                                    </div>

                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {filters.remote && <span className="px-2 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300">Remote</span>}
                                        {filters.visa && <span className="px-2 py-1 rounded-md bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300">Visa</span>}
                                        {filters.clearance && <span className="px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">Clearance</span>}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-white/90 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {loading ? <Loader2 className="animate-spin" size={18} /> : 'Deploy Agent'}
                                    </button>
                                </form>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-center py-4"
                                >
                                    <div className="inline-block px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium">
                                        System Armed
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
