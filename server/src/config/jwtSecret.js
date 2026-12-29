// Never fall back to a known hardcoded signing key in production.
module.exports = function getJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured in production.');
  }
  return 'synapse_dev_only_jwt_secret_do_not_use_in_production';
};
