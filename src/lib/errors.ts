
import { EventEmitter } from 'events';

// Central event emitter for application-wide errors
export const errorEmitter = new EventEmitter();

// Custom error for Firestore permission issues
export class FirestorePermissionError extends Error {
  cause?: Error;
  context?: {
    operation: 'read' | 'write' | 'delete';
    path: string;
    resource?: any;
    securityRules?: string;
  };

  constructor(message: string, options?: { cause?: Error; context?: any }) {
    super(message);
    this.name = 'FirestorePermissionError';
    this.cause = options?.cause;
    this.context = options?.context;
  }
}
