const sanitize = require('mongo-sanitize');

const RAW_SECRET_KEYS = new Set([
  'password',
  'newPassword',
  'currentPassword',
  'confirmPassword',
  'token',
]);

// Neutralize common XSS vectors in text fields without corrupting raw secrets/passwords.
const stripXss = (str) =>
  str
    .replace(/\0/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\b(?:javascript|vbscript):/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '')
    .replace(/\bon\w+\s*=/gi, '');

// Remove MongoDB operator keys ($ne, $gt, $where, ...) and dotted keys at any depth,
// and strip XSS payloads from non-secret string fields.
const clean = (value, keyName = '') => {
  if (typeof value === 'string') {
    return RAW_SECRET_KEYS.has(keyName) ? value.replace(/\0/g, '') : stripXss(value);
  }
  if (Array.isArray(value)) return value.map((item) => clean(item, keyName));
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const result = {};
    Object.keys(value).forEach((key) => {
      if (key.startsWith('$') || key.includes('.')) return;
      result[key] = clean(value[key], key);
    });
    return result;
  }
  return value;
};

const sanitizeInput = (req, res, next) => {
  if (req.body) req.body = clean(sanitize(req.body));
  if (req.params) req.params = clean(sanitize(req.params));
  if (req.query) req.query = clean(sanitize(req.query));
  next();
};

module.exports = sanitizeInput;
