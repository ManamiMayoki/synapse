const User = require('../models/User');

// Bootstrap trusted Staff/Admin accounts from environment variables only.
// Public registration can never create privileged accounts.
const seedTrustedAccounts = async () => {
  const accounts = [
    {
      role: 'admin',
      name: process.env.SEED_ADMIN_NAME || 'Dr. Evelyn Reed',
      email: process.env.SEED_ADMIN_EMAIL,
      password: process.env.SEED_ADMIN_PASSWORD,
    },
    {
      role: 'staff',
      name: process.env.SEED_STAFF_NAME || 'Marcus Holloway',
      email: process.env.SEED_STAFF_EMAIL,
      password: process.env.SEED_STAFF_PASSWORD,
    },
  ].filter((account) => account.email && account.password);

  for (const account of accounts) {
    const email = account.email.toLowerCase().trim();
    const exists = await User.findOne({ email });
    if (exists) continue;

    await User.create({
      name: account.name,
      email,
      password: account.password,
      role: account.role,
    });
    console.log(`[Seed] Created trusted ${account.role} account: ${email}`);
  }
};

module.exports = seedTrustedAccounts;
