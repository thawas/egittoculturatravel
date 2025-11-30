
import { EventEmitter } from 'events';

// A simple, shared event emitter for global app events.
// Use this to broadcast errors or other events across components.
export const errorEmitter = new EventEmitter();
