import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';

// Import Routers
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import b2bRoutes from './routes/b2bRoutes.js';
import commsRoutes from './routes/commsRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import integrationRoutes from './routes/integrationRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import realtimeRoutes from './routes/realtimeRoutes.js';

import { FollowUp, Lead, Notification } from './models/index.js';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect Database
connectDB();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/b2b', b2bRoutes);
app.use('/api/comms', commsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/integration', integrationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/realtime', realtimeRoutes);

// Root Endpoint
app.get('/', (req, res) => {
  res.send('Welcome to EdMentor CRM REST API Server.');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('API Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Background Follow-Up Status Scanner (Module 3 & Module 10 Alerts)
const runFollowUpScanner = async () => {
  try {
    const now = new Date();
    
    // Find all pending follow-ups that are overdue
    const overdueFollowUps = await FollowUp.find({
      status: 'Pending',
      followUpDate: { $lt: now }
    }).populate('leadId');

    for (const f of overdueFollowUps) {
      const lead = f.leadId;
      if (lead && lead.assignedTo) {
        // Check if an overdue alert notification has already been created to prevent duplicates
        const exists = await Notification.findOne({
          userId: lead.assignedTo,
          title: 'Follow-up Overdue',
          message: { $regex: lead.name, $options: 'i' }
        });

        if (!exists) {
          await Notification.create({
            userId: lead.assignedTo,
            title: 'Follow-up Overdue',
            message: `The scheduled ${f.type} follow-up for lead ${lead.name} is overdue.`,
            type: 'Warning'
          });

          console.log(`🔔 Alert generated for Salesperson ID ${lead.assignedTo}: Follow-up overdue for lead ${lead.name}`);
        }
      }
    }
  } catch (error) {
    console.error('Follow-up scanner execution failed:', error.message);
  }
};

// Scan every 2 minutes
setInterval(runFollowUpScanner, 120000);
// Run initial scan after startup delay
setTimeout(runFollowUpScanner, 5000);

// Start Server
const server = app.listen(PORT, () => {
  console.log(`🚀 EdMentor CRM Backend running on http://localhost:${PORT}`);
});

export default app;
export { server };
