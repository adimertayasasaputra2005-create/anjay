import crypto from 'crypto';

// Cryptographically random, unguessable per-attendee token.
// Format: FHS-{eventId}-{32 hex chars}
export function generateBarcodeToken(eventId) {
  const random = crypto.randomBytes(16).toString('hex');
  return `FHS-${eventId}-${random}`;
}
