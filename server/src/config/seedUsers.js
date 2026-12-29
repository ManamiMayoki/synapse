require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

/**
 * Idempotently ensure the initial admin and student accounts exist without
 * duplicating records across repeated startups or CLI seed invocations.
 */
const seedTrustedAccounts = async () => {
  const isProd = process.env.NODE_ENV === 'production';
  const defaultDevPass = !isProd ? 'Synapse@2026' : null;

  const adminPassword = process.env.SEED_ADMIN_PASSWORD || defaultDevPass;
  const studentPassword =
    process.env.SEED_STUDENT_PASSWORD || process.env.SEED_DEFAULT_PASSWORD || defaultDevPass;
  const staffPassword = process.env.SEED_STAFF_PASSWORD || null;

  const accounts = [
    {
      role: 'admin',
      name: process.env.SEED_ADMIN_NAME || 'Marufa',
      email: process.env.SEED_ADMIN_EMAIL || 'marufa@synapse.edu',
      password: adminPassword,
    },
    {
      role: 'student',
      name: 'Sonchita',
      email: process.env.SEED_STUDENT_SONCHITA_EMAIL || 'sonchita@synapse.edu',
      password: process.env.SEED_STUDENT_SONCHITA_PASSWORD || studentPassword,
    },
    {
      role: 'student',
      name: 'Farjana',
      email: process.env.SEED_STUDENT_FARJANA_EMAIL || 'farjana@synapse.edu',
      password: process.env.SEED_STUDENT_FARJANA_PASSWORD || studentPassword,
    },
    {
      role: 'student',
      name: 'Beauty',
      email: process.env.SEED_STUDENT_BEAUTY_EMAIL || 'beauty@synapse.edu',
      password: process.env.SEED_STUDENT_BEAUTY_PASSWORD || studentPassword,
    },
    {
      role: 'admin',
      name: process.env.SEED_JUNIV_ADMIN_NAME || 'Admin',
      email: process.env.SEED_JUNIV_ADMIN_EMAIL || 'admin@juniv.edu',
      password: process.env.SEED_JUNIV_ADMIN_PASSWORD || (!isProd ? 'admin1234' : null),
    },
    {
      role: 'staff',
      name: process.env.SEED_JUNIV_STAFF_NAME || 'Staff',
      email: process.env.SEED_JUNIV_STAFF_EMAIL || 'staff@juniv.edu',
      password: process.env.SEED_JUNIV_STAFF_PASSWORD || (!isProd ? 'staff1234' : null),
    },
    {
      role: 'student',
      name: process.env.SEED_JUNIV_STUDENT_NAME || 'Student',
      email: process.env.SEED_JUNIV_STUDENT_EMAIL || 'student@juniv.edu',
      password: process.env.SEED_JUNIV_STUDENT_PASSWORD || (!isProd ? 'student1234' : null),
    },
  ];

  if (process.env.SEED_STAFF_EMAIL && staffPassword) {
    accounts.push({
      role: 'staff',
      name: process.env.SEED_STAFF_NAME || 'Marcus Holloway',
      email: process.env.SEED_STAFF_EMAIL,
      password: staffPassword,
    });
  }

  let created = 0;
  let skipped = 0;

  for (const account of accounts) {
    if (!account.email || !account.password) {
      console.warn(`[Seed] Skipping ${account.name} (${account.role}): password env var not set.`);
      continue;
    }

    const email = account.email.toLowerCase().trim();
    const exists = await User.findOne({ email });
    if (exists) {
      skipped += 1;
      continue;
    }

    await User.create({
      name: account.name,
      email,
      password: account.password,
      role: account.role,
    });
    created += 1;
    console.log(`[Seed] Created ${account.role} account: ${account.name} <${email}>`);
  }

  return { created, skipped };
};

if (require.main === module) {
  const mongoURI =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://localhost:27017/synapse_db';

  mongoose
    .connect(mongoURI)
    .then(async () => {
      const result = await seedTrustedAccounts();
      console.log(`[Seed] Done (created: ${result.created}, existing: ${result.skipped}).`);
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error(`[Seed Error] ${err.message}`);
      process.exit(1);
    });
}

module.exports = seedTrustedAccounts;
