import express from 'express';
import cors from 'cors';
import { startJobAlertScheduler, setAlertEmail, getAlertConfig } from './scheduler';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// Start the job alert scheduler
startJobAlertScheduler();

// Endpoint to configure alert email
app.post('/api/v1/alerts/config', (req, res) => {
    const { email } = req.body;

    if (!email || !email.includes('@')) {
        return res.status(400).json({ error: 'Valid email required' });
    }

    setAlertEmail(email);
    res.json({
        success: true,
        message: 'Alert email configured successfully',
        config: getAlertConfig()
    });
});

// Endpoint to get current alert configuration
app.get('/api/v1/alerts/config', (req, res) => {
    res.json(getAlertConfig());
});

// Existing jobs endpoint (simplified for now)
app.get('/api/v1/jobs', async (req, res) => {
    // Return demo data for now
    res.json({
        data: [],
        message: 'Job search endpoint - configure via /api/v1/alerts/config'
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Job Alert System running on port ${PORT}`);
    console.log(`📡 API Endpoints:`);
    console.log(`   POST /api/v1/alerts/config - Configure email`);
    console.log(`   GET  /api/v1/alerts/config - View configuration`);
});
