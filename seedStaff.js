const bcrypt = require('bcryptjs');
const Staff = require('../models/Staff');

async function seedDefaultStaff() {
  try {
    const existingStaff = await Staff.findOne();
    if (existingStaff) {
      // Staff already exists
      return;
    }

    const username = process.env.DEFAULT_STAFF_USER || 'admin';
    const email = process.env.DEFAULT_STAFF_EMAIL || 'admin@flashrestaurant.com';
    const rawPassword = process.env.DEFAULT_STAFF_PASSWORD || 'admin123';

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(rawPassword, salt);

    await Staff.create({
      username,
      email,
      password: hashedPassword,
      role: 'admin',
    });

    console.log(`[Staff Seeding] Default staff account created: Username="${username}"`);
  } catch (err) {
    console.error('[Staff Seeding Error]:', err.message);
  }
}

// If executed directly from command line (e.g. npm run seed)
if (require.main === module) {
  require('dotenv').config();
  const { connectDB, closeDB } = require('../config/db');
  (async () => {
    await connectDB();
    await seedDefaultStaff();
    await closeDB();
    process.exit(0);
  })();
}

module.exports = seedDefaultStaff;
