
import { EventEmitter } from 'events';

export const errorEmitter = new EventEmitter();

export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  requestResourceData?: any;
};

export class FirestorePermissionError extends Error {
  cause?: Error;
  context: SecurityRuleContext;

  constructor(context: SecurityRuleContext, options?: { cause?: Error }) {
    const message = `Firestore Permission Denied: Cannot ${context.operation} on path '${context.path}'.`;
    super(message);
    this.name = 'FirestorePermissionError';
    this.cause = options?.cause;
    this.context = context;
  }
}
