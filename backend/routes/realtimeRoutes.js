import express from 'express';
import { protect } from '../middlewares/auth.js';
import { crmEmitter } from '../utils/emitter.js';

const router = express.Router();

// GET /api/realtime - Stream updates to clients using Server-Sent Events
router.get('/', protect, (req, res) => {
  // Set headers for Server-Sent Events
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no' // Disable buffering for Nginx if any proxy is used
  });

  // Send initial connection message
  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', userId: req.user._id })}\n\n`);

  // Event listener to stream events to this client
  const updateListener = (eventData) => {
    res.write(`data: ${JSON.stringify(eventData)}\n\n`);
  };

  // Subscribe to central emitter updates
  crmEmitter.on('update', updateListener);

  // Send a heartbeat every 25 seconds to keep connection alive and prevent proxy dropouts
  const keepAliveInterval = setInterval(() => {
    res.write(': keepalive\n\n');
  }, 25000);

  // Clean up when client disconnects
  req.on('close', () => {
    clearInterval(keepAliveInterval);
    crmEmitter.off('update', updateListener);
    res.end();
  });
});

export default router;
