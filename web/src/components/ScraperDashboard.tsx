"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, CheckCircle2, XCircle, Clock, TrendingUp, Database } from 'lucide-react';

interface ScraperStatus {
    isRunning: boolean;
    jobsScraped: number;
    lastRun?: Date;
    status: 'idle' | 'running' | 'success' | 'error';
}

export function ScraperDashboard() {
    const [status, setStatus] = useState<ScraperStatus>({
        isRunning: false,
        jobsScraped: 0,
        status: 'idle'
    });

    const [logs, setLogs] = useState<string[]>([
        'System initialized',
        'Ready to scan job boards'
    ]);

    const startScraper = async () => {
        setStatus(prev => ({ ...prev, isRunning: true, status: 'running' }));
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Initializing deep scan...`]);

        try {
            const res = await fetch('http://localhost:3001/api/v1/scrape', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: 'https://www.anthropic.com/careers' })
            });

            if (res.ok) {
                setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Scraper deployed successfully`]);
                setStatus({ isRunning: false, jobsScraped: 0, status: 'success', lastRun: new Date() });
            } else {
                throw new Error('Scraper failed');
            }
        } catch (error) {
            setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ERROR: Connection failed`]);
            setStatus(prev => ({ ...prev, isRunning: false, status: 'error' }));
        }
    };

    const StatusIcon = status.status === 'running' ? Activity :
        status.status === 'success' ? CheckCircle2 :
            status.status === 'error' ? XCircle : Clock;

    const statusColor = status.status === 'running' ? 'text-blue-400' :
        status.status === 'success' ? 'text-emerald-400' :
            status.status === 'error' ? 'text-red-400' : 'text-white/40';

    return (
        <div className="w-full max-w-6xl mx-auto mb-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative bg-gradient-to-br from-white/[0.07] to-white/[0.02] backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden p-6"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl bg-white/5 ${statusColor}`}>
                            <StatusIcon size={20} className={status.isRunning ? 'animate-pulse' : ''} />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">Scraper Dashboard</h3>
                            <p className="text-sm text-white/50">Real-time monitoring & control</p>
                        </div>
                    </div>

                    <button
                        onClick={startScraper}
                        disabled={status.isRunning}
                        className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-900/20 hover:shadow-blue-900/40"
                    >
                        {status.isRunning ? 'Running...' : 'Start Deep Scan'}
                    </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2 mb-2">
                            <Database size={16} className="text-blue-400" />
                            <span className="text-xs font-medium text-white/50 uppercase">Jobs Scraped</span>
                        </div>
                        <p className="text-2xl font-bold text-white">{status.jobsScraped}</p>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2 mb-2">
                            <Activity size={16} className="text-purple-400" />
                            <span className="text-xs font-medium text-white/50 uppercase">Status</span>
                        </div>
                        <p className="text-2xl font-bold capitalize text-white">{status.status}</p>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2 mb-2">
                            <Clock size={16} className="text-amber-400" />
                            <span className="text-xs font-medium text-white/50 uppercase">Last Run</span>
                        </div>
                        <p className="text-sm font-medium text-white">
                            {status.lastRun ? status.lastRun.toLocaleTimeString() : 'Never'}
                        </p>
                    </div>
                </div>

                {/* Logs */}
                <div className="rounded-xl bg-black/40 border border-white/5 p-4 font-mono text-xs max-h-40 overflow-y-auto">
                    <AnimatePresence>
                        {logs.slice(-10).map((log, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="text-emerald-400/80 mb-1"
                            >
                                {log}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}
