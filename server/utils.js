import crypto from 'crypto';

export { uid, nowISO, hoursAgo, daysAgo, dateKey, money, img } from '../shared/utils.js';

export function signToken(payload, expiresInSeconds = 7 * 24 * 3600) {
  const body = { ...payload, exp: Date.now() + expiresInSeconds * 1000 };
  const raw = Buffer.from(JSON.stringify(body)).toString('base64url');
  const sig = crypto.createHmac('sha256', 'supplier-mini-demo-secret').update(raw).digest('base64url');
  return `${raw}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const [raw, sig] = token.split('.');
  if (!raw || !sig) return null;
  const expect = crypto
    .createHmac('sha256', 'supplier-mini-demo-secret')
    .update(raw)
    .digest('base64url');
  if (expect !== sig) return null;
  try {
    const body = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    if (!body.exp || body.exp < Date.now()) return null;
    return body;
  } catch {
    return null;
  }
}
