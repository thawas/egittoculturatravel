
'use client';

import { EventEmitter } from 'events';

// This is a simple, shared event emitter.
export const errorEmitter = new EventEmitter();

/**
 * Defines the context for a Firestore security rule denial.
 */
export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  // The data that was being sent with the request (for writes).
  requestResourceData?: any;
};

/**
 * A custom error class that captures the full context of a
 * Firestore permission error, making it easier to debug security rules.
 */
export class FirestorePermissionError extends Error {
  cause?: Error;
  context: SecurityRuleCoflict;

  constructor(context: SecurityRuleContext, options?: { cause?: Error }) {
    const message = `Firestore Permission Denied: Cannot ${context.operation} on path '${context.path}'.`;
    super(message);
    this.name = 'FirestorePermissionError';
    this.cause = options?.cause;
    this.context = context;
  }
}
