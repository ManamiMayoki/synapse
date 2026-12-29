const sanitize = require('mongo-sanitize');

// Remove MongoDB operator keys ($ne, $gt, $where, ...) and dotted keys at any depth.
// Returns a cleaned copy instead of mutating the original request objects.
const clean = (value) => {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const result = {};
    Object.keys(value).forEach((key) => {
      if (key.startsWith('$') || key.includes('.')) return;
      result[key] = clean(value[key]);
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
