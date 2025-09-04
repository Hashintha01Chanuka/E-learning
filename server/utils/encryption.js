import crypto from 'crypto';

// Generate a new key if not provided in env
const generateKey = () => {
  const key = crypto.randomBytes(32);
  console.log('Generated new encryption key:', key.toString('base64'));
  return key;
};

const algorithm = 'aes-256-cbc';
const secretKey = process.env.MESSAGE_ENCRYPTION_KEY ? 
  Buffer.from(process.env.MESSAGE_ENCRYPTION_KEY, 'base64') : 
  generateKey();

// Generate a unique IV for each message
const generateIV = () => crypto.randomBytes(16);

export const encryptMessage = (text) => {
  const iv = generateIV();
  const cipher = crypto.createCipheriv(algorithm, secretKey, iv);
  const encrypted = Buffer.concat([cipher.update(text), cipher.final()]);
  return {
    iv: iv.toString('hex'),
    content: encrypted.toString('hex')
  };
};

export const decryptMessage = (hash) => {
  const decipher = crypto.createDecipheriv(
    algorithm, 
    secretKey, 
    Buffer.from(hash.iv, 'hex')
  );
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(hash.content, 'hex')),
    decipher.final()
  ]);
  return decrypted.toString();
};
