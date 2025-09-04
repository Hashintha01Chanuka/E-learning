import crypto from 'crypto';

// Generate a 32-byte (256-bit) random key
const key = crypto.randomBytes(32);

// Convert to base64 for storage
const keyBase64 = key.toString('base64');

console.log('\nAdd this line to your .env file:\n');
console.log('MESSAGE_ENCRYPTION_KEY=' + keyBase64);
console.log('\nMake sure to keep this key secure and never commit it to version control!\n');
