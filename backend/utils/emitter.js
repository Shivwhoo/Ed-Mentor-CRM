import { EventEmitter } from 'events';

// Create a central event emitter for the CRM application
export const crmEmitter = new EventEmitter();

// Allow unlimited listeners to prevent memory warnings with many concurrent SSE clients
crmEmitter.setMaxListeners(0);
